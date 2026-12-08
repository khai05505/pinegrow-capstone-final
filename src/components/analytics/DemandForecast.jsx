import React from 'react';
import { Card } from '@/components/ui/card';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingDown, BarChart3 } from 'lucide-react';
import { motion } from 'framer-motion';

const forecastData = [
  { week: 'W1', demand: 2400, forecast: 2210, optimal: 2290 },
  { week: 'W2', demand: 1398, forecast: 2290, optimal: 2000 },
  { week: 'W3', demand: 9800, forecast: 2000, optimal: 2181 },
  { week: 'W4', demand: 3908, forecast: 2108, optimal: 2500 },
  { week: 'W5', demand: 4800, forecast: 2289, optimal: 2100 },
  { week: 'W6', demand: 3800, forecast: 2000, optimal: 2800 },
  { week: 'W7', demand: 4300, forecast: 2108, optimal: 2290 },
];

export default function DemandForecast() {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="p-4 rounded-2xl glass-card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-primary" />
            <p className="text-sm font-semibold">Market Demand Forecast</p>
          </div>
          <p className="text-[10px] text-muted-foreground">Next 7 weeks</p>
        </div>

        <ResponsiveContainer width="100%" height={160}>
          <AreaChart data={forecastData}>
            <defs>
              <linearGradient id="demandGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="rgba(25, 135, 84, 0.8)" stopOpacity={0.8} />
                <stop offset="95%" stopColor="rgba(25, 135, 84, 0.05)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
            <XAxis dataKey="week" tick={{ fontSize: 10 }} stroke="rgba(0,0,0,0.4)" />
            <YAxis tick={{ fontSize: 9 }} stroke="rgba(0,0,0,0.4)" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(255,255,255,0.95)',
                border: '1px solid rgba(0,0,0,0.1)',
                borderRadius: '8px',
                fontSize: '11px',
              }}
            />
            <Area type="monotone" dataKey="demand" stroke="#198754" fill="url(#demandGradient)" isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>

        <div className="mt-3 grid grid-cols-3 gap-2">
          <div className="bg-green-50 rounded-lg p-2 text-center">
            <p className="text-[9px] text-muted-foreground">Peak Demand</p>
            <p className="font-display font-bold text-sm text-green-700">W3: 9.8k</p>
          </div>
          <div className="bg-blue-50 rounded-lg p-2 text-center">
            <p className="text-[9px] text-muted-foreground">Avg. Weekly</p>
            <p className="font-display font-bold text-sm text-blue-700">4.8k units</p>
          </div>
          <div className="bg-amber-50 rounded-lg p-2 text-center">
            <p className="text-[9px] text-muted-foreground">Recommendation</p>
            <p className="font-display font-bold text-sm text-amber-700">Plant 28k</p>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}