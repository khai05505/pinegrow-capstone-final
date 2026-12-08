import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ChevronRight, Package, QrCode, Search, X } from 'lucide-react';
import BackButton from '@/components/shared/BackButton';

export default function Batches() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const plotFilter = params.get('plot');
  const [search, setSearch] = useState('');

  const { data: raw, isLoading } = useQuery({
    queryKey: ['harvests', user?.id, 'approved'],
    queryFn: () => base44.entities.Harvest.filter(
      { farmer_id: user?.id, status: 'Approved' },
      { sort: '-created_date', limit: 100 }
    ),
    enabled: !!user?.id,
  });

  const approved = Array.isArray(raw) ? raw : (raw?.items ?? []);
  const visible = approved.filter((h) => {
    if (plotFilter && h.plot_number !== plotFilter) return false;
    if (search.trim() && !h.batch_code?.toLowerCase().includes(search.trim().toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-4 max-w-3xl mx-auto">
      <div className="flex items-center gap-3">
        <BackButton fallback="/farmer/home" />
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-display font-bold">Batches</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Grade A batches issued by the quality gate
          </p>
        </div>
        <span className="text-xs text-muted-foreground flex-shrink-0">{visible.length} total</span>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search batch code..."
          className="pl-9 rounded-xl h-10 text-sm"
        />
      </div>

      {plotFilter && (
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
            Plot {plotFilter}
            <button onClick={() => setParams({})} aria-label="Clear plot filter">
              <X className="w-3 h-3" />
            </button>
          </span>
        </div>
      )}

      {isLoading ? (
        <div className="flex flex-col gap-3.5 sm:gap-4">
          {[1, 2].map(i => <Card key={i} className="h-24 rounded-2xl animate-pulse bg-muted" />)}
        </div>
      ) : visible.length === 0 ? (
        <Card className="p-8 rounded-2xl glass-card text-center">
          <Package className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">
            {plotFilter ? `No approved batches for plot ${plotFilter}` : 'No approved batches yet'}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Batches appear here once a harvest passes the quality gate.
          </p>
        </Card>
      ) : (
        <div className="flex flex-col gap-3.5 sm:gap-4">
          {visible.map((h, i) => (
            <motion.div
              key={h.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
            >
              <Link to={`/farmer/batches/${h.id}`}>
                <Card className="rounded-2xl glass-card p-4 hover:border-primary/20 hover:shadow-md transition-all active:scale-[0.99]">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center flex-shrink-0 text-2xl">
                      🍍
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-mono text-sm font-bold text-foreground break-all">{h.batch_code}</p>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-accent text-accent-foreground">
                          {h.variety}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                          {h.quality_grade || 'Grade A'}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          Plot {h.plot_number} · {h.weight_kg} kg · {h.brix_value} °Brix
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-1 truncate">
                        {h.farm_name || 'Farm'} · RM {Number(h.price_per_kg ?? 3).toFixed(2)} / kg
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      )}

      <Link to="/farmer/qr-codes">
        <Card className="rounded-2xl glass-card p-4 mt-5 mb-6 flex items-center gap-3 hover:border-primary/20 transition-colors">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center flex-shrink-0">
            <QrCode className="w-5 h-5 text-amber-600" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold">QR Code Management</p>
            <p className="text-xs text-muted-foreground">Download or share batch passports</p>
          </div>
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
        </Card>
      </Link>
    </div>
  );
}