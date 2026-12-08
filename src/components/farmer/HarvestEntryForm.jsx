import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CheckCircle2, XCircle, Loader2, QrCode, Sprout } from 'lucide-react';
import { toast } from 'sonner';
import { buildQrUrl } from '@/lib/passport';
import { DEFAULT_PRICE, today, buildBatchCode, passesQualityGate } from '@/lib/quality';

const VARIETIES = ['MD2', 'Morris', 'Maspine'];

export default function HarvestEntryForm({ initialFarm = '' }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [farmName, setFarmName] = useState(initialFarm);
  const [variety, setVariety] = useState('MD2');
  const [plotNumber, setPlotNumber] = useState('');
  const [plantingDate, setPlantingDate] = useState('');
  const [harvestDate, setHarvestDate] = useState(today());
  const [brixValue, setBrixValue] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [pricePerKg, setPricePerKg] = useState(String(DEFAULT_PRICE));
  const [result, setResult] = useState(null);

  const { data: raw } = useQuery({
    queryKey: ['harvests', user?.id],
    queryFn: () => base44.entities.Harvest.filter({ farmer_id: user?.id }, { sort: '-created_date', limit: 100 }),
    enabled: !!user?.id,
  });
  const existing = Array.isArray(raw) ? raw : (raw?.items ?? []);
  const farmNames = [...new Set(existing.map((h) => h.farm_name).filter(Boolean))];

  // Farm dropdown is populated from the farmer's registered farms in My Farms.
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

  useEffect(() => {
    if (initialFarm) setFarmName(initialFarm);
  }, [initialFarm]);

  const submitHarvest = useMutation({
    mutationFn: (data) => base44.entities.Harvest.create(data),
    onSuccess: (_, data) => {
      queryClient.invalidateQueries({ queryKey: ['harvests'] });
      queryClient.invalidateQueries({ queryKey: ['harvest-stats'] });
      // Keep the buyer catalog in sync the moment a batch is issued.
      queryClient.invalidateQueries({ queryKey: ['catalog'] });
      setResult(data);
      if (data.status === 'Approved') {
        toast.success(`Quality gate passed — ${data.batch_code}`);
      } else {
        toast.error('Quality gate failed — harvest rejected');
      }
      setPlotNumber('');
      setBrixValue('');
      setWeightKg('');
    },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const brix = parseFloat(brixValue);
    const weight = parseFloat(weightKg);
    const plot = plotNumber.trim().replace(/\s+/g, '').toUpperCase();
    const farm = farmName.trim();
    const price = parseFloat(pricePerKg);

    if (!farm) { toast.error('Select a farm from My Farms'); return; }
    if (!plot) { toast.error('Enter a plot number'); return; }
    if (!harvestDate) { toast.error('Enter the harvest date'); return; }
    if (isNaN(brix) || isNaN(weight)) { toast.error('Enter both Brix value and weight'); return; }

    // Quality gate: Brix >= 12 AND 1.8 <= Weight <= 2.5
    const approved = passesQualityGate(brix, weight);

    let batchCode = '';
    let qrUrl = '';
    if (approved) {
      const total = await base44.entities.Harvest.count({});
      batchCode = buildBatchCode({ variety, harvestDate, plot, total });
      qrUrl = buildQrUrl(batchCode, 150);
    }

    submitHarvest.mutate({
      farmer_id: user.id,
      farm_name: farm,
      variety,
      plot_number: plot,
      planting_date: plantingDate || undefined,
      harvest_date: harvestDate,
      brix_value: brix,
      weight_kg: weight,
      status: approved ? 'Approved' : 'Rejected',
      quality_grade: approved ? 'Grade A' : 'Reject',
      batch_code: batchCode,
      qr_code_url: qrUrl,
      price_per_kg: isNaN(price) ? DEFAULT_PRICE : price,
    });
  };

  return (
    <Card className="rounded-2xl glass-card p-4 md:p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
          <Sprout className="w-4 h-4 text-primary" />
        </div>
        <div>
          <h2 className="font-display font-bold text-base">Harvest Entry</h2>
          <p className="text-[10px] text-muted-foreground">
            Brix ≥ 12 · Weight 1.8–2.5 kg to pass the quality gate
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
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
            <Label className="text-xs text-muted-foreground mb-1 block">Variety *</Label>
            <Select value={variety} onValueChange={setVariety}>
              <SelectTrigger className="rounded-xl h-11"><SelectValue /></SelectTrigger>
              <SelectContent>
                {VARIETIES.map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Plot Number *</Label>
            <Input
              value={plotNumber}
              onChange={e => setPlotNumber(e.target.value)}
              placeholder="e.g. A12"
              className="rounded-xl h-11"
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Planting Date</Label>
            <Input
              type="date"
              value={plantingDate}
              onChange={e => setPlantingDate(e.target.value)}
              className="rounded-xl h-11"
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Harvest Date *</Label>
            <Input
              type="date"
              value={harvestDate}
              onChange={e => setHarvestDate(e.target.value)}
              className="rounded-xl h-11"
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Brix Value *</Label>
            <Input
              type="number"
              step="0.1"
              value={brixValue}
              onChange={e => setBrixValue(e.target.value)}
              placeholder="e.g. 14.5"
              className="rounded-xl h-11"
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Weight (kg) *</Label>
            <Input
              type="number"
              step="0.1"
              value={weightKg}
              onChange={e => setWeightKg(e.target.value)}
              placeholder="e.g. 2.1"
              className="rounded-xl h-11"
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Price (RM / kg)</Label>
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
          type="submit"
          disabled={submitHarvest.isPending}
          className="w-full h-12 rounded-xl gradient-green text-white border-0 font-semibold"
        >
          {submitHarvest.isPending ? (
            <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Submitting...</>
          ) : (
            'Submit Harvest'
          )}
        </Button>
      </form>

      {result && (
        <div
          className={`mt-4 p-3 rounded-xl border flex items-start gap-3 ${
            result.status === 'Approved' ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'
          }`}
        >
          {result.status === 'Approved' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
          ) : (
            <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          )}
          <div className="flex-1 min-w-0">
            <p className={`text-sm font-bold ${result.status === 'Approved' ? 'text-emerald-800' : 'text-red-800'}`}>
              {result.status} · {result.quality_grade}
            </p>
            {result.status === 'Approved' ? (
              <div className="flex items-center gap-3 mt-2">
                <img
                  src={result.qr_code_url}
                  alt={`QR for ${result.batch_code}`}
                  className="w-16 h-16 rounded-lg bg-white p-1 border border-emerald-200"
                />
                <div className="min-w-0">
                  <p className="text-xs text-emerald-700 flex items-center gap-1">
                    <QrCode className="w-3 h-3" /> Batch Code
                  </p>
                  <p className="font-mono text-sm font-bold text-emerald-900 break-all">{result.batch_code}</p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-red-700 mt-0.5">
                No batch code issued. Needs Brix ≥ 12 and weight between 1.8 and 2.5 kg.
              </p>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}