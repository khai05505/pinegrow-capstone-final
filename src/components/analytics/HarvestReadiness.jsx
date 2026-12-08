import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Award, Calendar, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const batches = [
  { code: 'BATCH-2024-001', variety: 'MD2', readiness: 92, daysLeft: 8, status: 'Ready Soon', color: 'bg-green-100 text-green-700' },
  { code: 'BATCH-2024-005', variety: 'Morris', readiness: 68, daysLeft: 21, status: 'In Progress', color: 'bg-blue-100 text-blue-700' },
  { code: 'BATCH-2024-008', variety: 'Cayenne', readiness: 45, daysLeft: 35, status: 'Early Stage', color: 'bg-amber-100 text-amber-700' },
];

export default function HarvestReadiness() {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="p-4 rounded-2xl glass-card">
        <div className="flex items-center gap-2 mb-4">
          <Award className="w-4 h-4 text-primary" />
          <p className="text-sm font-semibold">Harvest Readiness Score</p>
        </div>

        <div className="space-y-3">
          {batches.map(batch => (
            <div key={batch.code} className="border border-border/40 rounded-xl p-3">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-xs font-semibold">{batch.code}</p>
                  <p className="text-[10px] text-muted-foreground">{batch.variety} Variety</p>
                </div>
                <Badge className={`text-[9px] border-0 ${batch.color}`}>{batch.status}</Badge>
              </div>

              <div className="space-y-1.5">
                <div>
                  <div className="flex items-center justify-between mb-0.5">
                    <p className="text-[10px] text-muted-foreground">Readiness Score</p>
                    <p className="font-display font-bold text-xs text-primary">{batch.readiness}%</p>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-accent"
                      style={{ width: `${batch.readiness}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-1 text-[10px]">
                  <Calendar className="w-3 h-3 text-muted-foreground" />
                  <p className="text-muted-foreground">Estimated harvest in</p>
                  <p className="font-semibold text-foreground">{batch.daysLeft} days</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3 pt-3 border-t border-border/40 flex items-start gap-2 text-[10px] text-muted-foreground">
          <AlertCircle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
          <p>BATCH-2024-001 approaching peak ripeness. Plan harvest logistics now.</p>
        </div>
      </Card>
    </motion.div>
  );
}