import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

const priceData = [
  { date: 'Jun 1', md2: 3.2, morris: 3.0, cayenne: 2.8 },
  { date: 'Jun 5', md2: 3.35, morris: 3.1, cayenne: 2.85 },
  { date: 'Jun 10', md2: 3.5, morris: 3.2, cayenne: 2.9 },
  { date: 'Jun 15', md2: 3.45, morris: 3.25, cayenne: 2.95 },
  { date: 'Jun 20', md2: 3.6, morris: 3.4, cayenne: 3.1 },
];

const VARIETIES = [
  { name: 'MD2', color: '#198754', key: 'md2' },
  { name: 'Morris', color: '#0d6efd', key: 'morris' },
  { name: 'Smooth Cayenne', color: '#6f42c1', key: 'cayenne' },
];

export default function PriceChart() {
  const [selectedVar, setSelectedVar] = useState('md2');

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="p-4 rounded-2xl glass-card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" />
            <p className="text-sm font-semibold">Market Price Trends</p>
          </div>
          <p className="text-[10px] text-muted-foreground">Last 20 days</p>
        </div>

        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={priceData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
            <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="rgba(0,0,0,0.4)" />
            <YAxis tick={{ fontSize: 9 }} stroke="rgba(0,0,0,0.4)" domain={[2.7, 3.7]} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(255,255,255,0.95)',
                border: '1px solid rgba(0,0,0,0.1)',
                borderRadius: '8px',
                fontSize: '11px',
              }}
            />
            {VARIETIES.map(v => (
              <Line
                key={v.key}
                type="monotone"
                dataKey={v.key}
                stroke={v.color}
                dot={false}
                strokeWidth={2}
                isAnimationActive={false}
                opacity={selectedVar === v.key ? 1 : 0.2}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>

        <div className="flex gap-2 mt-3 flex-wrap">
          {VARIETIES.map(v => (
            <button
              key={v.key}
              onClick={() => setSelectedVar(v.key)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-medium border transition-all ${
                selectedVar === v.key
                  ? 'border-[' + v.color + '] bg-[' + v.color + ']/10 text-[' + v.color + ']'
                  : 'border-border text-muted-foreground'
              }`}
              style={
                selectedVar === v.key
                  ? {
                      borderColor: v.color,
                      backgroundColor: v.color + '15',
                      color: v.color,
                    }
                  : {}
              }
            >
              {v.name}
            </button>
          ))}
        </div>
      </Card>
    </motion.div>
  );
}