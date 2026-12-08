import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle2, Activity, Leaf, Droplets, Bug } from 'lucide-react';
import { motion } from 'framer-motion';

const healthIndicators = [
  { icon: Leaf, label: 'Soil Quality', score: 92, status: 'excellent', color: 'text-green-600' },
  { icon: Droplets, label: 'Irrigation', score: 78, status: 'good', color: 'text-blue-600' },
  { icon: Bug, label: 'Pest Control', score: 85, status: 'good', color: 'text-amber-600' },
  { icon: Activity, label: 'Growth Rate', score: 88, status: 'excellent', color: 'text-emerald-600' },
];

export default function FarmHealth() {
  const avgScore = Math.round(healthIndicators.reduce((s, i) => s + i.score, 0) / healthIndicators.length);
  const status = avgScore >= 85 ? 'Excellent' : avgScore >= 70 ? 'Good' : 'Fair';
  const statusColor = avgScore >= 85 ? 'bg-green-100 text-green-700' : avgScore >= 70 ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700';

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="p-4 rounded-2xl glass-card">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-semibold">Farm Health Indicators</p>
          <Badge className={`text-[10px] border-0 ${statusColor}`}>{status}</Badge>
        </div>

        <div className="mb-4 p-3 bg-primary/5 rounded-xl">
          <p className="text-[10px] text-muted-foreground mb-1">Overall Farm Health</p>
          <div className="flex items-end gap-2">
            <p className="font-display font-bold text-2xl text-primary">{avgScore}%</p>
            <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-primary to-accent" style={{ width: `${avgScore}%` }} />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          {healthIndicators.map(ind => {
            const Icon = ind.icon;
            return (
              <div key={ind.label} className="flex items-center gap-2">
                <Icon className={`w-4 h-4 ${ind.color} flex-shrink-0`} />
                <p className="text-xs text-muted-foreground flex-1">{ind.label}</p>
                <div className="flex items-center gap-1">
                  <div className="w-12 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary"
                      style={{ width: `${ind.score}%` }}
                    />
                  </div>
                  <p className="text-[10px] font-semibold w-6 text-right">{ind.score}%</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-3 pt-3 border-t border-border/40 flex items-start gap-2 text-[10px] text-muted-foreground">
          <CheckCircle2 className="w-3.5 h-3.5 text-green-600 flex-shrink-0 mt-0.5" />
          <p>All critical metrics within optimal ranges. Continue monitoring nutrient levels.</p>
        </div>
      </Card>
    </motion.div>
  );
}