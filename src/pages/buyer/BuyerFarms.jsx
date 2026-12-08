import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import BackButton from '@/components/shared/BackButton';
import PartnerFarms from '@/components/buyer/PartnerFarms';

const VARIETIES = ['All', 'MD2', 'Morris', 'Maspine'];

export default function BuyerFarms() {
  const [search, setSearch] = useState('');
  const [variety, setVariety] = useState('All');

  return (
    <div className="w-full max-w-full box-border overflow-hidden space-y-4 pb-4">
      <div className="flex items-center gap-3">
        <BackButton fallback="/" />
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-display font-bold">Farms</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Every verified partner farm, synced in real time
          </p>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search farm name or location..."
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

      <PartnerFarms layout="grid" search={search} variety={variety} />
    </div>
  );
}