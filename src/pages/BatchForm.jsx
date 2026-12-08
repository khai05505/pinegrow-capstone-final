import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Save } from 'lucide-react';

const varieties = ['MD2', 'Smooth_Cayenne', 'Queen', 'Red_Spanish', 'Sugarloaf'];
const statusList = ['planted', 'growing', 'flowering', 'fruiting', 'ready_to_harvest', 'harvested', 'available_for_sale', 'sold'];

export default function BatchForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isEdit = !!id;
  const [saving, setSaving] = useState(false);

  const urlParams = new URLSearchParams(window.location.search);
  const preselectedFarm = urlParams.get('farm') || '';

  const [form, setForm] = useState({
    farm_id: preselectedFarm,
    batch_code: '',
    variety: 'MD2',
    planting_date: '',
    expected_harvest_date: '',
    area_hectares: '',
    plant_count: '',
    status: 'planted',
    notes: '',
    price_per_kg: '',
    total_weight_kg: '',
  });

  const { data: farms = [] } = useQuery({
    queryKey: ['my-farms'],
    queryFn: () => base44.entities.Farm.filter({ created_by_id: user.id }),
  });

  const { data: batch } = useQuery({
    queryKey: ['batch', id],
    queryFn: () => base44.entities.PlantingBatch.filter({ id }),
    enabled: isEdit,
  });

  useEffect(() => {
    if (batch?.[0]) {
      const b = batch[0];
      setForm({
        farm_id: b.farm_id || '',
        batch_code: b.batch_code || '',
        variety: b.variety || 'MD2',
        planting_date: b.planting_date || '',
        expected_harvest_date: b.expected_harvest_date || '',
        area_hectares: b.area_hectares || '',
        plant_count: b.plant_count || '',
        status: b.status || 'planted',
        notes: b.notes || '',
        price_per_kg: b.price_per_kg || '',
        total_weight_kg: b.total_weight_kg || '',
      });
    }
  }, [batch]);

  const generateCode = () => {
    // Format: PG-{VARIETY}-{YEAR}-{SEQ} e.g. PG-MD2-2027-001
    const variety = (form.variety || 'UNK').replace('_', '').slice(0, 4).toUpperCase();
    const harvestYear = form.expected_harvest_date
      ? new Date(form.expected_harvest_date).getFullYear()
      : new Date().getFullYear() + 1;
    const seq = String(Math.floor(Math.random() * 900) + 100);
    const code = `PG-${variety}-${harvestYear}-${seq}`;
    setForm(prev => ({ ...prev, batch_code: code }));
  };

  const handleSave = async () => {
    setSaving(true);
    const data = {
      ...form,
      area_hectares: form.area_hectares ? parseFloat(form.area_hectares) : undefined,
      plant_count: form.plant_count ? parseInt(form.plant_count) : undefined,
      price_per_kg: form.price_per_kg ? parseFloat(form.price_per_kg) : undefined,
      total_weight_kg: form.total_weight_kg ? parseFloat(form.total_weight_kg) : undefined,
      qr_code_data: JSON.stringify({
        batch_code: form.batch_code,
        farm_id: form.farm_id,
        variety: form.variety,
        planting_date: form.planting_date,
        expected_harvest_date: form.expected_harvest_date,
      }),
    };
    if (isEdit) {
      await base44.entities.PlantingBatch.update(id, data);
    } else {
      await base44.entities.PlantingBatch.create(data);
    }
    navigate('/batches');
  };

  const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="rounded-xl" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-xl font-display font-bold">{isEdit ? 'Edit Batch' : 'New Batch'}</h1>
      </div>

      <Card className="p-5 rounded-2xl glass-card space-y-4">
        <div>
          <Label>Farm *</Label>
          <Select value={form.farm_id} onValueChange={v => set('farm_id', v)}>
            <SelectTrigger className="mt-1.5 rounded-xl h-11"><SelectValue placeholder="Select farm" /></SelectTrigger>
            <SelectContent>
              {farms.map(f => <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label>Batch Code *</Label>
          <div className="flex gap-2 mt-1.5">
            <Input value={form.batch_code} onChange={e => set('batch_code', e.target.value)} placeholder="PG-ABC123" className="rounded-xl h-11" />
            <Button variant="outline" className="rounded-xl h-11 whitespace-nowrap" onClick={generateCode}>Generate</Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Variety *</Label>
            <Select value={form.variety} onValueChange={v => set('variety', v)}>
              <SelectTrigger className="mt-1.5 rounded-xl h-11"><SelectValue /></SelectTrigger>
              <SelectContent>
                {varieties.map(v => <SelectItem key={v} value={v}>{v.replace('_', ' ')}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Status</Label>
            <Select value={form.status} onValueChange={v => set('status', v)}>
              <SelectTrigger className="mt-1.5 rounded-xl h-11"><SelectValue /></SelectTrigger>
              <SelectContent>
                {statusList.map(s => <SelectItem key={s} value={s}>{s.replace(/_/g, ' ')}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Planting Date *</Label>
            <Input type="date" value={form.planting_date} onChange={e => set('planting_date', e.target.value)} className="mt-1.5 rounded-xl h-11" />
          </div>
          <div>
            <Label>Expected Harvest</Label>
            <Input type="date" value={form.expected_harvest_date} onChange={e => set('expected_harvest_date', e.target.value)} className="mt-1.5 rounded-xl h-11" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Area (ha)</Label>
            <Input type="number" value={form.area_hectares} onChange={e => set('area_hectares', e.target.value)} className="mt-1.5 rounded-xl h-11" />
          </div>
          <div>
            <Label>Plant Count</Label>
            <Input type="number" value={form.plant_count} onChange={e => set('plant_count', e.target.value)} className="mt-1.5 rounded-xl h-11" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Price per kg ($)</Label>
            <Input type="number" step="0.01" value={form.price_per_kg} onChange={e => set('price_per_kg', e.target.value)} className="mt-1.5 rounded-xl h-11" />
          </div>
          <div>
            <Label>Total Weight (kg)</Label>
            <Input type="number" value={form.total_weight_kg} onChange={e => set('total_weight_kg', e.target.value)} className="mt-1.5 rounded-xl h-11" />
          </div>
        </div>

        <div>
          <Label>Notes</Label>
          <Textarea value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Any additional notes..." className="mt-1.5 rounded-xl" />
        </div>

        <Button onClick={handleSave} disabled={saving || !form.farm_id || !form.batch_code || !form.planting_date} className="w-full h-11 rounded-xl gradient-green text-white border-0 font-semibold">
          <Save className="w-4 h-4 mr-2" />
          {saving ? 'Saving...' : isEdit ? 'Update Batch' : 'Create Batch'}
        </Button>
      </Card>
    </div>
  );
}