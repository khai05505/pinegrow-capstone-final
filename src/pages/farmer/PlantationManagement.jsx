import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { motion } from 'framer-motion';
import { Leaf, Calendar, MapPin, Plus, ArrowRight, TrendingUp, Sprout } from 'lucide-react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { toast } from 'sonner';

const statusColors = {
  planted: 'bg-blue-100 text-blue-700',
  growing: 'bg-emerald-100 text-emerald-700',
  flowering: 'bg-purple-100 text-purple-700',
  fruiting: 'bg-amber-100 text-amber-700',
  ready_to_harvest: 'bg-orange-100 text-orange-700',
  harvested: 'bg-green-100 text-green-700',
  available_for_sale: 'bg-primary/10 text-primary',
  sold: 'bg-gray-100 text-gray-600',
};

const statusFlow = ['planted', 'growing', 'flowering', 'fruiting', 'ready_to_harvest', 'harvested', 'available_for_sale', 'sold'];

const varietyEmoji = { MD2: '🍍', Smooth_Cayenne: '🌿', Queen: '👑', Red_Spanish: '🔴', Sugarloaf: '🍬' };

export default function PlantationManagement() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('all');

  const { data: farms = [] } = useQuery({
    queryKey: ['my-farms'],
    queryFn: () => base44.entities.Farm.filter({ created_by_id: user.id }),
  });

  const { data: batches = [], isLoading } = useQuery({
    queryKey: ['my-batches'],
    queryFn: () => base44.entities.PlantingBatch.filter({}, '-created_date', 100),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }) => base44.entities.PlantingBatch.update(id, { status }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['my-batches'] }); toast.success('Status updated!'); },
  });

  const farmMap = Object.fromEntries(farms.map(f => [f.id, f]));
  const myBatches = batches.filter(b => farmMap[b.farm_id]);
  const filtered = statusFilter === 'all' ? myBatches : myBatches.filter(b => b.status === statusFilter);

  const advance = (batch) => {
    const idx = statusFlow.indexOf(batch.status);
    if (idx < statusFlow.length - 1) updateMutation.mutate({ id: batch.id, status: statusFlow[idx + 1] });
  };

  const counts = statusFlow.reduce((acc, s) => { acc[s] = myBatches.filter(b => b.status === s).length; return acc; }, {});

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-display font-bold">Plantation Management</h1>
          <p className="text-xs text-muted-foreground mt-0.5">{myBatches.length} active batches across {farms.length} farms</p>
        </div>
        <Link to="/batches/new">
          <Button size="sm" className="rounded-xl gradient-green text-white border-0">
            <Plus className="w-4 h-4 mr-1" /> New Batch
          </Button>
        </Link>
      </div>

      {/* Pipeline Overview */}
      <div className="overflow-x-auto pb-1">
        <div className="flex gap-2 min-w-max">
          {statusFlow.map(s => (
            <button key={s} onClick={() => setStatusFilter(statusFilter === s ? 'all' : s)}
              className={`flex flex-col items-center px-3 py-2 rounded-xl border transition-all text-xs font-medium ${statusFilter === s ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-card text-muted-foreground'}`}>
              <span className="text-lg font-bold text-foreground">{counts[s]}</span>
              <span className="capitalize">{s.replace(/_/g, ' ')}</span>
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-24 rounded-2xl bg-muted animate-pulse" />)}</div>
      ) : filtered.length === 0 ? (
        <Card className="p-10 rounded-2xl glass-card text-center">
          <Leaf className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">No batches in this stage</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((batch, i) => (
            <motion.div key={batch.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <Card className="p-4 rounded-2xl glass-card">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center text-lg flex-shrink-0">
                    {varietyEmoji[batch.variety] || '🍍'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-sm truncate">{batch.batch_code}</p>
                      <Badge className={`${statusColors[batch.status]} border-0 text-[10px] flex-shrink-0`}>
                        {batch.status?.replace(/_/g, ' ')}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{batch.variety?.replace('_', ' ')} · {farmMap[batch.farm_id]?.name}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Sprout className="w-3 h-3" />{batch.plant_count?.toLocaleString() || '—'} plants</span>
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{batch.planting_date ? format(new Date(batch.planting_date), 'MMM d, yy') : '—'}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-3">
                      <Button size="sm" variant="outline" className="rounded-xl h-7 text-xs flex-1"
                        onClick={() => advance(batch)}
                        disabled={batch.status === 'sold' || updateMutation.isPending}>
                        <TrendingUp className="w-3 h-3 mr-1" /> Advance Stage
                      </Button>
                      <Link to={`/batches/${batch.id}`} className="flex-1">
                        <Button size="sm" variant="ghost" className="rounded-xl h-7 text-xs w-full">
                          Details <ArrowRight className="w-3 h-3 ml-1" />
                        </Button>
                      </Link>
                    </div>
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