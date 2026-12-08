import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sparkles, AlertCircle, CheckCircle2, Lightbulb } from 'lucide-react';
import { motion } from 'framer-motion';

const insights = [
  {
    title: 'Optimal Fertilizer Schedule',
    description: 'Based on current soil pH and rainfall patterns, apply NPK 4-8-12 within next 5 days for maximum yield.',
    priority: 'high',
    icon: Lightbulb,
    color: 'bg-blue-50 border-blue-200',
  },
  {
    title: 'Pest Alert: Mealybugs Detected',
    description: '2.3% infestation risk in Block A. Recommend botanical pesticide application immediately.',
    priority: 'critical',
    icon: AlertCircle,
    color: 'bg-red-50 border-red-200',
  },
  {
    title: 'Harvest Window Optimization',
    description: 'MD2 batch will peak in 12-14 days. Market prices forecast 18% increase in week 3.',
    priority: 'medium',
    icon: CheckCircle2,
    color: 'bg-green-50 border-green-200',
  },
];

export default function AIInsights() {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="p-4 rounded-2xl glass-card">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-4 h-4 text-accent" />
          <p className="text-sm font-semibold">AI-Generated Insights</p>
          <Badge className="text-[8px] bg-accent/20 text-accent-foreground border-0">BETA</Badge>
        </div>

        <div className="space-y-2">
          {insights.map((insight, i) => {
            const Icon = insight.icon;
            const priorityColor = {
              critical: 'bg-red-100 text-red-700',
              high: 'bg-orange-100 text-orange-700',
              medium: 'bg-blue-100 text-blue-700',
            }[insight.priority];

            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`border rounded-xl p-3 ${insight.color}`}
              >
                <div className="flex items-start gap-2">
                  <Icon className="w-4 h-4 flex-shrink-0 mt-0.5 text-current" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-1.5">
                      <p className="text-xs font-semibold leading-tight">{insight.title}</p>
                      <Badge className={`text-[8px] border-0 flex-shrink-0 ${priorityColor}`}>
                        {insight.priority}
                      </Badge>
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed">
                      {insight.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-3 text-[10px] text-muted-foreground text-center">
          AI analysis based on weather, soil, historical data, and market trends
        </div>
      </Card>
    </motion.div>
  );
}