import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Zap, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const recommendations = [
  {
    title: 'Expand MD2 Production',
    detail: 'Market demand up 15% QoQ. Allocate 40% more land to MD2 for Q4.',
    impact: 'Est. +RM 85k annual revenue',
  },
  {
    title: 'Diversify with Morris Variety',
    detail: 'Premium segment growing. Start 500-plant trial batch next month.',
    impact: 'Est. 18% margin improvement',
  },
  {
    title: 'Implement Drip Irrigation',
    detail: 'Water usage can drop 30%. ROI: 16 months. Improve Irrigation score from 78→95%.',
    impact: 'Est. -RM 12k annual costs',
  },
  {
    title: 'Join Farmer Cooperative',
    detail: 'Bulk selling can increase prices by 8-12%. Negotiate better fertilizer rates.',
    impact: 'Est. +RM 35k annual savings',
  },
];

export default function SmartRecommendations() {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="p-4 rounded-2xl glass-card">
        <div className="flex items-center gap-2 mb-3">
          <Zap className="w-4 h-4 text-accent" />
          <p className="text-sm font-semibold">Smart Farm Recommendations</p>
        </div>

        <div className="space-y-2">
          {recommendations.map((rec, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-accent/5 border border-accent/20 rounded-xl p-3"
            >
              <div className="flex items-start justify-between mb-1">
                <p className="text-xs font-semibold">{rec.title}</p>
                <ArrowRight className="w-3 h-3 text-accent flex-shrink-0 mt-0.5" />
              </div>
              <p className="text-[10px] text-muted-foreground mb-1.5">{rec.detail}</p>
              <Badge className="text-[8px] bg-green-100 text-green-700 border-0">{rec.impact}</Badge>
            </motion.div>
          ))}
        </div>
      </Card>
    </motion.div>
  );
}