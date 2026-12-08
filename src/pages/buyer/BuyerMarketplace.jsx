import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { motion } from 'framer-motion';
import { Search, BadgeCheck } from 'lucide-react';
import BackButton from '@/components/shared/BackButton';

const VARIETIES = ['All', 'MD2', 'Morris', 'Maspine'];

export default function BuyerMarketplace() {
  const [search, setSearch] = useState('');
  const [variety, setVariety] = useState('All');

  const { data: raw, isLoading } = useQuery({
    queryKey: ['catalog', variety, search],
    queryFn: () => {
      const query = { status: 'Approved' };
      if (variety !== 'All') query.variety = variety;
      if (search.trim()) query.batch_code = { $regex: search.trim(), $options: 'i' };
      return base44.entities.Harvest.filter(query, { sort: '-created_date', limit: 50 });
    },
    refetchInterval: 20000,
  });

  const batches = Array.isArray(raw) ? raw : (raw?.items ?? []);

  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-center gap-3">
        <BackButton fallback="/" />
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-display font-bold">Catalog</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Read-only Grade A traceability records
          </p>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search batch code..."
          className="pl-9 rounded-xl bg-card border-border/50"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {VARIETIES.map(v => (
          <button
            key={v}
            onClick={() => setVariety(v)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
              variety === v ? 'bg-primary text-white' : 'bg-muted/50 text-foreground'
            }`}
          >
            {v}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => <Card key={i} className="h-28 rounded-2xl animate-pulse bg-muted" />)}
        </div>
      ) : batches.length === 0 ? (
        <Card className="p-10 rounded-2xl glass-card text-center">
          <p className="text-muted-foreground text-sm">No verified batches match your filters.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {batches.map((b, i) => (
            <motion.div
              key={b.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <Link to={`/batch/${b.batch_code}`}>
                <Card className="rounded-2xl glass-card overflow-hidden hover:shadow-lg transition-all active:scale-[0.99]">
                  <div className="flex gap-3 p-3">
                    <div className="w-20 h-24 rounded-xl bg-gradient-to-br from-amber-100 to-amber-200 flex items-center justify-center flex-shrink-0 text-4xl">
                      🍍
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col">
                      <p className="font-mono text-xs font-bold text-foreground break-all leading-snug">
                        {b.batch_code}
                      </p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        <Badge className="text-[10px] bg-accent text-accent-foreground border-0 px-2 py-0.5">
                          {b.variety}
                        </Badge>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 inline-flex items-center gap-1">
                          <BadgeCheck className="w-3 h-3" /> {b.quality_grade || 'Grade A'}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">
                        Plot {b.plot_number} · {b.brix_value} °Brix · {b.weight_kg} kg
                      </p>
                      <div className="mt-auto flex items-center justify-between pt-2">
                        <p className="text-base font-display font-bold text-primary">
                          RM {Number(b.price_per_kg ?? 3).toFixed(2)}
                          <span className="text-[10px] font-normal text-muted-foreground"> /kg</span>
                        </p>
                        <span className="px-3 py-1.5 bg-primary/10 text-primary text-[10px] font-bold rounded-lg">
                          View Details
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}