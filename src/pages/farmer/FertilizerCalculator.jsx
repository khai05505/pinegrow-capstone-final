import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { motion } from 'framer-motion';
import { FlaskConical, Plus, X, DollarSign, Calendar, Leaf } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

const fertilizerPresets = {
  NPK: { n: 15, p: 15, k: 15, description: 'Balanced NPK (15-15-15)' },
  Urea: { n: 46, p: 0, k: 0, description: 'High Nitrogen (46-0-0)' },
  DAP: { n: 18, p: 46, k: 0, description: 'Diammonium Phosphate (18-46-0)' },
  Potassium_Chloride: { n: 0, p: 0, k: 60, description: 'Muriate of Potash (0-0-60)' },
  Organic_Compost: { n: 2, p: 1, k: 1.5, description: 'Organic Compost (~2-1-1.5)' },
  Lime: { n: 0, p: 0, k: 0, description: 'Agricultural Lime (pH correction)' },
  Boron: { n: 0, p: 0, k: 0, description: 'Boron micronutrient supplement' },
  Custom: { n: '', p: '', k: '', description: 'Custom blend' },
};

// Pineapple recommended: ~150kg N, ~30kg P, ~300kg K per hectare per crop
const RECOMMENDATIONS = { n: 150, p: 30, k: 300 };

