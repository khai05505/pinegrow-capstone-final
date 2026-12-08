import React, { useEffect, useRef, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Save, ImagePlus, Trash2 } from 'lucide-react';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';

const METHODS = ['Organic', 'Conventional', 'GAP Certified'];

const emptyForm = {
  name: '',
  address: '',
  area_ha: '',
  farming_method: 'Organic',
  description: '',
  banner_image_url: '',
  tour: '',
};

const tourUrls = (farm) => {
  const list = farm?.virtual_tour_data?.length ? farm.virtual_tour_data : farm?.gallery_images || [];
  return list.map((stop) => (typeof stop === 'string' ? stop : stop?.url)).filter(Boolean).join('\n');
};

export default function FarmFormModal({ open, onOpenChange, farm, onDeleted }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (!open) return;
    setForm(
      farm
        ? {
            name: farm.name || '',
            address: farm.address || farm.location || '',
            area_ha: farm.area_ha ?? farm.size_hectares ?? '',
            farming_method: farm.farming_method || 'Organic',
            description: farm.description || '',
            banner_image_url: farm.banner_image_url || farm.cover_image || '',
            tour: tourUrls(farm),
          }
        : emptyForm
    );
  }, [open, farm]);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  // Banner photos come straight from the phone gallery or file manager.
  const handleBannerPick = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Choose an image file');
      return;
    }
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      set('banner_image_url', file_url);
      toast.success('Farm photo uploaded');
    } catch (error) {
      toast.error('Could not upload this photo');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!farm?.id) return;
    setDeleting(true);
    try {
      await base44.entities.Farm.delete(farm.id);
      queryClient.invalidateQueries({ queryKey: ['my-farms'] });
      queryClient.invalidateQueries({ queryKey: ['partner-farms'] });
      queryClient.invalidateQueries({ queryKey: ['farm', farm.id] });
      toast.success('Farm deleted');
      onOpenChange(false);
      onDeleted?.();
    } catch (error) {
      toast.error('Could not delete this farm');
    } finally {
      setDeleting(false);
    }
  };

  const handleSave = async () => {
    if (!form.name.trim()) { toast.error('Enter the farm name'); return; }
    if (!form.address.trim()) { toast.error('Enter the farm address'); return; }

    const area = parseFloat(form.area_ha);
    const stops = form.tour.split('\n').map((s) => s.trim()).filter(Boolean);
    const banner = form.banner_image_url.trim();

    const payload = {
      name: form.name.trim(),
      address: form.address.trim(),
      location: form.address.trim(),
      area_ha: isNaN(area) ? 0 : area,
      size_hectares: isNaN(area) ? 0 : area,
      farming_method: form.farming_method,
      description: form.description.trim(),
      banner_image_url: banner,
      cover_image: banner,
      virtual_tour_data: stops.map((url) => ({ url, caption: '', type: 'general' })),
      gallery_images: stops,
      status: 'active',
      farmer_id: user?.id,
    };

    setSaving(true);
    try {
      if (farm?.id) {
        await base44.entities.Farm.update(farm.id, payload);
      } else {
        await base44.entities.Farm.create(payload);
      }
      queryClient.invalidateQueries({ queryKey: ['my-farms'] });
      queryClient.invalidateQueries({ queryKey: ['farm', farm?.id] });
      queryClient.invalidateQueries({ queryKey: ['partner-farms'] });
      toast.success(farm?.id ? 'Farm updated' : 'Farm added');
      onOpenChange(false);
    } catch (error) {
      toast.error('Could not save this farm');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[90vw] max-w-[360px] sm:max-w-lg max-h-[75vh] sm:max-h-[90vh] overflow-y-auto rounded-2xl p-4 sm:p-6 gap-3">
        <DialogHeader>
          <DialogTitle className="font-display">{farm?.id ? 'Edit Farm' : 'Add Farm'}</DialogTitle>
          <DialogDescription>
            Farm details stay in sync with your harvest records and the buyer portal.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2.5">
          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Farm Name *</Label>
            <Input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Barkath Pineapple" className="rounded-xl h-9 py-1.5 text-xs sm:h-11 sm:text-sm" />
          </div>

          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Address *</Label>
            <Textarea value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="Kampung Telaga Dalam, Jalan, Kampung Tradisi Sintok, 06010 Changlun, Kedah" className="rounded-xl min-h-[60px] py-1.5 text-xs sm:min-h-[70px] sm:text-sm" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Area (ha)</Label>
              <Input type="number" step="0.01" value={form.area_ha} onChange={(e) => set('area_ha', e.target.value)} placeholder="e.g. 45" className="rounded-xl h-9 py-1.5 text-xs sm:h-11 sm:text-sm" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Farming Method</Label>
              <Select value={form.farming_method} onValueChange={(v) => set('farming_method', v)}>
                <SelectTrigger className="rounded-xl h-9 py-1.5 text-xs sm:h-11 sm:text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {METHODS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Description</Label>
            <Input value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="e.g. Pineapple Farm" className="rounded-xl h-9 py-1.5 text-xs sm:h-11 sm:text-sm" />
          </div>

          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Farm Banner Image</Label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleBannerPick}
            />
            {form.banner_image_url ? (
              <div className="space-y-2">
                <img
                  src={form.banner_image_url}
                  alt="Farm banner preview"
                  className="w-full h-32 object-cover rounded-xl border border-border/60"
                />
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 rounded-xl h-9 text-xs font-semibold"
                  >
                    {uploading ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <ImagePlus className="w-3.5 h-3.5 mr-1.5" />}
                    Replace photo
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={uploading}
                    onClick={() => set('banner_image_url', '')}
                    className="rounded-xl h-9 text-xs font-semibold text-destructive hover:text-destructive"
                  >
                    Remove
                  </Button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="w-full h-24 rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center gap-1 text-xs font-semibold text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors"
              >
                {uploading ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Uploading…</>
                ) : (
                  <><ImagePlus className="w-4 h-4" /> Choose photo from gallery</>
                )}
              </button>
            )}
          </div>

          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Virtual Tour Link (Kuula / 360° URL — one per line)</Label>
            <Textarea value={form.tour} onChange={(e) => set('tour', e.target.value)} placeholder={'https://…/gate.jpg\nhttps://…/plot.jpg'} className="rounded-xl min-h-[70px] sm:min-h-[80px] py-1.5 font-mono text-[11px] sm:text-xs" />
          </div>

          <Button
            onClick={handleSave}
            disabled={saving || uploading}
            className="w-full h-10 sm:h-11 rounded-xl gradient-green text-white border-0 font-semibold text-xs sm:text-sm"
          >
            {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving…</> : <><Save className="w-4 h-4 mr-2" /> Save Farm</>}
          </Button>

          {farm?.id && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  disabled={deleting}
                  className="w-full h-10 sm:h-11 rounded-xl border-destructive/40 text-destructive hover:text-destructive hover:bg-red-50 font-semibold text-xs sm:text-sm"
                >
                  <Trash2 className="w-4 h-4 mr-2" /> Delete Farm
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="w-[90vw] max-w-sm rounded-2xl">
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete this farm?</AlertDialogTitle>
                  <AlertDialogDescription>
                    {farm?.name} and its photos will be removed from your dashboard and the buyer portal.
                    Harvest records are kept.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={(e) => { e.preventDefault(); handleDelete(); }}
                    className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Delete Farm
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}