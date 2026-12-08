import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { Card } from '@/components/ui/card';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis
} from 'recharts';
import { TrendingUp, DollarSign, Weight, Leaf, Award } from 'lucide-react';
import { format, subMonths } from 'date-fns';

const COLORS = ['#22c55e', '#f59e0b', '#3b82f6', '#a855f7', '#ef4444', '#06b6d4', '#f97316', '#84cc16'];

const gradeColors = { premium: '#eab308', grade_a: '#22c55e', grade_b: '#3b82f6', grade_c: '#9ca3af' };

export default function FarmAnalytics() {
  const { user } = useAuth();

  const { data: farms = [] } = useQuery({ queryKey: ['my-farms'], queryFn: () => base44.entities.Farm.filter({ created_by_id: user.id }) });
  const { data: batches = [] } = useQuery({ queryKey: ['my-batches'], queryFn: () => base44.entities.PlantingBatch.filter({}, '-created_date', 100) });
  const { data: harvests = [] } = useQuery({ queryKey: ['harvest-records'], queryFn: () => base44.entities.HarvestRecord.filter({}, '-harvest_date', 100) });
  const { data: purchases = [] } = useQuery({ queryKey: ['my-sales'], queryFn: () => base44.entities.Purchase.filter({}, '-created_date', 100) });
  const { data: fertLogs = [] } = useQuery({ queryKey: ['fertilizer-logs'], queryFn: () => base44.entities.FertilizerLog.filter({}, '-date_applied', 100) });

  const farmMap = Object.fromEntries(farms.map(f => [f.id, f]));
  const myBatches = batches.filter(b => farmMap[b.farm_id]);
  const myHarvests = harvests.filter(h => farmMap[h.farm_id]);
  const mySales = purchases.filter(p => p.status !== 'cancelled');
  const myFertLogs = fertLogs.filter(l => farmMap[l.farm_id]);

  // Variety distribution
  const varietyCounts = myBatches.reduce((acc, b) => {
    const v = b.variety?.replace('_', ' ') || 'Unknown';
    acc[v] = (acc[v] || 0) + 1;
    return acc;
  }, {});
  const varietyData = Object.entries(varietyCounts).map(([name, value]) => ({ name, value }));

  // Monthly harvest
  const last6 = Array.from({ length: 6 }, (_, i) => {
    const d = subMonths(new Date(), 5 - i);
    const key = format(d, 'MMM yy');
    const kg = myHarvests.filter(h => h.harvest_date && format(new Date(h.harvest_date), 'MMM yy') === key)
      .reduce((s, h) => s + (h.weight_kg || 0), 0);
    const rev = mySales.filter(p => p.created_date && format(new Date(p.created_date), 'MMM yy') === key)
      .reduce((s, p) => s + (p.total_amount || 0), 0);
    return { month: key, kg, revenue: rev };
  });

  // Grade distribution
  const gradeCounts = myHarvests.reduce((acc, h) => { acc[h.quality_grade || 'unknown'] = (acc[h.quality_grade || 'unknown'] || 0) + 1; return acc; }, {});
  const gradeData = Object.entries(gradeCounts).map(([name, value]) => ({ name: name.replace('_', ' '), value }));

  // Batch status pipeline
  const statusCounts = ['planted','growing','flowering','fruiting','ready_to_harvest','harvested','available_for_sale','sold']
    .map(s => ({ status: s.replace(/_/g, ' '), count: myBatches.filter(b => b.status === s).length }));

  // Fertilizer spend by type
  const fertSpend = myFertLogs.reduce((acc, l) => {
    const t = l.fertilizer_type?.replace('_', ' ') || 'Other';
    acc[t] = (acc[t] || 0) + ((l.amount_kg || 0) * (l.cost_per_kg || 0));
    return acc;
  }, {});
  const fertData = Object.entries(fertSpend).map(([name, value]) => ({ name, value: parseFloat(value.toFixed(2)) }));

  const totalRevenue = mySales.reduce((s, p) => s + (p.total_amount || 0), 0);
  const totalHarvest = myHarvests.reduce((s, h) => s + (h.weight_kg || 0), 0);
  const avgBrix = myHarvests.filter(h => h.brix_level).length > 0
    ? (myHarvests.filter(h => h.brix_level).reduce((s, h) => s + h.brix_level, 0) / myHarvests.filter(h => h.brix_level).length).toFixed(1)
    : '—';
  const activeBatches = myBatches.filter(b => !['harvested','available_for_sale','sold'].includes(b.status)).length;

  const kpis = [
    { label: 'Total Revenue', value: `$${totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Total Harvested', value: `${totalHarvest.toLocaleString()} kg`, icon: Weight, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Active Batches', value: activeBatches, icon: Leaf, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Avg. Brix Level', value: avgBrix, icon: Award, color: 'text-purple-600', bg: 'bg-purple-50' },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-display font-bold">Farm Analytics</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Performance overview across all your farms</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3">
        {kpis.map((k, i) => (
          <motion.div key={k.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="p-3 rounded-xl glass-card">
              <div className={`w-8 h-8 rounded-lg ${k.bg} flex items-center justify-center mb-2`}>
                <k.icon className={`w-4 h-4 ${k.color}`} />
              </div>
              <p className={`text-xl font-display font-bold ${k.color}`}>{k.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{k.label}</p>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Monthly Harvest & Revenue */}
      <Card className="p-4 rounded-2xl glass-card">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="w-4 h-4 text-primary" />
          <p className="font-semibold text-sm">Monthly Harvest & Revenue</p>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={last6} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="month" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
            <Legend wrapperStyle={{ fontSize: '11px' }} />
            <Bar dataKey="kg" name="Harvest (kg)" fill="hsl(142 71% 38%)" radius={[4,4,0,0]} />
            <Bar dataKey="revenue" name="Revenue ($)" fill="hsl(38 92% 50%)" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Variety + Grade */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="p-4 rounded-2xl glass-card">
          <p className="font-semibold text-sm mb-3">By Variety</p>
          {varietyData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={120}>
                <PieChart>
                  <Pie data={varietyData} cx="50%" cy="50%" innerRadius={30} outerRadius={52} paddingAngle={3} dataKey="value">
                    {varietyData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1 mt-1">
                {varietyData.map((v, i) => (
                  <div key={v.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />{v.name}</div>
                    <span className="font-medium">{v.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : <p className="text-xs text-muted-foreground text-center py-6">No data</p>}
        </Card>

        <Card className="p-4 rounded-2xl glass-card">
          <p className="font-semibold text-sm mb-3">Harvest Quality</p>
          {gradeData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={120}>
                <PieChart>
                  <Pie data={gradeData} cx="50%" cy="50%" innerRadius={30} outerRadius={52} paddingAngle={3} dataKey="value">
                    {gradeData.map((entry, i) => <Cell key={i} fill={gradeColors[entry.name.replace(' ', '_')] || COLORS[i]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1 mt-1">
                {gradeData.map((g, i) => (
                  <div key={g.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full" style={{ background: gradeColors[g.name.replace(' ', '_')] || COLORS[i] }} />{g.name}</div>
                    <span className="font-medium">{g.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : <p className="text-xs text-muted-foreground text-center py-6">No harvest data</p>}
        </Card>
      </div>

      {/* Batch Pipeline */}
      <Card className="p-4 rounded-2xl glass-card">
        <p className="font-semibold text-sm mb-3">Batch Pipeline</p>
        <ResponsiveContainer width="100%" height={150}>
          <BarChart data={statusCounts.filter(s => s.count > 0)} layout="vertical" margin={{ top: 0, right: 20, left: 60, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis type="number" tick={{ fontSize: 10 }} allowDecimals={false} />
            <YAxis type="category" dataKey="status" tick={{ fontSize: 9 }} />
            <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
            <Bar dataKey="count" fill="hsl(142 71% 38%)" radius={[0,4,4,0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Fertilizer spend */}
      {fertData.length > 0 && (
        <Card className="p-4 rounded-2xl glass-card">
          <p className="font-semibold text-sm mb-3">Fertilizer Spend by Type ($)</p>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={fertData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="name" tick={{ fontSize: 9 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
              <Bar dataKey="value" name="Spend ($)" fill="hsl(160 60% 45%)" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}
    </div>
  );
}