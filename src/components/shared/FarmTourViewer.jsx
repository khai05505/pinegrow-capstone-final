import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Camera, MapPin, ChevronLeft, ChevronRight, X, Maximize2, Globe, Mountain, Navigation } from 'lucide-react';

const TYPE_META = {
  panorama:  { label: 'Panorama',  icon: Mountain,  color: 'bg-blue-100 text-blue-700' },
  '360':     { label: '360°',      icon: Globe,      color: 'bg-purple-100 text-purple-700' },
  drone:     { label: 'Drone',     icon: Navigation, color: 'bg-amber-100 text-amber-700' },
  general:   { label: 'Photo',     icon: Camera,     color: 'bg-green-100 text-green-700' },
};

// Parse photo objects – support both plain URL strings (legacy) and { url, type, caption } objects
function normalizePhotos(gallery) {
  if (!gallery?.length) return [];
  return gallery.map(item =>
    typeof item === 'string'
      ? { url: item, type: 'general', caption: '' }
      : item
  );
}

function TypeBadge({ type }) {
  const meta = TYPE_META[type] || TYPE_META.general;
  const Icon = meta.icon;
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${meta.color}`}>
      <Icon className="w-2.5 h-2.5" />
      {meta.label}
    </span>
  );
}

export default function FarmTourViewer({ farm }) {
  const [activeType, setActiveType] = useState('all');
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const photos = normalizePhotos(farm?.gallery_images);
  if (!photos.length) return null;

  // Available type tabs
  const types = ['all', ...['360', 'drone', 'panorama', 'general'].filter(t =>
    photos.some(p => p.type === t)
  )];

  const filtered = activeType === 'all' ? photos : photos.filter(p => p.type === activeType);

  const openLightbox = (idx) => setLightboxIdx(idx);
  const closeLightbox = () => setLightboxIdx(null);
  const prev = (e) => { e.stopPropagation(); setLightboxIdx(i => (i - 1 + filtered.length) % filtered.length); };
  const next = (e) => { e.stopPropagation(); setLightboxIdx(i => (i + 1) % filtered.length); };

  const currentPhoto = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  return (
    <>
      <Card className="rounded-2xl glass-card overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-border/50">
          <div className="flex items-center justify-between">
            <p className="font-semibold text-sm flex items-center gap-2">
              <Camera className="w-4 h-4 text-primary" /> Virtual Farm Tour
            </p>
            <span className="text-[11px] text-muted-foreground">{photos.length} photos</span>
          </div>

          {/* Type filter tabs */}
          {types.length > 1 && (
            <div className="flex gap-1.5 mt-3 flex-wrap">
              {types.map(t => (
                <button
                  key={t}
                  onClick={() => setActiveType(t)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                    activeType === t
                      ? 'bg-primary text-white'
                      : 'bg-muted text-muted-foreground hover:bg-accent'
                  }`}
                >
                  {t === 'all' ? `All (${photos.length})` : `${TYPE_META[t]?.label} (${photos.filter(p => p.type === t).length})`}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Featured hero photo */}
        {filtered.length > 0 && (
          <div
            className="relative cursor-pointer group"
            onClick={() => openLightbox(0)}
          >
            <img
              src={filtered[0].url}
              alt="Featured"
              className="w-full h-52 object-cover"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
              <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-white/20 backdrop-blur-sm rounded-full p-3">
                <Maximize2 className="w-5 h-5 text-white" />
              </div>
            </div>
            <div className="absolute top-2 left-2">
              <TypeBadge type={filtered[0].type} />
            </div>
            {filtered[0].caption && (
              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/70 to-transparent p-3">
                <p className="text-white text-xs">{filtered[0].caption}</p>
              </div>
            )}
          </div>
        )}

        {/* Thumbnail strip */}
        {filtered.length > 1 && (
          <div className="flex gap-2 p-3 overflow-x-auto">
            {filtered.slice(1).map((photo, i) => (
              <div
                key={i}
                className="relative flex-shrink-0 cursor-pointer rounded-xl overflow-hidden group"
                onClick={() => openLightbox(i + 1)}
              >
                <img src={photo.url} alt={`Tour ${i + 2}`} className="w-24 h-16 object-cover" />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                <div className="absolute top-1 left-1">
                  <TypeBadge type={photo.type} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Map link if location available */}
        {farm?.latitude && farm?.longitude && (
          <div className="border-t border-border/50">
            <a
              href={`https://www.openstreetmap.org/?mlat=${farm.latitude}&mlon=${farm.longitude}#map=15/${farm.latitude}/${farm.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 p-3 text-xs text-primary hover:bg-accent/30 transition-colors"
            >
              <MapPin className="w-3.5 h-3.5" />
              View farm on map · {farm.location}
            </a>
          </div>
        )}
      </Card>

      {/* Map embed */}
      {farm?.latitude && farm?.longitude && (
        <Card className="rounded-2xl glass-card overflow-hidden">
          <div className="p-3 border-b border-border/50 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-primary" />
            <p className="text-sm font-semibold">Farm Location</p>
          </div>
          <div className="h-44">
            <iframe
              title="Farm location"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${farm.longitude - 0.02}%2C${farm.latitude - 0.02}%2C${farm.longitude + 0.02}%2C${farm.latitude + 0.02}&layer=mapnik&marker=${farm.latitude}%2C${farm.longitude}`}
            />
          </div>
        </Card>
      )}

      {/* Lightbox */}
      <AnimatePresence>
        {currentPhoto && (
          <motion.div
            className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeLightbox}
          >
            {/* Top bar */}
            <div className="absolute top-0 inset-x-0 flex items-center justify-between p-4" onClick={e => e.stopPropagation()}>
              <div className="flex items-center gap-2">
                <TypeBadge type={currentPhoto.type} />
                {currentPhoto.caption && <span className="text-white/80 text-xs">{currentPhoto.caption}</span>}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-white/60 text-xs">{lightboxIdx + 1} / {filtered.length}</span>
                <button onClick={closeLightbox} className="text-white/80 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Image */}
            <img
              src={currentPhoto.url}
              alt=""
              className="max-w-full max-h-[75vh] object-contain rounded-xl mx-4"
              onClick={e => e.stopPropagation()}
            />

            {/* Nav arrows */}
            {filtered.length > 1 && (
              <>
                <button
                  className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white rounded-full p-2.5 transition-colors"
                  onClick={prev}
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white rounded-full p-2.5 transition-colors"
                  onClick={next}
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            {/* Thumbnail strip */}
            <div className="absolute bottom-0 inset-x-0 flex gap-2 p-3 overflow-x-auto justify-center" onClick={e => e.stopPropagation()}>
              {filtered.map((p, i) => (
                <img
                  key={i}
                  src={p.url}
                  alt=""
                  onClick={() => setLightboxIdx(i)}
                  className={`w-14 h-10 object-cover rounded-lg flex-shrink-0 cursor-pointer transition-all ${i === lightboxIdx ? 'ring-2 ring-white opacity-100' : 'opacity-50 hover:opacity-80'}`}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}