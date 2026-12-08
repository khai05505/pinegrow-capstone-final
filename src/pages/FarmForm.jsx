import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useNavigate, useParams } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Save, Upload, MapPin, Navigation } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { getReverseGeocode } from '@/hooks/useGeoLocation';

export default function FarmForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '', location: 'Kubang Pasu, Kedah, Malaysia', latitude: '6.2105', longitude: '100.5325',
    size_hectares: '', description: '', certification: 'conventional',
    cover_image: '', status: 'active',
  });

  const [locating, setLocating] = useState(false);

  useEffect(() => {
    if (!isEdit && navigator.geolocation) {
      setLocating(true);
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude, longitude } = pos.coords;
          let location = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
          try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
            const data = await res.json();
            if (data.display_name) {
              const parts = data.display_name.split(', ');
              location = parts.slice(-4).join(', ');
            }
          } catch {}
          setForm(prev => ({ ...prev, latitude: String(latitude.toFixed(6)), longitude: String(longitude.toFixed(6)), location }));
          setLocating(false);
        },
        () => setLocating(false)
      );
    }
  }, [isEdit]);

  const { data: farm } = useQuery({
    queryKey: ['farm', id],
    queryFn: () => base44.entities.Farm.filter({ id }),
    enabled: isEdit,
  });

  useEffect(() => {
    if (farm?.[0]) {
      const f = farm[0];
      setForm({
        name: f.name || '',
        location: f.location || '',
        latitude: f.latitude || '',
        longitude: f.longitude || '',
        size_hectares: f.size_hectares || '',
        description: f.description || '',
        certification: f.certification || 'conventional',
        cover_image: f.cover_image || '',
        status: f.status || 'active',
      });
    }
  }, [farm]);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setForm(prev => ({ ...prev, cover_image: file_url }));
  };

  const handleSave = async () => {
    setSaving(true);
    const data = {
      ...form,
      latitude: form.latitude ? parseFloat(form.latitude) : undefined,
      longitude: form.longitude ? parseFloat(form.longitude) : undefined,
      size_hectares: form.size_hectares ? parseFloat(form.size_hectares) : undefined,
    };
    if (isEdit) {
      await base44.entities.Farm.update(id, data);
    } else {
      await base44.entities.Farm.create(data);
    }
    navigate('/farms');
  };

  const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="rounded-xl" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-xl font-display font-bold">{isEdit ? 'Edit Farm' : 'New Farm'}</h1>
      </div>

      <Card className="p-5 rounded-2xl glass-card space-y-4">
        <div>
          <Label>Farm Name *</Label>
          <Input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Green Valley Farm" className="mt-1.5 rounded-xl h-11" />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <Label className="flex items-center gap-1.5">Location *
              {locating && <span className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3 animate-pulse text-primary" />Detecting...</span>}
            </Label>
            <button
              type="button"
              onClick={async () => {
                if (navigator.geolocation) {
                  setLocating(true);
                  navigator.geolocation.getCurrentPosition(
                    async (pos) => {
                      const { latitude, longitude } = pos.coords;
                      const location = await getReverseGeocode(latitude, longitude);
                      setForm(prev => ({ 
                        ...prev, 
                        latitude: latitude.toFixed(6), 
                        longitude: longitude.toFixed(6), 
                        location 
                      }));
                      setLocating(false);
                    },
                    () => setLocating(false)
                  );
                }
              }}
              disabled={locating}
              className="text-xs font-medium text-primary hover:opacity-80 transition-opacity flex items-center gap-1"
            >
              <Navigation className="w-3 h-3" /> Use Current
            </button>
          </div>
          <Input value={form.location} onChange={e => set('location', e.target.value)} placeholder="Detecting your location..." className="rounded-xl h-11" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Latitude</Label>
            <Input type="number" step="any" value={form.latitude} onChange={e => set('latitude', e.target.value)} placeholder="6.2105" className="mt-1.5 rounded-xl h-11" />
          </div>
          <div>
            <Label>Longitude</Label>
            <Input type="number" step="any" value={form.longitude} onChange={e => set('longitude', e.target.value)} placeholder="100.5325" className="mt-1.5 rounded-xl h-11" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Size (hectares)</Label>
            <Input type="number" value={form.size_hectares} onChange={e => set('size_hectares', e.target.value)} placeholder="10" className="mt-1.5 rounded-xl h-11" />
          </div>
          <div>
            <Label>Certification</Label>
            <Select value={form.certification} onValueChange={v => set('certification', v)}>
              <SelectTrigger className="mt-1.5 rounded-xl h-11"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="organic">Organic</SelectItem>
                <SelectItem value="gap_certified">GAP Certified</SelectItem>
                <SelectItem value="fair_trade">Fair Trade</SelectItem>
                <SelectItem value="conventional">Conventional</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div>
          <Label>Description</Label>
          <Textarea value={form.description} onChange={e => set('description', e.target.value)} placeholder="Tell buyers about your farm..." className="mt-1.5 rounded-xl min-h-[80px]" />
        </div>
        <div>
          <Label>Cover Photo</Label>
          <div className="mt-1.5">
            {form.cover_image && (
              <img src={form.cover_image} alt="Cover" className="w-full h-36 object-cover rounded-xl mb-2" />
            )}
            <label className="flex items-center justify-center gap-2 p-3 border-2 border-dashed rounded-xl cursor-pointer hover:bg-muted transition-colors">
              <Upload className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Upload image</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            </label>
          </div>
        </div>

        <Button onClick={handleSave} disabled={saving || !form.name || !form.location} className="w-full h-11 rounded-xl gradient-green text-white border-0 font-semibold">
          <Save className="w-4 h-4 mr-2" />
          {saving ? 'Saving...' : isEdit ? 'Update Farm' : 'Create Farm'}
        </Button>
      </Card>
    </div>
  );
}