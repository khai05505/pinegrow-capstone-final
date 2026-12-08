import React, { useEffect, useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FlaskConical, Calculator, Search, Trash2, Sprout } from 'lucide-react';
import { toast } from 'sonner';

const RATES = { MD2: 1.5, Morris: 1.2, Maspine: 1.0 };
const DEFAULT_PRICE_PER_KG = 2.5;

const RECOMMENDATIONS = {
  MD2: [
    'NPK 12-12-17-2 + TE — split into 4 applications across the 12-month cycle.',
    'Apply 300 g per plant at 2, 5, 8 and 11 months after planting.',
    'Supplement with foliar boron at flowering to prevent fruit heart rot.',
  ],
  Morris: [
    'NPK 15-15-15 for the vegetative stage, then switch to high-potassium at fruiting.',
    'Apply 250 g per plant per cycle, banded 15 cm from the stem.',
    'Maintain soil pH 5.0–6.0 with agricultural lime every 2 cycles.',
  ],
  Maspine: [
    'Organic compost base (2 t/ha) plus NPK 16-16-16 for the first three months.',
    'Apply 220 g per plant per cycle — split into three doses.',
    'Add potassium sulphate at fruit development for better sweetness.',
  ],
};

const rm = (value) =>
  `RM ${Number(value || 0).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function FertilizerCalculator() {
  const { user } = useAuth();
  const [farmName, setFarmName] = useState('');
  const [plotNumber, setPlotNumber] = useState('');
  const [variety, setVariety] = useState('MD2');
  const [area, setArea] = useState('');
  const [pricePerKg, setPricePerKg] = useState(String(DEFAULT_PRICE_PER_KG));
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState('');

  const storageKey = `pg_fertilizer_history_${user?.id || 'guest'}`;

  const { data: raw } = useQuery({
    queryKey: ['harvests', user?.id],
    queryFn: () => base44.entities.Harvest.filter({ farmer_id: user?.id }, { sort: '-created_date', limit: 100 }),
    enabled: !!user?.id,
  });
  const harvests = Array.isArray(raw) ? raw : (raw?.items ?? []);
  const farmNames = useMemo(
    () => [...new Set(harvests.map((h) => h.farm_name).filter(Boolean))],
    [harvests]
  );
  // Farm dropdown is populated from the farmer's registered farms in My Farms,
  // exactly like the Harvest Entry form.
  const { data: farmsRaw = [] } = useQuery({
    queryKey: ['my-farms'],
    queryFn: () => base44.entities.Farm.filter({ created_by_id: user?.id }, { limit: 50 }),
    enabled: !!user?.id,
    select: (res) => (Array.isArray(res) ? res : res?.items ?? []),
  });

  const farmOptions = [...new Set([
    ...farmsRaw.map((f) => f.name).filter(Boolean),
    ...farmNames,
  ])];

  useEffect(() => {
    if (!farmName && farmOptions.length > 0) setFarmName(farmOptions[0]);
  }, [farmName, farmOptions.length]);

  const selectedFarmId = farmsRaw.find((f) => f.name === farmName)?.id || '';

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
      setHistory(Array.isArray(stored) ? stored : []);
    } catch (err) {
      setHistory([]);
    }
  }, [storageKey]);

  const persist = (next) => {
    setHistory(next);
    localStorage.setItem(storageKey, JSON.stringify(next.slice(0, 50)));
  };

  const handleCalculate = () => {
    const hectares = parseFloat(area);
    const price = parseFloat(pricePerKg);
    if (!farmName.trim()) { toast.error('Enter the farm name'); return; }
    if (isNaN(hectares) || hectares <= 0) { toast.error('Enter the land area in hectares'); return; }

    const rate = RATES[variety];
    const totalKg = Number((hectares * rate).toFixed(2));
    const cost = Number((totalKg * (isNaN(price) ? DEFAULT_PRICE_PER_KG : price)).toFixed(2));

    const entry = {
      id: `${Date.now()}`,
      date: new Date().toISOString(),
      farmId: selectedFarmId,
      farmName: farmName.trim(),
      plotNumber: plotNumber.trim().toUpperCase(),
      variety,
      area: hectares,
      rate,
      totalKg,
      pricePerKg: isNaN(price) ? DEFAULT_PRICE_PER_KG : price,
      cost,
    };

    setResult(entry);
    persist([entry, ...history]);
    toast.success(`${totalKg} kg of fertilizer calculated`);
  };

  const filtered = history.filter((row) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      row.farmName?.toLowerCase().includes(q) ||
      row.plotNumber?.toLowerCase().includes(q) ||
      row.variety?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <Card className="rounded-2xl glass-card p-4 md:p-5">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-xl bg-teal-50 flex items-center justify-center">
            <FlaskConical className="w-4 h-4 text-teal-600" />
          </div>
          <div>
            <h2 className="font-display font-bold text-base">Fertilizer Calculator</h2>
            <p className="text-[10px] text-muted-foreground">
              MD2 {RATES.MD2} kg/ha · Morris {RATES.Morris} kg/ha · Maspine {RATES.Maspine} kg/ha
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Farm Name *</Label>
            {farmOptions.length > 0 ? (
              <Select value={farmName} onValueChange={setFarmName}>
                <SelectTrigger className="rounded-xl h-11"><SelectValue placeholder="Select farm" /></SelectTrigger>
                <SelectContent>
                  {farmOptions.map((name) => <SelectItem key={name} value={name}>{name}</SelectItem>)}
                </SelectContent>
              </Select>
            ) : (
              <Input
                value={farmName}
                onChange={e => setFarmName(e.target.value)}
                placeholder="e.g. Barkath Pineapple"
                className="rounded-xl h-11"
              />
            )}
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Plot Number</Label>
            <Input
              value={plotNumber}
              onChange={e => setPlotNumber(e.target.value)}
              placeholder="e.g. A12"
              className="rounded-xl h-11"
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Variety</Label>
            <Select value={variety} onValueChange={setVariety}>
              <SelectTrigger className="rounded-xl h-11"><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.keys(RATES).map(v => (
                  <SelectItem key={v} value={v}>{v} ({RATES[v]} kg/ha)</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Land Area (ha)</Label>
            <Input
              type="number"
              step="0.1"
              value={area}
              onChange={e => setArea(e.target.value)}
              placeholder="e.g. 2.5"
              className="rounded-xl h-11"
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Fertilizer Price (RM / kg)</Label>
            <Input
              type="number"
              step="0.01"
              value={pricePerKg}
              onChange={e => setPricePerKg(e.target.value)}
              className="rounded-xl h-11"
            />
          </div>
        </div>

        <Button
          onClick={handleCalculate}
          className="w-full h-12 rounded-xl mt-3 font-semibold gradient-green text-white border-0"
        >
          <Calculator className="w-4 h-4 mr-2" /> Calculate
        </Button>

        {result && (
          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="p-4 rounded-xl bg-teal-50 border border-teal-200 text-center">
              <p className="text-[10px] uppercase tracking-wide text-teal-700 font-semibold">Required</p>
              <p className="font-display font-bold text-xl text-teal-800 mt-0.5">{result.totalKg} kg</p>
              <p className="text-[10px] text-teal-600 mt-1">{result.area} ha × {result.rate} kg/ha</p>
            </div>
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-center">
              <p className="text-[10px] uppercase tracking-wide text-amber-700 font-semibold">Estimated Price</p>
              <p className="font-display font-bold text-xl text-amber-800 mt-0.5">{rm(result.cost)}</p>
              <p className="text-[10px] text-amber-600 mt-1">{rm(result.pricePerKg)} / kg</p>
            </div>
          </div>
        )}
      </Card>

      {/* Recommendations */}
      <Card className="rounded-2xl glass-card p-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center">
            <Sprout className="w-4 h-4 text-emerald-600" />
          </div>
          <h3 className="font-display font-bold text-sm">Best Fertilizer Recommendations · {variety}</h3>
        </div>
        <ul className="space-y-1.5">
          {RECOMMENDATIONS[variety].map((tip) => (
            <li key={tip} className="text-xs text-muted-foreground flex items-start gap-2">
              <span className="w-1 h-1 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
              {tip}
            </li>
          ))}
        </ul>
      </Card>

      {/* Calculation history */}
      <Card className="rounded-2xl glass-card p-4">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h3 className="font-display font-bold text-sm">Calculation History</h3>
          {history.length > 0 && (
            <button
              onClick={() => { persist([]); setResult(null); toast.success('History cleared'); }}
              className="text-[11px] text-muted-foreground flex items-center gap-1 hover:text-destructive"
            >
              <Trash2 className="w-3 h-3" /> Clear
            </button>
          )}
        </div>

        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search farm, plot or variety..."
            className="pl-9 rounded-xl h-10 text-sm"
          />
        </div>

        {filtered.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-6">No calculations saved yet.</p>
        ) : (
          <div className="overflow-x-auto -mx-4 px-4">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="text-left text-[10px] uppercase tracking-wide text-muted-foreground border-b border-border/50">
                  <th className="pb-2 font-semibold">Date</th>
                  <th className="pb-2 font-semibold">Farm</th>
                  <th className="pb-2 font-semibold">Plot</th>
                  <th className="pb-2 font-semibold">Variety</th>
                  <th className="pb-2 font-semibold">Area</th>
                  <th className="pb-2 font-semibold">Required</th>
                  <th className="pb-2 font-semibold">Est. Price</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={row.id} className="border-b border-border/30 last:border-0">
                    <td className="py-2 pr-3 text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(row.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="py-2 pr-3 text-xs max-w-[140px] truncate">{row.farmName}</td>
                    <td className="py-2 pr-3 text-xs text-muted-foreground">{row.plotNumber || '—'}</td>
                    <td className="py-2 pr-3 text-xs font-medium">{row.variety}</td>
                    <td className="py-2 pr-3 text-xs">{row.area} ha</td>
                    <td className="py-2 pr-3 text-xs font-semibold">{row.totalKg} kg</td>
                    <td className="py-2 text-xs font-semibold text-primary whitespace-nowrap">{rm(row.cost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}