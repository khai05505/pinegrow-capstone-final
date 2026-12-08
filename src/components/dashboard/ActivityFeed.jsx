import React, { useMemo, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, XCircle, BadgeCheck, ScanLine, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import {
  ACTIVITY_GROUPS as GROUPS,
  ACTIVITY_LIMIT as DEFAULT_LIMIT,
  DAY_MS,
  activityGroupFor as groupFor,
} from '@/lib/activity';

const KIND = {
  approved: { icon: CheckCircle2, ring: 'bg-emerald-500' },
  rejected: { icon: XCircle, ring: 'bg-red-500' },
  batch: { icon: BadgeCheck, ring: 'bg-emerald-600' },
  scan: { icon: ScanLine, ring: 'bg-blue-500' },
};

/**
 * Traceability activity feed — harvest approved / rejected, batch generated
 * and buyer QR scans only. Events older than 90 days expire automatically.
 */
export default function ActivityFeed({ harvests = [], scans = [], title = 'Activity', subtitle }) {
  const [showAll, setShowAll] = useState(false);

  const events = useMemo(() => {
    const list = [];
    const myCodes = new Set(harvests.map((h) => h.batch_code).filter(Boolean));
    const now = Date.now();

    const push = (event) => {
      const date = event.date instanceof Date && !isNaN(event.date) ? event.date : new Date();
      const days = (now - date.getTime()) / DAY_MS;
      const group = groupFor(days);
      if (group) list.push({ ...event, date, group });
    };

    harvests.forEach((h) => {
      const when = h.harvest_date ? new Date(`${h.harvest_date}T00:00:00`) : new Date(h.created_date);
      const plot = h.plot_number ? `Plot ${h.plot_number}` : 'unknown plot';

      if (h.status === 'Approved') {
        push({
          id: `approved-${h.id}`,
          kind: 'approved',
          date: when,
          text: `${h.variety} harvest from ${plot} passed Quality Gate (Brix ${h.brix_value}°).`,
        });
        if (h.batch_code) {
          push({
            id: `batch-${h.id}`,
            kind: 'batch',
            date: when,
            text: `New batch ${h.batch_code} successfully created.`,
          });
        }
      } else {
        push({
          id: `rejected-${h.id}`,
          kind: 'rejected',
          date: when,
          text: `${h.variety} harvest from ${plot} failed Quality Gate.`,
        });
      }
    });

    scans
      .filter((s) => s.verified && myCodes.has(s.batch_code))
      .forEach((s) => {
        push({
          id: `scan-${s.id}`,
          kind: 'scan',
          date: new Date(s.created_date),
          text: `A buyer scanned the QR Code for Batch ${s.batch_code}.`,
        });
      });

    return list.sort((a, b) => b.date - a.date);
  }, [harvests, scans]);

  const visible = showAll ? events : events.slice(0, DEFAULT_LIMIT);

  return (
    <Card className="rounded-2xl glass-card p-4">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center">
          <Clock className="w-4 h-4 text-slate-600" />
        </div>
        <div>
          <h2 className="font-display font-bold text-sm">{title}</h2>
          <p className="text-[10px] text-muted-foreground">
            {subtitle || 'Traceability events from the last 3 months'}
          </p>
        </div>
      </div>

      {events.length === 0 ? (
        <p className="text-xs text-muted-foreground py-6 text-center">
          No traceability activity yet. Submit a harvest to start the timeline.
        </p>
      ) : (
        <div className="space-y-4">
          {GROUPS.map((group) => {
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
                    const Icon = KIND[event.kind].icon;
                    return (
                      <div key={event.id} className="flex items-start gap-3 relative">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 z-10 ${KIND[event.kind].ring}`}>
                          <Icon className="w-3.5 h-3.5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0 rounded-xl bg-muted/40 px-3 py-2">
                          <p className="text-xs font-medium leading-snug">{event.text}</p>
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

          {events.length > DEFAULT_LIMIT && (
            <Button
              variant="outline"
              onClick={() => setShowAll((prev) => !prev)}
              className="w-full rounded-xl text-xs font-semibold"
            >
              {showAll ? 'Show Less' : `See All Activity (${events.length})`}
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}