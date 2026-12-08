import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, CheckCircle2, Circle } from 'lucide-react';
import { motion } from 'framer-motion';

const timeline = [
  { stage: 'Land Preparation', date: 'Jan 5', status: 'completed', days: 14 },
  { stage: 'Planting', date: 'Jan 19', status: 'completed', days: 3 },
  { stage: 'Initial Growth', date: 'Jan 22', status: 'completed', days: 60 },
  { stage: 'Flowering', date: 'Mar 22', status: 'completed', days: 45 },
  { stage: 'Fruit Development', date: 'May 6', status: 'in-progress', days: 45 },
  { stage: 'Pre-Harvest Maturity', date: 'Jun 20', status: 'pending', days: 14 },
  { stage: 'Harvest Ready', date: 'Jul 4', status: 'pending', days: 1 },
];

export default function ProductionTimeline() {
  const progress = Math.round((timeline.filter(t => t.status === 'completed').length / timeline.length) * 100);

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="p-4 rounded-2xl glass-card">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-primary" />
            <p className="text-sm font-semibold">Production Timeline</p>
          </div>
          <p className="text-[10px] font-semibold text-primary">{progress}% Complete</p>
        </div>

        <div className="mb-3 h-2 bg-muted rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-primary to-accent" style={{ width: `${progress}%` }} />
        </div>

        <div className="space-y-0">
          {timeline.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-3 py-2 relative"
            >
              <div className="flex flex-col items-center gap-1 w-8">
                {item.status === 'completed' ? (
                  <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
                ) : item.status === 'in-progress' ? (
                  <div className="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                ) : (
                  <Circle className="w-4 h-4 text-border flex-shrink-0" />
                )}
                {i < timeline.length - 1 && (
                  <div
                    className={`w-0.5 h-6 ${
                      item.status === 'completed' ? 'bg-green-600' : 'bg-muted'
                    }`}
                  />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <p className="text-xs font-semibold">{item.stage}</p>
                  {item.status === 'in-progress' && (
                    <Badge className="text-[8px] bg-blue-100 text-blue-700 border-0">Now</Badge>
                  )}
                </div>
                <p className="text-[10px] text-muted-foreground">
                  {item.date} · {item.days} days
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </Card>
    </motion.div>
  );
}