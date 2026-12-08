import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin, Users, DollarSign, Package, Leaf, ChevronDown, ChevronUp,
  Calendar, FlaskConical, Star, ShoppingBag, Facebook, Phone
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, LineChart, Line
} from 'recharts';

// ─── Static demo data for Barkath Pineapple ───────────────────────────────
const VARIETY_DATA = [
  { name: 'MD2', value: 70, plants: 5000, color: '#22c55e' },
  { name: 'Morris', value: 20, plants: 1430, color: '#f59e0b' },
  { name: 'Maspine', value: 10, plants: 715, color: '#3b82f6' },
];

const VARIETIES_INFO = [
  { name: 'MD2', farmGate: 'RM3.50/kg', market: 'RM6–7/kg', note: 'High demand · Intensive care', color: 'bg-green-100 text-green-700', badge: 'Most Popular' },
  { name: 'Morris', farmGate: 'RM3.20/fruit', market: 'RM5/fruit', note: 'Hardy variety · Lower maintenance', color: 'bg-amber-100 text-amber-700', badge: 'Hardy' },
  { name: 'Maspine', farmGate: 'RM3.50/kg', market: 'RM6–7/kg', note: 'Low maintenance', color: 'bg-blue-100 text-blue-700', badge: 'Low Maint.' },
];

const PRODUCTS = [
  { name: 'Pineapple Juice', size: '250ml', price: 'RM4', emoji: '🍹' },
  { name: 'Pineapple Black Sambal', size: '100g', price: 'RM3', emoji: '🌶️' },
];

const TIMELINE = [
  { month: 'Jan 2026', activities: ['Sucker Cleaning', 'Root Treatment', 'Planting'], type: 'planting' },
  { month: 'Feb 2026', activities: ['Foliar Application (Month 2)'], type: 'foliar' },
  { month: 'Mar 2026', activities: ['First Fertilization (60g/plant)'], type: 'fertilizer' },
  { month: 'Apr 2026', activities: ['Foliar Application (Month 4)'], type: 'foliar' },
  { month: 'May 2026', activities: ['Second Fertilization (30g/plant)'], type: 'fertilizer' },
  { month: 'Jun 2026', activities: ['Foliar Application (Month 6)'], type: 'foliar' },
  { month: 'Jul 2026', activities: ['Fruit Fertilization (30g/plant)'], type: 'fertilizer' },
  { month: 'Aug 2026', activities: ['Foliar Application (Month 8)'], type: 'foliar' },
  { month: 'Sep 2026', activities: ['Flower Induction'], type: 'induction' },
  { month: 'Oct 2026', activities: ['Foliar Application (Month 10)'], type: 'foliar' },
  { month: 'Jan 2027', activities: ['Expected Harvest 🍍'], type: 'harvest' },
];

const COST_DATA = [
  { label: 'Jan', cost: 11000 },
  { label: 'Feb', cost: 320 },
  { label: 'Mar', cost: 660 },
  { label: 'Apr', cost: 320 },
  { label: 'May', cost: 330 },
  { label: 'Jun', cost: 320 },
  { label: 'Jul', cost: 375 },
  { label: 'Aug', cost: 320 },
  { label: 'Sep', cost: 200 },
  { label: 'Oct', cost: 320 },
];

const typeStyle = {
  planting: { bg: 'bg-green-500', dot: 'bg-green-500' },
  foliar: { bg: 'bg-teal-500', dot: 'bg-teal-400' },
  fertilizer: { bg: 'bg-amber-500', dot: 'bg-amber-500' },
  induction: { bg: 'bg-purple-500', dot: 'bg-purple-500' },
  harvest: { bg: 'bg-primary', dot: 'bg-primary' },
};

// Batch B001 cost breakdown: 5000 plants × RM2.25 = RM11,250 planting + fertilizer costs
const totalPlantingCost = 5000 * 2.25;  // RM11,250
const fertCost = (300 * 2.20) + (150 * 2.20) + (150 * 2.50) + (5 * 8 * 3); // = 660+330+375+120 = RM1,485
const workerCost = 10 * 60 * 60; // 10 workers × RM60/day × ~60 working days = RM36,000 annually est
const projectedRevenue = 5000 * 1.5 * 3.50; // 5000 plants × 1.5kg avg × RM3.50 = RM26,250

