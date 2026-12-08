import React, { useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { motion } from 'framer-motion';
import {
  PieChart, Pie, Cell, BarChart, Bar, ComposedChart, Line,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import { format } from 'date-fns';
import { Weight, Wallet, Percent, PackageCheck, Download } from 'lucide-react';
import BackButton from '@/components/shared/BackButton';
import { Button } from '@/components/ui/button';
import { exportHarvestsCsv } from '@/lib/csv';

const VARIETIES = ['All', 'MD2', 'Morris', 'Maspine'];
const DEFAULT_PRICE = 3.0;
const GRADE_A = 'hsl(160 84% 39%)';
const REJECTED = 'hsl(0 78% 58%)';

const rm = (value) =>
  `RM ${Number(value || 0).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function Analytics() {
  const { user } = useAuth();
  const [variety, setVariety] = useState('All');

  const { data: raw, isLoading } = useQuery({
    queryKey: ['harvests', user?.id],
    queryFn: () => base44.entities.Harvest.filter(
      { farmer_id: user?.id },
      { sort: '-harvest_date', limit: 300 }
    ),
    enabled: !!user?.id,
  });

  const harvests = Array.isArray(raw) ? raw : (raw?.items ?? []);

  const filtered = useMemo(
    () => (variety === 'All' ? harvests : harvests.filter((h) => h.variety === variety)),
    [harvests, variety]
  );

  const approved = filtered.filter((h) => h.status === 'Approved');
  const rejected = filtered.filter((h) => h.status === 'Rejected');

  const totalKg = approved.reduce((sum, h) => sum + (h.weight_kg || 0), 0);
  const revenue = approved.reduce((sum, h) => sum + (h.weight_kg || 0) * (h.price_per_kg ?? DEFAULT_PRICE), 0);
  const passRate = filtered.length ? Math.round((approved.length / filtered.length) * 100) : 0;

  const pieData = [
    { name: 'Grade A', value: approved.length, color: GRADE_A },
    { name: 'Rejected', value: rejected.length, color: REJECTED },
  ].filter((d) => d.value > 0);

  const plotData = useMemo(() => {
    const map = {};
    approved.forEach((h) => {
      const key = h.plot_number || 'Unassigned';
      if (!map[key]) map[key] = { plot: key, batches: 0, kg: 0 };
      map[key].batches += 1;
      map[key].kg += h.weight_kg || 0;
    });
    return Object.values(map).sort((a, b) => b.batches - a.batches);
  }, [approved]);

  const monthlyData = useMemo(() => {
    const map = {};
    approved.forEach((h) => {
      if (!h.harvest_date) return;
      const key = String(h.harvest_date).slice(0, 7);
      if (!map[key]) map[key] = { key, kg: 0, revenue: 0 };
      map[key].kg += h.weight_kg || 0;
      map[key].revenue += (h.weight_kg || 0) * (h.price_per_kg ?? DEFAULT_PRICE);
    });
    return Object.values(map)
      .sort((a, b) => a.key.localeCompare(b.key))
      .slice(-6)
      .map((row) => ({
        label: format(new Date(`${row.key}-01T00:00:00`), 'MMM yyyy'),
        kg: Number(row.kg.toFixed(2)),
        revenue: Number(row.revenue.toFixed(2)),
      }));
  }, [approved]);

  const logs = [...filtered]
    .sort((a, b) => String(b.harvest_date || '').localeCompare(String(a.harvest_date || '')))
    .slice(0, 20);

  const kpis = [
    { icon: Weight, label: 'Total Harvested', value: `${totalKg.toLocaleString('en-MY', { maximumFractionDigits: 1 })} kg`, color: '#7c3aed', bg: '#ede9fe' },
    { icon: Wallet, label: 'Estimated Revenue', value: rm(revenue), color: '#16a34a', bg: '#dcfce7' },
    { icon: Percent, label: 'Quality Gate Pass Rate', value: `${passRate}%`, color: '#0284c7', bg: '#e0f2fe' },
    { icon: PackageCheck, label: 'Grade A / Rejected', value: `${approved.length} / ${rejected.length}`, color: '#d97706', bg: '#fef3c7' },
  ];

  return (
    <div className="space-y-4 max-w-3xl mx-auto">
      <div className="flex items-center gap-3">
        <BackButton fallback="/farmer/home" />
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-display font-bold">Yield &amp; Revenue Summary</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Live from your harvest records</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 w-full">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-xs font-semibold text-muted-foreground flex-shrink-0">Variety</span>
          <Select value={variety} onValueChange={setVariety}>
            <SelectTrigger className="rounded-xl h-9 w-auto flex-1 min-w-0 max-w-[165px] px-2.5 py-1.5 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {VARIETIES.map((v) => <SelectItem key={v} value={v}>{v}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => exportHarvestsCsv(filtered, 'pinegrow-analytics.csv')}
          className="rounded-xl shrink-0 whitespace-nowrap px-2.5 py-1.5 h-9 text-[11px] sm:text-xs font-bold"
        >
          <Download className="w-3.5 h-3.5 mr-1 flex-shrink-0" />
          Export CSV/Excel
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {kpis.map((k, i) => (
          <motion.div
            key={k.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="bg-white rounded-2xl border border-border/60 shadow-premium p-4"
          >
            <div className="w-8 h-8 rounded-xl flex items-center justify-center mb-2.5" style={{ background: k.bg }}>
              <k.icon className="w-4 h-4" style={{ color: k.color }} />
            </div>
            <p className="text-lg font-display font-bold break-all">{k.value}</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">{k.label}</p>
          </motion.div>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => <Card key={i} className="h-40 rounded-2xl animate-pulse bg-muted" />)}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="p-8 rounded-2xl glass-card text-center">
          <p className="text-sm text-muted-foreground">No harvest records match this filter.</p>
        </Card>
      ) : (
        <>
          {/* Harvest quality */}
          <Card className="rounded-2xl glass-card p-4">
            <h3 className="font-display font-bold text-sm mb-1">Harvest Quality</h3>
            <p className="text-[10px] text-muted-foreground mb-2">Quality gate outcome across your harvest history</p>
            <ResponsiveContainer width="100%" height={190}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={44} outerRadius={72} dataKey="value" paddingAngle={4}>
                  {pieData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={(value, name) => [`${value} harvests`, name]} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 mt-1">
              <div className="flex items-center gap-1.5 text-xs">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: GRADE_A }} />
                <span className="text-muted-foreground">Grade A ({approved.length})</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: REJECTED }} />
                <span className="text-muted-foreground">Rejected ({rejected.length})</span>
              </div>
            </div>
          </Card>

          {/* Productivity by plot */}
          <Card className="rounded-2xl glass-card p-4">
            <h3 className="font-display font-bold text-sm mb-1">Productivity by Plot</h3>
            <p className="text-[10px] text-muted-foreground mb-2">Grade A harvests per plot</p>
            {plotData.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-6">No approved harvests yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={plotData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(0 0% 90%)" />
                  <XAxis dataKey="plot" tick={{ fontSize: 10 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10 }} width={28} />
                  <Tooltip formatter={(value, name) => [value, name === 'batches' ? 'Grade A harvests' : 'kg']} />
                  <Bar dataKey="batches" name="batches" fill={GRADE_A} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>

          {/* Monthly harvest & revenue */}
          <Card className="rounded-2xl glass-card p-4">
            <h3 className="font-display font-bold text-sm mb-1">Monthly Harvest &amp; Revenue Trend</h3>
            <p className="text-[10px] text-muted-foreground mb-2">Approved weight (kg) and estimated revenue (RM)</p>
            {monthlyData.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-6">No monthly data yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <ComposedChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(0 0% 90%)" />
                  <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 10 }} width={34} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10 }} width={44} tickFormatter={(v) => `RM ${v}`} />
                  <Tooltip
                    formatter={(value, name) =>
                      name === 'Revenue (RM)' ? [rm(value), name] : [`${value} kg`, name]
                    }
                  />
                  <Bar yAxisId="left" dataKey="kg" name="Weight (kg)" fill={GRADE_A} radius={[4, 4, 0, 0]} />
                  <Line yAxisId="right" type="monotone" dataKey="revenue" name="Revenue (RM)" stroke="hsl(38 92% 50%)" strokeWidth={2.5} dot={{ r: 3 }} />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </Card>

          {/* Recent harvest logs */}
          <Card className="rounded-2xl glass-card p-4">
            <h3 className="font-display font-bold text-sm mb-3">Recent Harvest Logs</h3>
            <div className="overflow-x-auto -mx-4 px-4">
              <table className="w-full min-w-[680px] text-sm">
                <thead>
                  <tr className="text-left text-[10px] uppercase tracking-wide text-muted-foreground border-b border-border/50">
                    <th className="pb-2 font-semibold">Batch Code</th>
                    <th className="pb-2 font-semibold">Variety</th>
                    <th className="pb-2 font-semibold">Plot</th>
                    <th className="pb-2 font-semibold">Brix</th>
                    <th className="pb-2 font-semibold">Weight</th>
                    <th className="pb-2 font-semibold">Est. Value</th>
                    <th className="pb-2 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((h) => {
                    const isApproved = h.status === 'Approved';
                    return (
                      <tr key={h.id} className="border-b border-border/30 last:border-0">
                        <td className="py-2 pr-3">
                          {h.batch_code ? (
                            <span className="font-mono text-[11px] font-semibold text-emerald-800">{h.batch_code}</span>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="py-2 pr-3 text-xs font-medium">{h.variety}</td>
                        <td className="py-2 pr-3 text-xs text-muted-foreground">{h.plot_number || '—'}</td>
                        <td className="py-2 pr-3 text-xs">{h.brix_value ?? '—'}</td>
                        <td className="py-2 pr-3 text-xs">{h.weight_kg != null ? `${h.weight_kg} kg` : '—'}</td>
                        <td className="py-2 pr-3 text-xs font-semibold whitespace-nowrap">
                          {isApproved ? rm((h.weight_kg || 0) * (h.price_per_kg ?? DEFAULT_PRICE)) : '—'}
                        </td>
                        <td className="py-2">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isApproved ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                          }`}>
                            {h.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}