import React, { useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { Sprout, Weight, ShoppingCart, FlaskConical, Leaf, MapPin, Calendar } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';

const typeConfig = {
  farm_created: { icon: MapPin, color: 'bg-green-100 text-green-700', label: 'Farm Created', iconBg: 'bg-green-500' },
  batch_created: { icon: Sprout, color: 'bg-blue-100 text-blue-700', label: 'New Batch', iconBg: 'bg-blue-500' },
  batch_status: { icon: Leaf, color: 'bg-amber-100 text-amber-700', label: 'Stage Update', iconBg: 'bg-amber-500' },
  harvest: { icon: Weight, color: 'bg-purple-100 text-purple-700', label: 'Harvest Recorded', iconBg: 'bg-purple-500' },
  sale: { icon: ShoppingCart, color: 'bg-primary/10 text-primary', label: 'Sale Order', iconBg: 'bg-primary' },
  fertilizer: { icon: FlaskConical, color: 'bg-teal-100 text-teal-700', label: 'Fertilizer Applied', iconBg: 'bg-teal-500' },
};

export default function ActivityTimeline() {
  const { user } = useAuth();

  const { data: farms = [] } = useQuery({ queryKey: ['my-farms'], queryFn: () => base44.entities.Farm.filter({ created_by_id: user.id }) });
  const { data: batches = [] } = useQuery({ queryKey: ['my-batches'], queryFn: () => base44.entities.PlantingBatch.filter({}, '-created_date', 100) });
  const { data: harvests = [] } = useQuery({ queryKey: ['harvest-records'], queryFn: () => base44.entities.HarvestRecord.filter({}, '-harvest_date', 100) });
  const { data: purchases = [] } = useQuery({ queryKey: ['my-sales'], queryFn: () => base44.entities.Purchase.filter({}, '-created_date', 50) });
  const { data: fertLogs = [] } = useQuery({ queryKey: ['fertilizer-logs'], queryFn: () => base44.entities.FertilizerLog.filter({}, '-date_applied', 50) });

  const farmMap = Object.fromEntries(farms.map(f => [f.id, f]));
  const batchMap = Object.fromEntries(batches.map(b => [b.id, b]));
  const myBatches = batches.filter(b => farmMap[b.farm_id]);

  const timeline = useMemo(() => {
    const events = [];

    farms.forEach(f => {
      events.push({ type: 'farm_created', date: new Date(f.created_date), title: `Farm "${f.name}" registered`, subtitle: f.location, id: `farm-${f.id}` });
    });

    myBatches.forEach(b => {
      events.push({ type: 'batch_created', date: new Date(b.created_date), title: `Batch ${b.batch_code} planted`, subtitle: `${b.variety?.replace('_', ' ')} · ${farmMap[b.farm_id]?.name}`, id: `batch-${b.id}` });
      events.push({ type: 'batch_status', date: new Date(b.updated_date || b.created_date), title: `Batch ${b.batch_code} is now ${b.status?.replace(/_/g, ' ')}`, subtitle: farmMap[b.farm_id]?.name, id: `status-${b.id}` });
    });

    harvests.filter(h => farmMap[h.farm_id]).forEach(h => {
      events.push({ type: 'harvest', date: new Date(h.harvest_date || h.created_date), title: `Harvested ${h.weight_kg} kg`, subtitle: `${h.quality_grade?.replace('_', ' ')} · ${batchMap[h.batch_id]?.batch_code || 'batch'}`, id: `harvest-${h.id}` });
    });

    purchases.filter(p => farms.some(f => f.created_by_id === user.id)).forEach(p => {
      events.push({ type: 'sale', date: new Date(p.created_date), title: `Order of ${p.quantity_kg} kg placed`, subtitle: `$${p.total_amount?.toFixed(2)} · ${p.status}`, id: `purchase-${p.id}` });
    });

    fertLogs.filter(l => farmMap[l.farm_id]).forEach(l => {
      events.push({ type: 'fertilizer', date: new Date(l.date_applied || l.created_date), title: `Applied ${l.fertilizer_type?.replace('_', ' ')}${l.amount_kg ? ` (${l.amount_kg} kg)` : ''}`, subtitle: farmMap[l.farm_id]?.name, id: `fert-${l.id}` });
    });

    return events.sort((a, b) => b.date - a.date);
  }, [farms, myBatches, harvests, purchases, fertLogs]);

  // Group by date
  const grouped = useMemo(() => {
    return timeline.reduce((acc, event) => {
      const key = format(event.date, 'MMM d, yyyy');
      if (!acc[key]) acc[key] = [];
      acc[key].push(event);
      return acc;
    }, {});
  }, [timeline]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-display font-bold">Activity Timeline</h1>
        <p className="text-xs text-muted-foreground mt-0.5">{timeline.length} total farm events</p>
      </div>

      {/* Summary chips */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(
          timeline.reduce((acc, e) => { acc[e.type] = (acc[e.type] || 0) + 1; return acc; }, {})
        ).map(([type, count]) => {
          const cfg = typeConfig[type];
          if (!cfg) return null;
          return (
            <div key={type} className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${cfg.color}`}>
              <cfg.icon className="w-3 h-3" /> {count} {cfg.label}
            </div>
          );
        })}
      </div>

      {timeline.length === 0 ? (
        <Card className="p-10 rounded-2xl glass-card text-center">
          <Calendar className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">No activity recorded yet</p>
        </Card>
      ) : (
        Object.entries(grouped).map(([date, events]) => (
          <div key={date}>
            <div className="flex items-center gap-2 mb-2">
              <div className="h-px flex-1 bg-border" />
              <span className="text-xs text-muted-foreground font-medium px-2 bg-background">{date}</span>
              <div className="h-px flex-1 bg-border" />
            </div>
            <div className="space-y-2 relative">
              <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-border/60" />
              {events.map((event, i) => {
                const cfg = typeConfig[event.type];
                if (!cfg) return null;
                return (
                  <motion.div key={event.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                    className="flex items-start gap-3 pl-2">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-1 z-10 ${cfg.iconBg}`}>
                      <cfg.icon className="w-3 h-3 text-white" />
                    </div>
                    <Card className="flex-1 p-3 rounded-xl glass-card">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-medium leading-tight">{event.title}</p>
                          {event.subtitle && <p className="text-xs text-muted-foreground mt-0.5">{event.subtitle}</p>}
                        </div>
                        <span className="text-[10px] text-muted-foreground flex-shrink-0 mt-0.5">
                          {formatDistanceToNow(event.date, { addSuffix: true })}
                        </span>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );
}