export default function BarkathDemoCard() {
  const [section, setSection] = useState('overview');

  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'varieties', label: 'Varieties' },
    { key: 'timeline', label: 'Timeline' },
    { key: 'economics', label: 'Economics' },
    { key: 'products', label: 'Products' },
  ];

  return (
    <div className="space-y-4">
      {/* Farm header card */}
      <Card className="rounded-2xl overflow-hidden glass-card">
        <div className="relative h-36">
          <img
            src="https://images.unsplash.com/photo-1550159930-40066082a4fc?w=800&q=80"
            alt="Barkath Pineapple"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
          <div className="absolute bottom-3 left-4 text-white">
            <h2 className="font-display font-bold text-lg leading-tight">Barkath Pineapple</h2>
            <p className="text-xs opacity-80 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3" /> Kubang Pasu, Kedah
            </p>
          </div>
          <Badge className="absolute top-3 right-3 bg-blue-500 text-white border-0 text-[10px]">Demo Farm</Badge>
        </div>
        <div className="p-4 grid grid-cols-3 gap-3 text-center">
          <div>
            <p className="text-lg font-display font-bold text-primary">7,145</p>
            <p className="text-[10px] text-muted-foreground">Total Plants</p>
          </div>
          <div>
            <p className="text-lg font-display font-bold text-amber-500">10</p>
            <p className="text-[10px] text-muted-foreground">Workers</p>
          </div>
          <div>
            <p className="text-lg font-display font-bold text-green-600">5 ha</p>
            <p className="text-[10px] text-muted-foreground">Farm Size</p>
          </div>
        </div>
        <div className="px-4 pb-3 flex items-center gap-3 text-xs text-muted-foreground border-t border-border/50 pt-3">
          <Users className="w-3.5 h-3.5" />
          <span className="font-medium text-foreground">Hady Baktiar Samsudin</span>
          <span className="text-muted-foreground">· Owner</span>
          <a href="https://facebook.com" target="_blank" rel="noreferrer" className="ml-auto flex items-center gap-1 text-blue-600">
            <Facebook className="w-3.5 h-3.5" /> FB
          </a>
        </div>
      </Card>

      {/* Tab nav */}
      <div className="flex gap-1 overflow-x-auto pb-0.5 scrollbar-hide">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setSection(t.key)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${section === t.key ? 'bg-primary text-white shadow-sm' : 'bg-muted text-muted-foreground hover:text-foreground'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {section === 'overview' && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          {/* Variety distribution pie */}
          <Card className="p-4 rounded-2xl glass-card">
            <p className="font-semibold text-sm mb-3">Plantation Distribution</p>
            <div className="flex items-center gap-4">
              <ResponsiveContainer width={110} height={110}>
                <PieChart>
                  <Pie data={VARIETY_DATA} cx="50%" cy="50%" innerRadius={28} outerRadius={48} paddingAngle={3} dataKey="value">
                    {VARIETY_DATA.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2">
                {VARIETY_DATA.map(v => (
                  <div key={v.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: v.color }} />
                      <span className="font-medium">{v.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold">{v.value}%</span>
                      <span className="text-muted-foreground ml-1.5">{v.plants.toLocaleString()} plants</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* Batch B001 progress */}
          <Card className="p-4 rounded-2xl glass-card">
            <div className="flex items-center justify-between mb-3">
              <p className="font-semibold text-sm">Batch B001 — MD2</p>
              <Badge className="bg-emerald-100 text-emerald-700 border-0 text-[10px]">Growing</Badge>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-muted-foreground">Plants</span><span className="font-semibold">5,000</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Planted</span><span className="font-semibold">15 Jan 2026</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Exp. Harvest</span><span className="font-semibold">15 Jan 2027</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Farm Gate Price</span><span className="font-bold text-primary">RM3.50/kg</span></div>
            </div>
            {/* Progress bar */}
            <div className="mt-3">
              <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                <span>Progress to harvest</span>
                <span>~45%</span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <div className="h-full w-[45%] rounded-full gradient-green" />
              </div>
            </div>
          </Card>

          {/* Worker info */}
          <Card className="p-4 rounded-2xl glass-card">
            <p className="font-semibold text-sm mb-3">Workforce</p>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-muted/50 rounded-xl p-2.5">
                <p className="text-lg font-display font-bold text-primary">10</p>
                <p className="text-[10px] text-muted-foreground">Workers</p>
              </div>
              <div className="bg-muted/50 rounded-xl p-2.5">
                <p className="text-lg font-display font-bold text-amber-600">RM60</p>
                <p className="text-[10px] text-muted-foreground">Daily Wage</p>
              </div>
              <div className="bg-muted/50 rounded-xl p-2.5">
                <p className="text-lg font-display font-bold text-blue-600">RM600</p>
                <p className="text-[10px] text-muted-foreground">Daily Cost</p>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Varieties */}
      {section === 'varieties' && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          {VARIETIES_INFO.map((v, i) => (
            <Card key={v.name} className="p-4 rounded-2xl glass-card">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🍍</span>
                  <p className="font-display font-bold">{v.name}</p>
                </div>
                <Badge className={`${v.color} border-0 text-[10px]`}>{v.badge}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs mb-2">
                <div className="bg-muted/50 rounded-lg p-2">
                  <p className="text-muted-foreground">Farm Gate</p>
                  <p className="font-bold text-primary mt-0.5">{v.farmGate}</p>
                </div>
                <div className="bg-muted/50 rounded-lg p-2">
                  <p className="text-muted-foreground">Market Price</p>
                  <p className="font-bold text-green-600 mt-0.5">{v.market}</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">{v.note}</p>
            </Card>
          ))}
        </motion.div>
      )}

      {/* Timeline */}
      {section === 'timeline' && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-2">
          <p className="text-xs text-muted-foreground">Cultivation calendar for Batch B001 (MD2 · 5,000 plants)</p>
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border/60" />
            {TIMELINE.map((t, i) => {
              const style = typeStyle[t.type] || typeStyle.planting;
              return (
                <motion.div key={t.month} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                  className="flex items-start gap-3 pl-2 mb-3">
                  <div className={`w-5 h-5 rounded-full flex-shrink-0 mt-1 z-10 ${style.bg}`} />
                  <Card className="flex-1 p-3 rounded-xl glass-card">
                    <p className="text-xs font-bold text-primary">{t.month}</p>
                    <ul className="mt-1 space-y-0.5">
                      {t.activities.map(a => (
                        <li key={a} className="text-xs text-foreground flex items-start gap-1.5">
                          <span className="text-muted-foreground mt-0.5">·</span> {a}
                        </li>
                      ))}
                    </ul>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Economics */}
      {section === 'economics' && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          {/* KPI row */}
          <div className="grid grid-cols-2 gap-3">
            <Card className="p-3 rounded-xl glass-card">
              <p className="text-xs text-muted-foreground">Production Cost</p>
              <p className="font-display font-bold text-lg text-red-500 mt-0.5">RM2.20–2.30</p>
              <p className="text-[10px] text-muted-foreground">per plant</p>
            </Card>
            <Card className="p-3 rounded-xl glass-card">
              <p className="text-xs text-muted-foreground">Projected Revenue</p>
              <p className="font-display font-bold text-lg text-green-600 mt-0.5">RM26,250</p>
              <p className="text-[10px] text-muted-foreground">B001 farm gate</p>
            </Card>
            <Card className="p-3 rounded-xl glass-card">
              <p className="text-xs text-muted-foreground">Total Planting Cost</p>
              <p className="font-display font-bold text-lg text-amber-600 mt-0.5">RM11,250</p>
              <p className="text-[10px] text-muted-foreground">5,000 plants × RM2.25</p>
            </Card>
            <Card className="p-3 rounded-xl glass-card">
              <p className="text-xs text-muted-foreground">Fertilizer Cost</p>
              <p className="font-display font-bold text-lg text-blue-600 mt-0.5">RM1,485</p>
              <p className="text-[10px] text-muted-foreground">B001 full season</p>
            </Card>
          </div>
          {/* Monthly cost chart */}
          <Card className="p-4 rounded-2xl glass-card">
            <p className="font-semibold text-sm mb-3">Monthly Input Cost — B001 (RM)</p>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={COST_DATA} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="label" tick={{ fontSize: 9 }} />
                <YAxis tick={{ fontSize: 9 }} />
                <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '11px' }} formatter={(v) => [`RM${v}`, 'Cost']} />
                <Bar dataKey="cost" fill="hsl(142 71% 38%)" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
          {/* Price margin table */}
          <Card className="p-4 rounded-2xl glass-card">
            <p className="font-semibold text-sm mb-3">Price Margins by Variety</p>
            <div className="space-y-2">
              {[
                { v: 'MD2', cost: 2.25, gate: 3.50, market: 6.50 },
                { v: 'Morris', cost: 2.20, gate: 3.20, market: 5.00 },
                { v: 'Maspine', cost: 2.20, gate: 3.50, market: 6.50 },
              ].map(r => (
                <div key={r.v} className="grid grid-cols-4 gap-1 text-xs items-center bg-muted/40 rounded-lg p-2">
                  <span className="font-bold">{r.v}</span>
                  <span className="text-center text-red-500">RM{r.cost}</span>
                  <span className="text-center text-primary font-medium">RM{r.gate}</span>
                  <span className="text-center text-green-600 font-bold">RM{r.market}</span>
                </div>
              ))}
              <div className="grid grid-cols-4 gap-1 text-[10px] text-muted-foreground px-2">
                <span>Variety</span><span className="text-center">Cost/plant</span><span className="text-center">Gate</span><span className="text-center">Market</span>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Products */}
      {section === 'products' && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          <p className="text-xs text-muted-foreground">Value-added farm products from Barkath Pineapple</p>
          {PRODUCTS.map((p, i) => (
            <Card key={p.name} className="p-4 rounded-2xl glass-card flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center text-2xl flex-shrink-0">
                {p.emoji}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-sm">{p.name}</p>
                <p className="text-xs text-muted-foreground">{p.size}</p>
              </div>
              <div className="text-right">
                <p className="font-display font-bold text-primary text-lg">{p.price}</p>
                <p className="text-[10px] text-muted-foreground">per unit</p>
              </div>
            </Card>
          ))}
          <Card className="p-4 rounded-2xl glass-card bg-accent/30 border-primary/20">
            <p className="text-xs text-muted-foreground font-medium">💡 Value-Add Opportunity</p>
            <p className="text-xs text-foreground mt-1">Processing 1,000 kg of pineapple into juice at RM4/250ml can generate <span className="font-bold text-primary">~RM16,000</span> additional revenue vs RM3,500 farm gate.</p>
          </Card>
        </motion.div>
      )}
    </div>
  );
}