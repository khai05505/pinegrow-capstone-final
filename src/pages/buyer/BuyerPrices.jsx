import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine
} from 'recharts';

const PRICE_HISTORY = {
  MD2: [
    { month: 'Jan', price: 3.10 }, { month: 'Feb', price: 3.15 }, { month: 'Mar', price: 3.20 },
    { month: 'Apr', price: 3.30 }, { month: 'May', price: 3.35 }, { month: 'Jun', price: 3.50 },
  ],
  Morris: [
    { month: 'Jan', price: 3.00 }, { month: 'Feb', price: 3.05 }, { month: 'Mar', price: 3.10 },
    { month: 'Apr', price: 3.12 }, { month: 'May', price: 3.15 }, { month: 'Jun', price: 3.20 },
  ],
  Maspine: [
    { month: 'Jan', price: 3.50 }, { month: 'Feb', price: 3.50 }, { month: 'Mar', price: 3.50 },
    { month: 'Apr', price: 3.50 }, { month: 'May', price: 3.50 }, { month: 'Jun', price: 3.50 },
  ],
  'Smooth Cayenne': [
    { month: 'Jan', price: 3.00 }, { month: 'Feb', price: 2.95 }, { month: 'Mar', price: 2.90 },
    { month: 'Apr', price: 2.88 }, { month: 'May', price: 2.85 }, { month: 'Jun', price: 2.80 },
  ],
};

const MARKET_SUMMARY = [
  { variety: 'MD2',            price: 3.50, prev: 3.30, market: 'RM6–7', demand: 'High' },
  { variety: 'Morris',         price: 3.20, prev: 3.15, market: 'RM5',   demand: 'Medium' },
  { variety: 'Maspine',        price: 3.50, prev: 3.50, market: 'RM6–7', demand: 'Medium' },
  { variety: 'Smooth Cayenne', price: 2.80, prev: 2.90, market: 'RM4–5', demand: 'Low' },
];

const demandColor = { High: 'text-green-600 bg-green-100', Medium: 'text-amber-600 bg-amber-100', Low: 'text-red-500 bg-red-100' };

export default function BuyerPrices() {
  const [selected, setSelected] = useState('MD2');
  const varieties = Object.keys(PRICE_HISTORY);
  const data = PRICE_HISTORY[selected];
  const current = data[data.length - 1].price;
  const prev = data[data.length - 2].price;
  const change = (current - prev).toFixed(2);
  const up = current > prev;
  const flat = current === prev;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-display font-bold">Market Price Trends</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Farm gate prices — Jan to Jun 2026</p>
      </div>

      {/* Variety selector */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {varieties.map(v => (
          <button key={v} onClick={() => setSelected(v)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${selected === v ? 'bg-primary text-white shadow-sm' : 'bg-muted text-muted-foreground'}`}>
            {v}
          </button>
        ))}
      </div>

      {/* Chart */}
      <Card className="p-4 rounded-2xl glass-card">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-xs text-muted-foreground">{selected} · Farm Gate Price</p>
            <p className="font-display font-bold text-2xl text-primary mt-0.5">RM{current.toFixed(2)}/kg</p>
          </div>
          <div className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-semibold ${up ? 'bg-green-100 text-green-700' : flat ? 'bg-muted text-muted-foreground' : 'bg-red-100 text-red-600'}`}>
            {up ? <TrendingUp className="w-3.5 h-3.5" /> : flat ? <Minus className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
            {up ? '+' : ''}{change}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={data} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="month" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} domain={['auto', 'auto']} />
            <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '11px' }} formatter={(v) => [`RM${v}`, 'Price']} />
            <Line type="monotone" dataKey="price" stroke="hsl(142 71% 38%)" strokeWidth={2.5} dot={{ r: 4, fill: 'hsl(142 71% 38%)' }} />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      {/* Market summary table */}
      <Card className="p-4 rounded-2xl glass-card">
        <p className="font-semibold text-sm mb-3">All Varieties — Jun 2026</p>
        <div className="space-y-2">
          <div className="grid grid-cols-4 text-[10px] text-muted-foreground px-1 mb-1">
            <span>Variety</span><span className="text-center">Gate</span><span className="text-center">Market</span><span className="text-center">Demand</span>
          </div>
          {MARKET_SUMMARY.map(r => {
            const chg = (r.price - r.prev).toFixed(2);
            const isUp = r.price > r.prev;
            const isFlat = r.price === r.prev;
            return (
              <div key={r.variety} className="grid grid-cols-4 items-center text-xs bg-muted/40 rounded-xl px-3 py-2.5">
                <div>
                  <p className="font-semibold text-[11px]">{r.variety}</p>
                  <p className={`text-[9px] font-medium ${isUp ? 'text-green-600' : isFlat ? 'text-muted-foreground' : 'text-red-500'}`}>
                    {isUp ? '▲' : isFlat ? '—' : '▼'} {isUp ? '+' : ''}{chg}
                  </p>
                </div>
                <p className="text-center font-bold text-primary">RM{r.price}</p>
                <p className="text-center text-muted-foreground text-[10px]">{r.market}</p>
                <div className="flex justify-center">
                  <span className={`text-[9px] px-1.5 py-0.5 rounded-md font-semibold ${demandColor[r.demand]}`}>{r.demand}</span>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Value add insight */}
      <Card className="p-4 rounded-2xl bg-accent/30 border-primary/20 glass-card">
        <p className="text-xs font-semibold text-primary mb-1">💡 Buyer Insight</p>
        <p className="text-xs text-muted-foreground">
          MD2 farm gate price rose <span className="font-bold text-foreground">RM0.40</span> since January. 
          Buying now at RM3.50/kg is still <span className="font-bold text-green-600">46% below</span> retail market price of RM6–7/kg.
        </p>
      </Card>
    </div>
  );
}