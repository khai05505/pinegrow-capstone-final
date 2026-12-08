import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { Heart, MapPin, CheckCircle2, Star, Package, Trash2 } from 'lucide-react';

const SAVED_FARMS = [
  { id: 'barkath', name: 'Barkath Pineapple', location: 'Kubang Pasu, Kedah', certified: true, rating: 4.8, reviews: 24, varieties: ['MD2', 'Morris', 'Maspine'] },
  { id: 'tanah-merah', name: 'Tanah Merah Agro', location: 'Tanah Merah, Kelantan', certified: true, rating: 4.5, reviews: 12, varieties: ['MD2', 'Maspine'] },
];

const SAVED_BATCHES = [
  { id: 's3', farm: 'Tanah Merah Agro', location: 'Tanah Merah, Kelantan', variety: 'MD2', grade: 'Grade A', qty_kg: 2200, price_per_kg: 3.40, certified: true },
  { id: 's5', farm: 'Tanah Merah Agro', location: 'Tanah Merah, Kelantan', variety: 'Maspine', grade: 'Premium', qty_kg: 600, price_per_kg: 3.50, certified: true },
];

export default function BuyerSaved() {
  const [tab, setTab] = useState('farms');
  const [savedFarms, setSavedFarms] = useState(SAVED_FARMS);
  const [savedBatches, setSavedBatches] = useState(SAVED_BATCHES);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-display font-bold">Saved</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Your saved farms & batches</p>
      </div>

      <div className="flex gap-2">
        {['farms', 'batches'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all ${tab === t ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>
            {t === 'farms' ? `Farms (${savedFarms.length})` : `Batches (${savedBatches.length})`}
          </button>
        ))}
      </div>

      {tab === 'farms' && (
        <div className="space-y-3">
          {savedFarms.length === 0 ? (
            <Card className="p-10 rounded-2xl glass-card text-center">
              <Heart className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No saved farms yet.</p>
            </Card>
          ) : savedFarms.map((f, i) => (
            <motion.div key={f.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="p-4 rounded-2xl glass-card">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl gradient-green flex items-center justify-center text-white font-bold flex-shrink-0">
                    {f.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1">
                      <p className="text-sm font-semibold truncate">{f.name}</p>
                      {f.certified && <CheckCircle2 className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />}
                    </div>
                    <p className="text-[10px] text-muted-foreground flex items-center gap-0.5 mt-0.5">
                      <MapPin className="w-2.5 h-2.5" />{f.location}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {f.varieties.map(v => (
                        <Badge key={v} className="text-[9px] bg-accent text-accent-foreground border-0 px-1.5 py-0">{v}</Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <button onClick={() => setSavedFarms(s => s.filter(x => x.id !== f.id))}
                      className="text-rose-400 hover:text-rose-600 transition-colors">
                      <Heart className="w-4 h-4 fill-rose-400" />
                    </button>
                    <div className="flex items-center gap-0.5">
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                      <span className="text-xs font-bold">{f.rating}</span>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {tab === 'batches' && (
        <div className="space-y-3">
          {savedBatches.length === 0 ? (
            <Card className="p-10 rounded-2xl glass-card text-center">
              <Package className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No saved batches yet.</p>
            </Card>
          ) : savedBatches.map((b, i) => (
            <motion.div key={b.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="p-4 rounded-2xl glass-card">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1">
                      <p className="text-sm font-semibold">{b.farm}</p>
                      {b.certified && <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />}
                    </div>
                    <p className="text-[10px] text-muted-foreground flex items-center gap-0.5 mt-0.5">
                      <MapPin className="w-2.5 h-2.5" />{b.location}
                    </p>
                    <div className="flex gap-1.5 mt-1.5">
                      <Badge className="text-[9px] bg-accent text-accent-foreground border-0 px-1.5 py-0">{b.variety}</Badge>
                      <Badge className="text-[9px] bg-green-100 text-green-700 border-0 px-1.5 py-0">{b.grade}</Badge>
                    </div>
                    <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground">
                      <span>🍍 {b.qty_kg.toLocaleString()}kg available</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2 flex-shrink-0 ml-3">
                    <button onClick={() => setSavedBatches(s => s.filter(x => x.id !== b.id))}
                      className="text-rose-400 hover:text-rose-600 transition-colors">
                      <Heart className="w-4 h-4 fill-rose-400" />
                    </button>
                    <p className="font-display font-bold text-primary">RM{b.price_per_kg}</p>
                    <p className="text-[9px] text-muted-foreground">/kg</p>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}