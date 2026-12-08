import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';
import { buildQrUrl } from '@/lib/passport';
import { DEFAULT_PRICE, buildBatchCode, passesQualityGate } from '@/lib/quality';

const VARIETIES = ['MD2', 'Morris', 'Maspine'];

const emptyForm = {
  farm_name: '',
  variety: 'MD2',
  plot_number: '',
  planting_date: '',
  harvest_date: '',
  brix_value: '',
  weight_kg: '',
  price_per_kg: String(DEFAULT_PRICE),
};

export default function HarvestEditModal({ harvest, open, onOpenChange }) {
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (!open || !harvest) return;
    setForm({
      farm_name: harvest.farm_name || '',
      variety: harvest.variety || 'MD2',
      plot_number: harvest.plot_number || '',
      planting_date: harvest.planting_date || '',
      harvest_date: harvest.harvest_date || '',
      brix_value: harvest.brix_value ?? '',
      weight_kg: harvest.weight_kg ?? '',
      price_per_kg: String(harvest.price_per_kg ?? DEFAULT_PRICE),
    });
  }, [open, harvest]);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSave = async () => {
    if (!harvest?.id) return;
    const plot = form.plot_number.trim().replace(/\s+/g, '').toUpperCase();
    const brix = parseFloat(form.brix_value);
    const weight = parseFloat(form.weight_kg);
    const price = parseFloat(form.price_per_kg);

    if (!form.farm_name.trim()) { toast.error('Enter the farm name'); return; }
    if (!plot) { toast.error('Enter a plot number'); return; }
    if (!form.harvest_date) { toast.error('Enter the harvest date'); return; }
    if (isNaN(brix) || isNaN(weight)) { toast.error('Enter both Brix value and weight'); return; }

    // Same quality gate as harvest entry — recomputed whenever values change.
    const approved = passesQualityGate(brix, weight);
    let batchCode = harvest.batch_code || '';
    let qrUrl = harvest.qr_code_url || '';
    if (approved && !batchCode) {
      const total = await base44.entities.Harvest.count({});
      batchCode = buildBatchCode({ variety: form.variety, harvestDate: form.harvest_date, plot, total });
      qrUrl = buildQrUrl(batchCode, 150);
    }
    if (!approved) {
      batchCode = '';
      qrUrl = '';
    }

    setSaving(true);
    try {
      await base44.entities.Harvest.update(harvest.id, {
        farm_name: form.farm_name.trim(),
        variety: form.variety,
        plot_number: plot,
        planting_date: form.planting_date || undefined,
        harvest_date: form.harvest_date,
        brix_value: brix,
        weight_kg: weight,
        price_per_kg: isNaN(price) ? DEFAULT_PRICE : price,
        status: approved ? 'Approved' : 'Rejected',
        quality_grade: approved ? 'Grade A' : 'Reject',
        batch_code: batchCode,
        qr_code_url: qrUrl,
      });
      queryClient.invalidateQueries({ queryKey: ['harvests'] });
      queryClient.invalidateQueries({ queryKey: ['harvest-stats'] });
      queryClient.invalidateQueries({ queryKey: ['catalog'] });
      toast.success('Harvest updated');
      onOpenChange(false);
    } catch (error) {
      toast.error('Could not update this harvest');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[92vw] max-w-md max-h-[80vh] overflow-y-auto rounded-2xl p-4 shadow-xl gap-3">
        <DialogHeader>
          <DialogTitle className="font-display text-base">Edit Harvest</DialogTitle>
          <DialogDescription className="text-[11px]">
            Status and batch code follow the quality gate automatically.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2.5">
          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Farm Name *</Label>
            <Input value={form.farm_name} onChange={(e) => set('farm_name', e.target.value)} className="rounded-xl h-9 text-xs sm:h-10 sm:text-sm" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Variety</Label>
              <Select value={form.variety} onValueChange={(v) => set('variety', v)}>
                <SelectTrigger className="rounded-xl h-9 text-xs sm:h-10 sm:text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {VARIETIES.map((v) => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Plot Number *</Label>
              <Input value={form.plot_number} onChange={(e) => set('plot_number', e.target.value)} className="rounded-xl h-9 text-xs sm:h-10 sm:text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Planting Date</Label>
              <Input type="date" value={form.planting_date} onChange={(e) => set('planting_date', e.target.value)} className="rounded-xl h-9 text-xs sm:h-10 sm:text-sm" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Harvest Date *</Label>
              <Input type="date" value={form.harvest_date} onChange={(e) => set('harvest_date', e.target.value)} className="rounded-xl h-9 text-xs sm:h-10 sm:text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Brix *</Label>
              <Input type="number" step="0.1" value={form.brix_value} onChange={(e) => set('brix_value', e.target.value)} className="rounded-xl h-9 text-xs sm:h-10 sm:text-sm" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Weight (kg) *</Label>
              <Input type="number" step="0.1" value={form.weight_kg} onChange={(e) => set('weight_kg', e.target.value)} className="rounded-xl h-9 text-xs sm:h-10 sm:text-sm" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">RM / kg</Label>
              <Input type="number" step="0.01" value={form.price_per_kg} onChange={(e) => set('price_per_kg', e.target.value)} className="rounded-xl h-9 text-xs sm:h-10 sm:text-sm" />
            </div>
          </div>

          <Button
            onClick={handleSave}
            disabled={saving}
            className="w-full h-10 sm:h-11 rounded-xl gradient-green text-white border-0 font-semibold text-xs sm:text-sm"
          >
            {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving…</> : <><Save className="w-4 h-4 mr-2" /> Save Changes</>}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}