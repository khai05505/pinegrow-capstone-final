import React, { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ScanLine, Sprout, Camera } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ACTIVITY_GROUPS, ACTIVITY_LIMIT, DAY_MS, activityGroupFor } from '@/lib/activity';

const KIND = {
  batch_view: { icon: ScanLine, ring: 'bg-blue-500' },
  farm_view: { icon: Sprout, ring: 'bg-emerald-500' },
  tour_launch: { icon: Camera, ring: 'bg-amber-500' },
};

const textFor = (activity) => {
  if (activity.event_type === 'batch_view') {
    return `You scanned/viewed Batch ${activity.batch_code || '—'}${activity.farm_name ? ` (${activity.farm_name})` : ''}.`;
  }
  if (activity.event_type === 'farm_view') {
    return `You viewed farm details for ${activity.farm_name || 'a partner farm'}${activity.farm_location ? ` (${activity.farm_location})` : ''}.`;
  }
  return `You explored the 360° Virtual Tour of ${activity.farm_name || 'a partner farm'}.`;
};

/** Buyer activity feed — same grouping, 10-item default and 3-month expiry as the farmer feed. */
export default function BuyerActivityFeed({ activities = [] }) {
  const [showAll, setShowAll] = useState(false);

  const events = useMemo(() => {
    const now = Date.now();
    return activities
      .map((activity) => {
        const date = new Date(activity.created_date);
        const group = activityGroupFor((now - date.getTime()) / DAY_MS);
        return group ? { ...activity, date, group } : null;
      })
      .filter(Boolean)
      .sort((a, b) => b.date - a.date);
  }, [activities]);

  if (events.length === 0) {
    return (
      <p className="text-xs text-muted-foreground py-8 text-center">
        No activity yet. Scan a batch QR or open a partner farm to start your timeline.
      </p>
    );
  }

  const visible = showAll ? events : events.slice(0, ACTIVITY_LIMIT);

  return (
    <div className="space-y-4">
      {ACTIVITY_GROUPS.map((group) => {
        const items = visible.filter((event) => event.group === group.key);
        if (items.length === 0) return null;
        return (
          <div key={group.key}>
            <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground mb-2">
              {group.label}
            </p>
            <div className="relative space-y-2.5">
              <div className="absolute left-[11px] top-2 bottom-2 w-px bg-border" />
              {items.map((event) => {
                const meta = KIND[event.event_type] || KIND.batch_view;
                const Icon = meta.icon;
                return (
                  <div key={event.id} className="flex items-start gap-3 relative">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 z-10 ${meta.ring}`}>
                      <Icon className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0 rounded-xl bg-muted/40 px-3 py-2">
                      <p className="text-xs font-medium leading-snug break-words">{textFor(event)}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">
                        {formatDistanceToNow(event.date, { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {events.length > ACTIVITY_LIMIT && (
        <Button
          variant="outline"
          onClick={() => setShowAll((prev) => !prev)}
          className="w-full rounded-xl text-xs font-semibold"
        >
          {showAll ? 'Show Less' : `See All Activity (${events.length})`}
        </Button>
      )}
    </div>
  );
}