export default function FertilizerCalculator() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [showLog, setShowLog] = useState(false);
  const [calc, setCalc] = useState({ type: 'NPK', area: '', n: 15, p: 15, k: 15, cost_per_kg: '' });
  const [logForm, setLogForm] = useState({ farm_id: '', batch_id: '', date_applied: '', fertilizer_type: 'NPK', amount_kg: '', cost_per_kg: '', notes: '' });

  const { data: farms = [] } = useQuery({ queryKey: ['my-farms'], queryFn: () => base44.entities.Farm.filter({ created_by_id: user.id }) });
  const { data: batches = [] } = useQuery({ queryKey: ['my-batches'], queryFn: () => base44.entities.PlantingBatch.filter({}, '-created_date', 100) });
  const { data: logs = [], isLoading } = useQuery({ queryKey: ['fertilizer-logs'], queryFn: () => base44.entities.FertilizerLog.filter({}, '-date_applied', 50) });

  const createLog = useMutation({
    mutationFn: (data) => base44.entities.FertilizerLog.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['fertilizer-logs'] }); setShowLog(false); toast.success('Application logged!'); },
  });

  const farmMap = Object.fromEntries(farms.map(f => [f.id, f]));
  const myBatches = batches.filter(b => farmMap[b.farm_id]);

  const setType = (type) => {
    const p = fertilizerPresets[type];
    setCalc(prev => ({ ...prev, type, n: p.n, p: p.p, k: p.k }));
  };

  const area = parseFloat(calc.area) || 0;
  const nPerHa = area > 0 ? (calc.n / 100) * 1000 * area : 0; // rough: kg per ha
  const totalKg = area > 0 ? (area * 1000 * ((calc.n + calc.p + calc.k) / 100 / 3)) : 0;
  const recommendedKg = { n: RECOMMENDATIONS.n * area, p: RECOMMENDATIONS.p * area, k: RECOMMENDATIONS.k * area };
  const totalCost = totalKg * (parseFloat(calc.cost_per_kg) || 0);

  const setLog = (k, v) => setLogForm(p => ({ ...p, [k]: v }));

  const myLogs = logs.filter(l => farmMap[l.farm_id]);
  const totalSpend = myLogs.reduce((s, l) => s + ((l.amount_kg || 0) * (l.cost_per_kg || 0)), 0);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-display font-bold">Fertilizer Calculator</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Optimize inputs for your pineapple crops</p>
        </div>
        <Button size="sm" variant="outline" className="rounded-xl" onClick={() => setShowLog(v => !v)}>
          {showLog ? <X className="w-4 h-4" /> : <><Plus className="w-4 h-4 mr-1" /> Log</>}
        </Button>
      </div>

      {/* Recommendations banner */}
      <Card className="p-3 rounded-xl bg-primary/5 border-primary/20">
        <p className="text-xs font-semibold text-primary mb-1.5">📋 Pineapple Nutrient Recommendations (per hectare)</p>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-white rounded-lg p-2"><p className="font-bold text-green-600">150 kg</p><p className="text-[10px] text-muted-foreground">Nitrogen (N)</p></div>
          <div className="bg-white rounded-lg p-2"><p className="font-bold text-orange-500">30 kg</p><p className="text-[10px] text-muted-foreground">Phosphorus (P)</p></div>
          <div className="bg-white rounded-lg p-2"><p className="font-bold text-purple-600">300 kg</p><p className="text-[10px] text-muted-foreground">Potassium (K)</p></div>
        </div>
      </Card>

      {/* Calculator */}
      <Card className="p-4 rounded-2xl glass-card space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <FlaskConical className="w-4 h-4 text-primary" />
          <span className="font-semibold text-sm">Amount Calculator</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs">Fertilizer Type</Label>
            <Select value={calc.type} onValueChange={setType}>
              <SelectTrigger className="mt-1 rounded-xl h-10 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(fertilizerPresets).map(([k, v]) => <SelectItem key={k} value={k}>{k.replace('_', ' ')}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div><Label className="text-xs">Area (hectares)</Label><Input type="number" value={calc.area} onChange={e => setCalc(p => ({ ...p, area: e.target.value }))} placeholder="e.g. 2.5" className="mt-1 rounded-xl h-10 text-sm" /></div>
        </div>
        <p className="text-xs text-muted-foreground bg-muted rounded-lg p-2">{fertilizerPresets[calc.type]?.description}</p>
        {calc.type === 'Custom' && (
          <div className="grid grid-cols-3 gap-2">
            <div><Label className="text-xs">N%</Label><Input type="number" value={calc.n} onChange={e => setCalc(p => ({ ...p, n: e.target.value }))} className="mt-1 rounded-xl h-10 text-sm" /></div>
            <div><Label className="text-xs">P%</Label><Input type="number" value={calc.p} onChange={e => setCalc(p => ({ ...p, p: e.target.value }))} className="mt-1 rounded-xl h-10 text-sm" /></div>
            <div><Label className="text-xs">K%</Label><Input type="number" value={calc.k} onChange={e => setCalc(p => ({ ...p, k: e.target.value }))} className="mt-1 rounded-xl h-10 text-sm" /></div>
          </div>
        )}
        <div><Label className="text-xs">Cost per kg ($)</Label><Input type="number" step="0.01" value={calc.cost_per_kg} onChange={e => setCalc(p => ({ ...p, cost_per_kg: e.target.value }))} placeholder="0.50" className="mt-1 rounded-xl h-10 text-sm" /></div>

        {area > 0 && (
          <div className="bg-accent/50 rounded-xl p-3 space-y-2">
            <p className="text-xs font-semibold">Results for {area} ha</p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-white rounded-lg p-2"><p className="font-bold text-lg text-primary">{totalKg.toFixed(0)} kg</p><p className="text-muted-foreground">Est. total needed</p></div>
              <div className="bg-white rounded-lg p-2"><p className="font-bold text-lg text-green-600">${totalCost.toFixed(2)}</p><p className="text-muted-foreground">Est. total cost</p></div>
            </div>
            <div className="text-xs text-muted-foreground space-y-0.5">
              <p>Recommended N needed: <b>{recommendedKg.n.toFixed(0)} kg</b></p>
              <p>Recommended P needed: <b>{recommendedKg.p.toFixed(0)} kg</b></p>
              <p>Recommended K needed: <b>{recommendedKg.k.toFixed(0)} kg</b></p>
            </div>
          </div>
        )}
      </Card>

      {/* Log form */}
      {showLog && (
        <Card className="p-4 rounded-2xl glass-card space-y-3">
          <p className="font-semibold text-sm">Log Application</p>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs">Farm</Label>
              <Select value={logForm.farm_id} onValueChange={v => setLog('farm_id', v)}>
                <SelectTrigger className="mt-1 rounded-xl h-10 text-sm"><SelectValue placeholder="Select farm" /></SelectTrigger>
                <SelectContent>{farms.map(f => <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label className="text-xs">Date Applied</Label><Input type="date" value={logForm.date_applied} onChange={e => setLog('date_applied', e.target.value)} className="mt-1 rounded-xl h-10 text-sm" /></div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div><Label className="text-xs">Amount (kg)</Label><Input type="number" value={logForm.amount_kg} onChange={e => setLog('amount_kg', e.target.value)} className="mt-1 rounded-xl h-10 text-sm" /></div>
            <div><Label className="text-xs">Cost/kg ($)</Label><Input type="number" step="0.01" value={logForm.cost_per_kg} onChange={e => setLog('cost_per_kg', e.target.value)} className="mt-1 rounded-xl h-10 text-sm" /></div>
          </div>
          <div><Label className="text-xs">Fertilizer Type</Label>
            <Select value={logForm.fertilizer_type} onValueChange={v => setLog('fertilizer_type', v)}>
              <SelectTrigger className="mt-1 rounded-xl h-10 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>{Object.keys(fertilizerPresets).map(k => <SelectItem key={k} value={k}>{k.replace('_', ' ')}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label className="text-xs">Notes</Label><Textarea value={logForm.notes} onChange={e => setLog('notes', e.target.value)} className="mt-1 rounded-xl text-sm min-h-[60px]" /></div>
          <Button onClick={() => createLog.mutate({ ...logForm, amount_kg: parseFloat(logForm.amount_kg) || undefined, cost_per_kg: parseFloat(logForm.cost_per_kg) || undefined })}
            disabled={createLog.isPending || !logForm.farm_id || !logForm.date_applied}
            className="w-full h-10 rounded-xl gradient-green text-white border-0 font-semibold text-sm">
            {createLog.isPending ? 'Saving...' : 'Log Application'}
          </Button>
        </Card>
      )}

      {/* Spend summary */}
      <Card className="p-3 rounded-xl glass-card flex items-center justify-between">
        <div className="flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium">Total Fertilizer Spend</span>
        </div>
        <span className="font-display font-bold text-primary">${totalSpend.toFixed(2)}</span>
      </Card>

      {/* Recent logs */}
      <div className="space-y-2">
        <p className="text-sm font-semibold">Recent Applications</p>
        {isLoading ? <div className="h-16 rounded-2xl bg-muted animate-pulse" /> : myLogs.slice(0, 8).map((log, i) => (
          <motion.div key={log.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
            <Card className="p-3 rounded-xl glass-card flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{log.fertilizer_type?.replace('_', ' ')} · {farmMap[log.farm_id]?.name}</p>
                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                  <Calendar className="w-3 h-3" />{log.date_applied ? format(new Date(log.date_applied), 'MMM d, yyyy') : '—'}
                  {log.amount_kg && <> · <Leaf className="w-3 h-3" />{log.amount_kg} kg</>}
                </p>
              </div>
              {log.amount_kg && log.cost_per_kg && (
                <span className="text-sm font-bold text-primary">${(log.amount_kg * log.cost_per_kg).toFixed(2)}</span>
              )}
            </Card>
          </motion.div>
        ))}
        {!isLoading && myLogs.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No applications logged yet</p>}
      </div>
    </div>
  );
}