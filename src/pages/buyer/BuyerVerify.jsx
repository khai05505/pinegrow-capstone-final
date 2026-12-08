import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, CheckCircle2, XCircle, MapPin, Leaf, Calendar, Package, ScanLine } from 'lucide-react';
import { Link } from 'react-router-dom';

// Mock batch registry
const BATCH_REGISTRY = {
  'B001': { farm: 'Barkath Pineapple', location: 'Kubang Pasu, Kedah', variety: 'MD2', planted: '15 Jan 2026', harvest: '15 Jan 2027', plants: 5000, status: 'growing', certified: true, brix: 14.5, grade: 'Grade A' },
  'B002': { farm: 'Barkath Pineapple', location: 'Kubang Pasu, Kedah', variety: 'Morris', planted: '20 Jan 2026', harvest: '20 Dec 2026', plants: 1430, status: 'growing', certified: true, brix: 13.8, grade: 'Premium' },
  'B003': { farm: 'Barkath Pineapple', location: 'Kubang Pasu, Kedah', variety: 'Maspine', planted: '25 Jan 2026', harvest: '25 Jan 2027', plants: 715, status: 'planted', certified: true, brix: null, grade: 'Premium' },
  'TMA-001': { farm: 'Tanah Merah Agro', location: 'Tanah Merah, Kelantan', variety: 'MD2', planted: '10 Feb 2026', harvest: '10 Feb 2027', plants: 3200, status: 'growing', certified: true, brix: 14.2, grade: 'Grade A' },
};

const STATUS_COLOR = {
  growing: 'bg-emerald-100 text-emerald-700',
  planted: 'bg-blue-100 text-blue-700',
  harvested: 'bg-amber-100 text-amber-700',
  available_for_sale: 'bg-purple-100 text-purple-700',
};

export default function BuyerVerify() {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const [notFound, setNotFound] = useState(false);

  const handleSearch = () => {
    const key = query.trim().toUpperCase();
    const found = BATCH_REGISTRY[key];
    if (found) { setResult(found); setNotFound(false); }
    else { setResult(null); setNotFound(true); }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-display font-bold">Batch Verification</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Enter a batch code or scan QR to verify origin</p>
      </div>

      {/* Search */}
      <Card className="p-4 rounded-2xl glass-card space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={query} onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            placeholder="Enter batch code e.g. B001, TMA-001"
            className="pl-9 rounded-xl bg-muted/50 border-border/50" />
        </div>
        <button onClick={handleSearch}
          className="w-full py-2.5 rounded-xl bg-primary text-white text-sm font-semibold">
          Verify Batch
        </button>
        <Link to="/scan" className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-border text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
          <ScanLine className="w-4 h-4" /> Scan QR Code instead
        </Link>
      </Card>

      {/* Quick codes */}
      <div>
        <p className="text-xs text-muted-foreground mb-2">Try these sample codes:</p>
        <div className="flex flex-wrap gap-2">
          {Object.keys(BATCH_REGISTRY).map(k => (
            <button key={k} onClick={() => { setQuery(k); }}
              className="px-2.5 py-1 rounded-lg bg-muted text-xs font-mono font-medium hover:bg-accent transition-colors">
              {k}
            </button>
          ))}
        </div>
      </div>

      {/* Result */}
      <AnimatePresence mode="wait">
        {result && (
          <motion.div key="found" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <Card className="rounded-2xl glass-card overflow-hidden">
              {/* Green verified banner */}
              <div className="gradient-green p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-white font-bold">Batch Verified ✓</p>
                  <p className="text-white/80 text-xs">Batch <span className="font-mono font-bold">{query.toUpperCase()}</span> is authentic</p>
                </div>
              </div>
              <div className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold">{result.farm}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-0.5 mt-0.5">
                      <MapPin className="w-3 h-3" />{result.location}
                    </p>
                  </div>
                  {result.certified && (
                    <Badge className="bg-green-100 text-green-700 border-0 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> GAP Certified
                    </Badge>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: 'Variety', value: result.variety, icon: Leaf },
                    { label: 'Grade', value: result.grade, icon: Package },
                    { label: 'Planted', value: result.planted, icon: Calendar },
                    { label: 'Harvest', value: result.harvest, icon: Calendar },
                    { label: 'Plants', value: result.plants?.toLocaleString(), icon: Leaf },
                    { label: 'Brix', value: result.brix ? `${result.brix}°Bx` : 'Pending', icon: Package },
                  ].map(f => (
                    <div key={f.label} className="bg-muted/50 rounded-xl p-2.5">
                      <p className="text-[10px] text-muted-foreground">{f.label}</p>
                      <p className="text-xs font-semibold mt-0.5">{f.value}</p>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Status:</span>
                  <Badge className={`${STATUS_COLOR[result.status] || ''} border-0 text-[10px]`}>
                    {result.status.replace('_', ' ')}
                  </Badge>
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {notFound && (
          <motion.div key="notfound" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <Card className="p-6 rounded-2xl glass-card text-center border-red-200">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-3">
                <XCircle className="w-6 h-6 text-red-500" />
              </div>
              <p className="font-semibold text-sm">Batch Not Found</p>
              <p className="text-xs text-muted-foreground mt-1">
                "<span className="font-mono">{query}</span>" could not be verified. Check the code and try again.
              </p>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}