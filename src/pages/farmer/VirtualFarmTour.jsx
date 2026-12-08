import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Upload, X, Image, ChevronLeft, ChevronRight, Trash2, Globe, Mountain, Navigation, Tag, MapPin, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';

const PHOTO_TYPES = [
  { value: 'general',  label: 'General Photo', icon: Camera },
  { value: '360',      label: '360° Photo',     icon: Globe },
  { value: 'panorama', label: 'Panorama',        icon: Mountain },
  { value: 'drone',    label: 'Drone Image',     icon: Navigation },
];

const TYPE_COLOR = {
  general:  'bg-green-100 text-green-700',
  '360':    'bg-purple-100 text-purple-700',
  panorama: 'bg-blue-100 text-blue-700',
  drone:    'bg-amber-100 text-amber-700',
};

function normalizePhotos(gallery) {
  if (!gallery?.length) return [];
  return gallery.map(item =>
    typeof item === 'string'
      ? { url: item, type: 'general', caption: '' }
      : item
  );
}

export default function VirtualFarmTour() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [selectedFarm, setSelectedFarm] = useState(null);
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadType, setUploadType] = useState('general');
  const [uploadCaption, setUploadCaption] = useState('');
  const [filterType, setFilterType] = useState('all');

  const { data: farms = [], isLoading } = useQuery({
    queryKey: ['my-farms'],
    queryFn: () => base44.entities.Farm.filter({ created_by_id: user.id }),
  });

  const updateFarm = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Farm.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['my-farms'] }); },
  });

  const activeFarm = selectedFarm ? farms.find(f => f.id === selectedFarm) : farms[0];
  const gallery = normalizePhotos(activeFarm?.gallery_images);
  const filtered = filterType === 'all' ? gallery : gallery.filter(p => p.type === filterType);
  const typeCounts = PHOTO_TYPES.reduce((acc, t) => { acc[t.value] = gallery.filter(p => p.type === t.value).length; return acc; }, {});

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length || !activeFarm) return;
    setUploading(true);
    const newItems = [];
    for (const file of files) {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      newItems.push({ url: file_url, type: uploadType, caption: uploadCaption });
    }
    const newGallery = [...gallery, ...newItems];
    await updateFarm.mutateAsync({ id: activeFarm.id, data: { gallery_images: newGallery } });
    setUploading(false);
    setUploadCaption('');
    toast.success(`${newItems.length} photo${newItems.length > 1 ? 's' : ''} uploaded!`);
    e.target.value = '';
  };

  const handleDelete = (idx) => {
    const realIdx = gallery.indexOf(filtered[idx]);
    const newGallery = gallery.filter((_, i) => i !== realIdx);
    updateFarm.mutate({ id: activeFarm.id, data: { gallery_images: newGallery } });
    if (lightboxIdx !== null) setLightboxIdx(null);
    toast.success('Photo removed');
  };

  const prev = () => setLightboxIdx(i => (i - 1 + filtered.length) % filtered.length);
  const next = () => setLightboxIdx(i => (i + 1) % filtered.length);
  const currentPhoto = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-display font-bold">Virtual Farm Tour</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Upload photos for buyer farm tours</p>
      </div>

      {/* Farm selector */}
      {farms.length > 1 && (
        <div>
          <Label className="text-xs">Select Farm</Label>
          <Select value={selectedFarm || farms[0]?.id} onValueChange={setSelectedFarm}>
            <SelectTrigger className="mt-1 rounded-xl h-10 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>{farms.map(f => <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      )}

      {!activeFarm && !isLoading && (
        <Card className="p-10 rounded-2xl glass-card text-center">
          <Camera className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Add a farm first to manage its gallery</p>
        </Card>
      )}

      {activeFarm && (
        <>
          {/* Farm header */}
          <Card className="p-4 rounded-2xl glass-card">
            {activeFarm.cover_image && (
              <img src={activeFarm.cover_image} alt={activeFarm.name} className="w-full h-32 object-cover rounded-xl mb-3" />
            )}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display font-bold">{activeFarm.name}</h2>
                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3" />{activeFarm.location}
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-display font-bold text-primary">{gallery.length}</p>
                <p className="text-xs text-muted-foreground">Photos</p>
              </div>
            </div>

            {/* Type summary badges */}
            {gallery.length > 0 && (
              <div className="flex gap-1.5 mt-3 flex-wrap">
                {PHOTO_TYPES.filter(t => typeCounts[t.value] > 0).map(t => {
                  const Icon = t.icon;
                  return (
                    <span key={t.value} className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${TYPE_COLOR[t.value]}`}>
                      <Icon className="w-2.5 h-2.5" /> {t.label} ({typeCounts[t.value]})
                    </span>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Upload zone */}
          <Card className="p-4 rounded-2xl glass-card space-y-3">
            <p className="font-semibold text-sm flex items-center gap-2"><Upload className="w-4 h-4 text-primary" /> Upload Photos</p>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">Photo Type</Label>
                <Select value={uploadType} onValueChange={setUploadType}>
                  <SelectTrigger className="mt-1 rounded-xl h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PHOTO_TYPES.map(t => (
                      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Caption (optional)</Label>
                <Input
                  value={uploadCaption}
                  onChange={e => setUploadCaption(e.target.value)}
                  placeholder="e.g. North field"
                  className="mt-1 rounded-xl h-9 text-sm"
                />
              </div>
            </div>

            <label className={`flex flex-col items-center justify-center gap-2 p-5 border-2 border-dashed rounded-xl cursor-pointer transition-colors ${uploading ? 'bg-muted opacity-70' : 'hover:bg-accent/30 border-primary/40'}`}>
              {uploading ? (
                <><Loader2 className="w-5 h-5 text-primary animate-spin" /><p className="text-sm text-muted-foreground">Uploading...</p></>
              ) : (
                <>
                  <Upload className="w-5 h-5 text-primary" />
                  <p className="text-sm font-medium text-primary">Select Photos</p>
                  <p className="text-[11px] text-muted-foreground">360°, Panorama, Drone or regular photos</p>
                </>
              )}
              <input type="file" accept="image/*" multiple className="hidden" onChange={handleUpload} disabled={uploading} />
            </label>
          </Card>

          {/* Gallery */}
          {gallery.length > 0 && (
            <div>
              {/* Filter tabs */}
              <div className="flex gap-1.5 mb-3 overflow-x-auto pb-1">
                {['all', ...PHOTO_TYPES.filter(t => typeCounts[t.value] > 0).map(t => t.value)].map(t => (
                  <button
                    key={t}
                    onClick={() => setFilterType(t)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors flex-shrink-0 ${
                      filterType === t ? 'bg-primary text-white' : 'bg-muted text-muted-foreground hover:bg-accent'
                    }`}
                  >
                    {t === 'all' ? `All (${gallery.length})` : `${PHOTO_TYPES.find(p => p.value === t)?.label} (${typeCounts[t]})`}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {filtered.map((photo, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="relative group aspect-square"
                  >
                    <img
                      src={photo.url}
                      alt={`Tour ${i + 1}`}
                      className="w-full h-full object-cover rounded-xl cursor-pointer"
                      onClick={() => setLightboxIdx(i)}
                    />
                    <div className="absolute top-1 left-1">
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${TYPE_COLOR[photo.type] || 'bg-black/50 text-white'}`}>
                        {PHOTO_TYPES.find(t => t.value === photo.type)?.label || photo.type}
                      </span>
                    </div>
                    <button
                      onClick={() => handleDelete(i)}
                      className="absolute top-1 right-1 w-6 h-6 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3 h-3 text-white" />
                    </button>
                    {photo.caption && (
                      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/70 to-transparent rounded-b-xl p-1.5">
                        <p className="text-[9px] text-white truncate">{photo.caption}</p>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {gallery.length === 0 && (
            <Card className="p-8 rounded-2xl glass-card text-center">
              <Image className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
              <p className="text-sm text-muted-foreground">No tour photos yet. Upload some to attract buyers!</p>
            </Card>
          )}
        </>
      )}

      {/* Lightbox */}
      <AnimatePresence>
        {currentPhoto && (
          <motion.div
            className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
          >
            <div className="absolute top-0 inset-x-0 flex items-center justify-between p-4" onClick={e => e.stopPropagation()}>
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${TYPE_COLOR[currentPhoto.type]}`}>
                  {PHOTO_TYPES.find(t => t.value === currentPhoto.type)?.label}
                </span>
                {currentPhoto.caption && <span className="text-white/70 text-xs">{currentPhoto.caption}</span>}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-white/60 text-xs">{lightboxIdx + 1} / {filtered.length}</span>
                <button onClick={() => setLightboxIdx(null)} className="text-white/80 hover:text-white"><X className="w-5 h-5" /></button>
              </div>
            </div>

            <img
              src={currentPhoto.url}
              alt=""
              className="max-w-full max-h-[75vh] object-contain rounded-xl mx-4"
              onClick={e => e.stopPropagation()}
            />

            {filtered.length > 1 && (
              <>
                <button className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white rounded-full p-2.5" onClick={e => { e.stopPropagation(); prev(); }}>
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white rounded-full p-2.5" onClick={e => { e.stopPropagation(); next(); }}>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            <div className="absolute bottom-0 inset-x-0 flex gap-2 p-3 overflow-x-auto justify-center" onClick={e => e.stopPropagation()}>
              {filtered.map((p, i) => (
                <img key={i} src={p.url} alt="" onClick={() => setLightboxIdx(i)}
                  className={`w-14 h-10 object-cover rounded-lg flex-shrink-0 cursor-pointer transition-all ${i === lightboxIdx ? 'ring-2 ring-white opacity-100' : 'opacity-50 hover:opacity-80'}`} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}