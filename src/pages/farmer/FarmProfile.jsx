import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { motion } from 'framer-motion';
import { MapPin, Ruler, Award, Pencil, Save, X, Upload, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

const certLabels = { organic: 'Organic', gap_certified: 'GAP Certified', fair_trade: 'Fair Trade', conventional: 'Conventional' };
const certColors = { organic: 'bg-green-100 text-green-700', gap_certified: 'bg-blue-100 text-blue-700', fair_trade: 'bg-purple-100 text-purple-700', conventional: 'bg-gray-100 text-gray-600' };

export default function FarmProfile() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({});

  const { data: farms = [], isLoading } = useQuery({
    queryKey: ['my-farms'],
    queryFn: () => base44.entities.Farm.filter({ created_by_id: user.id }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Farm.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['my-farms'] }); setEditId(null); toast.success('Farm updated!'); },
  });

  const startEdit = (farm) => { setEditId(farm.id); setForm({ ...farm }); };
  const cancelEdit = () => setEditId(null);
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    set('cover_image', file_url);
  };

  if (isLoading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-display font-bold">Farm Profiles</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Manage your farm details</p>
        </div>
        <Link to="/farms/new">
          <Button size="sm" className="rounded-xl gradient-green text-white border-0">
            <Plus className="w-4 h-4 mr-1" /> New Farm
          </Button>
        </Link>
      </div>

      {farms.length === 0 ? (
        <Card className="p-10 rounded-2xl glass-card text-center">
          <MapPin className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground mb-3">No farms yet</p>
          <Link to="/farms/new"><Button size="sm" className="gradient-green text-white border-0 rounded-xl">Add Your First Farm</Button></Link>
        </Card>
      ) : (
        farms.map((farm, i) => (
          <motion.div key={farm.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="rounded-2xl glass-card overflow-hidden">
              {editId === farm.id ? (
                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-sm">Editing: {farm.name}</span>
                    <Button size="icon" variant="ghost" className="rounded-xl" onClick={cancelEdit}><X className="w-4 h-4" /></Button>
                  </div>
                  <div><Label className="text-xs">Farm Name</Label><Input value={form.name || ''} onChange={e => set('name', e.target.value)} className="mt-1 rounded-xl h-10 text-sm" /></div>
                  <div><Label className="text-xs">Location</Label><Input value={form.location || ''} onChange={e => set('location', e.target.value)} className="mt-1 rounded-xl h-10 text-sm" /></div>
                  <div className="grid grid-cols-2 gap-2">
                    <div><Label className="text-xs">Size (ha)</Label><Input type="number" value={form.size_hectares || ''} onChange={e => set('size_hectares', e.target.value)} className="mt-1 rounded-xl h-10 text-sm" /></div>
                    <div>
                      <Label className="text-xs">Certification</Label>
                      <Select value={form.certification || 'conventional'} onValueChange={v => set('certification', v)}>
                        <SelectTrigger className="mt-1 rounded-xl h-10 text-sm"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {Object.entries(certLabels).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div><Label className="text-xs">Description</Label><Textarea value={form.description || ''} onChange={e => set('description', e.target.value)} className="mt-1 rounded-xl text-sm min-h-[70px]" /></div>
                  <div>
                    <Label className="text-xs">Cover Photo</Label>
                    {form.cover_image && <img src={form.cover_image} alt="" className="w-full h-28 object-cover rounded-xl mt-1 mb-2" />}
                    <label className="flex items-center gap-2 p-2.5 border-2 border-dashed rounded-xl cursor-pointer hover:bg-muted text-xs text-muted-foreground">
                      <Upload className="w-3.5 h-3.5" /> Upload new photo
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                    </label>
                  </div>
                  <Button onClick={() => updateMutation.mutate({ id: farm.id, data: { ...form, size_hectares: parseFloat(form.size_hectares) || undefined } })} disabled={updateMutation.isPending} className="w-full h-10 rounded-xl gradient-green text-white border-0 text-sm font-semibold">
                    <Save className="w-4 h-4 mr-2" /> {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              ) : (
                <>
                  {farm.cover_image && <img src={farm.cover_image} alt={farm.name} className="w-full h-36 object-cover" />}
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h2 className="font-display font-bold text-base">{farm.name}</h2>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                          <MapPin className="w-3 h-3" /> {farm.location}
                        </div>
                      </div>
                      <Button size="icon" variant="ghost" className="rounded-xl h-8 w-8" onClick={() => startEdit(farm)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {farm.size_hectares && (
                        <div className="flex items-center gap-1 text-xs bg-muted px-2 py-1 rounded-lg">
                          <Ruler className="w-3 h-3" /> {farm.size_hectares} ha
                        </div>
                      )}
                      {farm.certification && (
                        <Badge className={`${certColors[farm.certification]} border-0 text-[10px]`}>
                          <Award className="w-3 h-3 mr-1" /> {certLabels[farm.certification]}
                        </Badge>
                      )}
                      <Badge className={`${farm.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'} border-0 text-[10px]`}>
                        {farm.status}
                      </Badge>
                    </div>
                    {farm.description && <p className="text-xs text-muted-foreground leading-relaxed">{farm.description}</p>}
                  </div>
                </>
              )}
            </Card>
          </motion.div>
        ))
      )}
    </div>
  );
}