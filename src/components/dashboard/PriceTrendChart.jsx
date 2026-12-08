import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart
} from 'recharts';

const PRICE_DATA = [
  { month: 'Jan', MD2: 3.20, Morris: 2.10, Maspine: 1.80 },
  { month: 'Feb', MD2: 3.40, Morris: 2.25, Maspine: 1.90 },
  { month: 'Mar', MD2: 3.60, Morris: 2.40, Maspine: 2.00 },
  { month: 'Apr', MD2: 3.30, Morris: 2.20, Maspine: 1.75 },
  { month: 'May', MD2: 3.55, Morris: 2.35, Maspine: 1.95 },
  { month: 'Jun', MD2: 3.80, Morris: 2.50, Maspine: 2.10 },
];

const VARIETIES = [
  { key: 'MD2',     color: '#166534', label: 'MD2' },
  { key: 'Morris',  color: '#d97706', label: 'Morris' },
  { key: 'Maspine', color: '#2563eb', label: 'Maspine' },
];

function getTrend(key) {
  const last = PRICE_DATA[PRICE_DATA.length - 1][key];
  const prev = PRICE_DATA[PRICE_DATA.length - 2][key];
  const diff = ((last - prev) / prev * 100).toFixed(1);
  return { diff: parseFloat(diff), last };
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-border/60 rounded-xl shadow-premium px-3 py-2.5 text-xs">
      <p className="font-semibold text-foreground mb-1.5 text-[11px]">{label} 2024</p>
      {payload.map(p => (
        <div key={p.dataKey} className="flex items-center gap-2 mb-1">
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: p.color }} />
          <span className="text-muted-foreground">{p.dataKey}:</span>
          <span className="font-bold text-foreground">RM{p.value.toFixed(2)}/kg</span>
        </div>
      ))}
    </div>
  );
};

export default function PriceTrendChart() {
  const [activeKey, setActiveKey] = useState('MD2');
  const activeVariety = VARIETIES.find(v => v.key === activeKey);
  const { diff, last } = getTrend(activeKey);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
      <div className="bg-white rounded-2xl border border-border/60 shadow-premium overflow-hidden">
        {/* Header */}
        <div className="px-5 pt-5 pb-4 border-b border-border/40">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground">Market Prices</p>
              <h2 className="font-display font-bold text-base text-foreground mt-0.5">Price Trends</h2>
            </div>
            <div className={`flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${
              diff > 0 ? 'bg-emerald-50 text-emerald-700' : diff < 0 ? 'bg-red-50 text-red-600' : 'bg-slate-100 text-slate-500'
            }`}>
              {diff > 0 ? <TrendingUp className="w-3 h-3" /> : diff < 0 ? <TrendingDown className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
              {activeKey} {diff > 0 ? '+' : ''}{diff}%
            </div>
          </div>

          {/* Variety selector pills */}
          <div className="flex gap-2 mt-4">
            {VARIETIES.map(v => {
              const { last: vLast } = getTrend(v.key);
              const isActive = activeKey === v.key;
              return (
                <button
                  key={v.key}
                  onClick={() => setActiveKey(v.key)}
                  className={`flex-1 rounded-xl px-3 py-2 text-center transition-all border ${
                    isActive ? 'border-transparent shadow-sm' : 'border-border/60 bg-transparent opacity-60'
                  }`}
                  style={isActive ? { background: v.color + '12', borderColor: v.color + '30' } : {}}
                >
                  <p className="text-[10px] text-muted-foreground font-medium">{v.label}</p>
                  <p className="text-sm font-display font-bold" style={{ color: isActive ? v.color : '#64748b' }}>
                    RM{vLast.toFixed(2)}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Chart */}
        <div className="px-2 pt-3 pb-5">
          <ResponsiveContainer width="100%" height={140}>
            <AreaChart data={PRICE_DATA} margin={{ top: 4, right: 12, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={activeVariety?.color} stopOpacity={0.15} />
                  <stop offset="95%" stopColor={activeVariety?.color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: '#94a3b8' }}
                axisLine={false}
                tickLine={false}
                domain={['auto', 'auto']}
                tickFormatter={v => `RM${v}`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey={activeKey}
                stroke={activeVariety?.color}
                strokeWidth={2.5}
                fill="url(#colorGradient)"
                dot={{ r: 3.5, fill: activeVariety?.color, strokeWidth: 2, stroke: 'white' }}
                activeDot={{ r: 5.5, strokeWidth: 0, fill: activeVariety?.color }}
              />
            </AreaChart>
          </ResponsiveContainer>
          <p className="text-[10px] text-muted-foreground text-center mt-1">
            Tap varieties to compare · Last 6 months
          </p>
        </div>
      </div>
    </motion.div>
  );
}