import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Leaf, Weight, FlaskConical, BarChart3, ChevronRight,
  Wallet, Package, MapPin, Download
} from 'lucide-react';
import HarvestCalendarCard from '@/components/dashboard/HarvestCalendarCard';
import MyFarmsCard from '@/components/farmer/MyFarmsCard';
import { Button } from '@/components/ui/button';
import { exportHarvestsCsv } from '@/lib/csv';
import { greetUser } from '@/lib/greeting';

const DEFAULT_PRICE = 3.0;
const RATES = { MD2: 1.5, Morris: 1.2, Maspine: 1.0 };

const rm = (value) =>
  `RM ${Number(value || 0).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function FarmerDashboard() {
  const { user } = useAuth();

  const { data: raw } = useQuery({
    queryKey: ['harvests', user?.id],
    queryFn: () => base44.entities.Harvest.filter(
      { farmer_id: user?.id },
      { sort: '-harvest_date', limit: 200 }
    ),
    enabled: !!user?.id,
  });

  const harvests = Array.isArray(raw) ? raw : (raw?.items ?? []);

  const approved = harvests.filter((h) => h.status === 'Approved');
  const rejected = harvests.filter((h) => h.status === 'Rejected');

  const totalYield = approved.reduce((sum, h) => sum + (h.weight_kg || 0), 0);
  const revenue = approved.reduce((sum, h) => sum + (h.weight_kg || 0) * (h.price_per_kg ?? DEFAULT_PRICE), 0);
  const passRate = harvests.length ? Math.round((approved.length / harvests.length) * 100) : 0;

  // Farm plots are derived live from the harvest entries themselves.
  const plotMap = {};
  harvests.forEach((h) => {
    if (!h.plot_number) return;
    const key = h.plot_number;
    if (!plotMap[key]) {
      plotMap[key] = { plot: key, farm: h.farm_name || 'My Farm', batches: 0, kg: 0 };
    }
    if (h.status === 'Approved') {
      plotMap[key].batches += 1;
      plotMap[key].kg += h.weight_kg || 0;
    }
    if (h.farm_name) plotMap[key].farm = h.farm_name;
  });
  const plots = Object.values(plotMap).sort((a, b) => a.plot.localeCompare(b.plot));

  const kpis = [
    { icon: Weight, label: 'Total Yield', value: `${totalYield.toLocaleString('en-MY', { maximumFractionDigits: 1 })} kg`, color: '#7c3aed', bg: '#ede9fe' },
    { icon: Wallet, label: 'Estimated Revenue', value: rm(revenue), color: '#16a34a', bg: '#dcfce7' },
    { icon: Package, label: 'Active Batches', value: `${approved.length}`, color: '#0284c7', bg: '#e0f2fe' },
  ];

  return (
    <div className="space-y-5 max-w-6xl mx-auto">

      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-xl sm:text-2xl font-display font-bold text-foreground">
          {greetUser(user, 'Farmer')}
        </h1>
        <p className="text-[11px] font-bold text-primary mt-1">PineGrow AgriTech</p>
        <p className="text-xs text-muted-foreground">
          Smart Traceability for the Modern Farming Community
        </p>
      </motion.div>

      {/* Summary metrics */}
      <div className="flex items-center justify-between">
        <h2 className="font-display font-bold text-sm">Farm Summary</h2>
        <Button
          variant="outline"
          size="sm"
          onClick={() => exportHarvestsCsv(harvests, 'pinegrow-harvests.csv')}
          className="rounded-xl font-semibold"
        >
          <Download className="w-3.5 h-3.5 mr-1.5" /> Export CSV / Excel
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {kpis.map((k, i) => (
          <motion.div
            key={k.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="bg-white rounded-2xl border border-border/60 shadow-premium p-4"
          >
            <div className="w-8 h-8 rounded-xl flex items-center justify-center mb-3" style={{ background: k.bg }}>
              <k.icon className="w-4 h-4" style={{ color: k.color }} />
            </div>
            <p className="text-lg font-display font-bold text-foreground break-all">{k.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{k.label}</p>
          </motion.div>
        ))}
      </div>

      <MyFarmsCard />

      {/* Shortcut cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

        {/* Harvest log */}
        <Link to="/farmer/harvest?subtab=entry">
          <div className="h-full bg-white rounded-2xl border border-border/60 shadow-premium p-4 hover:border-primary/25 transition-colors">
            <div className="flex items-start justify-between">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center">
                <Leaf className="w-4.5 h-4.5 text-emerald-600" style={{ width: 18, height: 18 }} />
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground/50" />
            </div>
            <p className="font-semibold text-sm mt-3">Harvest Log</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {harvests.length} record{harvests.length === 1 ? '' : 's'} · {approved.length} approved
            </p>
            <p className="text-[11px] text-primary font-semibold mt-2">Record &amp; review harvests</p>
          </div>
        </Link>

        {/* Fertilizer */}
        <Link to="/farmer/harvest?subtab=fertilizer">
          <div className="h-full bg-white rounded-2xl border border-border/60 shadow-premium p-4 hover:border-primary/25 transition-colors">
            <div className="flex items-start justify-between">
              <div className="w-9 h-9 rounded-xl bg-teal-50 flex items-center justify-center">
                <FlaskConical className="w-4.5 h-4.5 text-teal-600" style={{ width: 18, height: 18 }} />
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground/50" />
            </div>
            <p className="font-semibold text-sm mt-3">Fertilizer</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              MD2 {RATES.MD2} · Morris {RATES.Morris} · Maspine {RATES.Maspine} kg/ha
            </p>
            <p className="text-[11px] text-primary font-semibold mt-2">Open calculator</p>
          </div>
        </Link>

        {/* Analytics preview — physical metrics only, no revenue */}
        <Link to="/farmer/analytics">
          <div className="h-full bg-white rounded-2xl border border-border/60 shadow-premium p-4 hover:border-primary/25 transition-colors">
            <div className="flex items-start justify-between">
              <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
                <BarChart3 className="w-4.5 h-4.5 text-blue-600" style={{ width: 18, height: 18 }} />
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground/50" />
            </div>
            <p className="font-semibold text-sm mt-3">Analytics</p>
            <div className="mt-2 space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-muted-foreground">Total Harvest</span>
                <span className="font-semibold">{totalYield.toLocaleString('en-MY', { maximumFractionDigits: 1 })} kg</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-muted-foreground">Quality Gate Pass Rate</span>
                <span className="font-semibold">{passRate}%</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-muted-foreground">Grade A / Rejected</span>
                <span className="font-semibold">
                  <span className="text-emerald-600">{approved.length}</span>
                  <span className="text-muted-foreground"> / </span>
                  <span className="text-red-600">{rejected.length}</span>
                </span>
              </div>
            </div>
          </div>
        </Link>

        {/* Farm plots — live from harvest entries */}
        <div className="h-full bg-white rounded-2xl border border-border/60 shadow-premium p-4">
          <div className="flex items-start justify-between">
            <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center">
              <MapPin className="w-4.5 h-4.5 text-amber-600" style={{ width: 18, height: 18 }} />
            </div>
            <span className="text-[10px] font-semibold text-muted-foreground">{plots.length} plots</span>
          </div>
          <p className="font-semibold text-sm mt-3">Farm Plots</p>
          {plots.length === 0 ? (
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Plots appear automatically once you record a harvest.
            </p>
          ) : (
            <div className="mt-2 space-y-1.5 max-h-32 overflow-y-auto">
              {plots.slice(0, 6).map((p) => (
                <Link
                  key={p.plot}
                  to={`/farmer/batches?plot=${encodeURIComponent(p.plot)}`}
                  className="flex items-center justify-between gap-2 rounded-lg bg-muted/50 px-2 py-1.5 hover:bg-muted"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold truncate">{p.farm} • Plot {p.plot}</p>
                    <p className="text-[10px] text-muted-foreground">{p.batches} batches · {p.kg.toLocaleString('en-MY')} kg</p>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <HarvestCalendarCard harvests={harvests} />
    </div>
  );
}