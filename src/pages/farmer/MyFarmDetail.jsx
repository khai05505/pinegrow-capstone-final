import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import BackButton from '@/components/shared/BackButton';
import FarmFormModal from '@/components/farmer/FarmFormModal';
import FarmTourViewer from '@/components/shared/FarmTourViewer';
import { MapPin, Pencil, Plus, Camera, Sprout, ChevronRight, QrCode } from 'lucide-react';
import { format } from 'date-fns';
import { useGeoLocation, calculateDistance } from '@/hooks/useGeoLocation';

const pageItems = (raw) => (Array.isArray(raw) ? raw : raw?.items ?? []);

export default function MyFarmDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { location } = useGeoLocation();
  const [editing, setEditing] = useState(false);
  const { data: farms = [], isLoading } = useQuery({
    queryKey: ['farm', id],
    queryFn: () => base44.entities.Farm.filter({ id }, { limit: 1 }),
    enabled: !!id,
    select: pageItems,
  });
  const farm = farms[0];

  const { data: harvests = [] } = useQuery({
    queryKey: ['harvests', user?.id],
    queryFn: () => base44.entities.Harvest.filter(
      { farmer_id: user?.id },
      { sort: '-harvest_date', limit: 200 }
    ),
    enabled: !!user?.id,
    select: pageItems,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!farm) {
    return (
      <div className="max-w-2xl mx-auto text-center py-16 space-y-3">
        <p className="font-semibold">Farm not found</p>
        <BackButton fallback="/" label="Back to dashboard" />
      </div>
    );
  }

  const batches = harvests.filter(
    (h) => h.status === 'Approved' && h.farm_name === farm.name
  );

  const distanceKm = location && farm.latitude && farm.longitude
    ? calculateDistance(location.latitude, location.longitude, farm.latitude, farm.longitude)
    : null;
  const banner = farm.banner_image_url || farm.cover_image;
  const area = farm.area_ha ?? farm.size_hectares;
  const tourStops = farm.virtual_tour_data?.length ? farm.virtual_tour_data : farm.gallery_images;

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <BackButton fallback="/" label="Back" />
        <Button
          variant="outline"
          size="sm"
          onClick={() => setEditing(true)}
          className="rounded-xl font-semibold"
        >
          <Pencil className="w-3.5 h-3.5 mr-1.5" /> Edit Farm
        </Button>
      </div>

      <Card className="rounded-2xl border-border/60 shadow-premium overflow-hidden bg-white">
        {banner ? (
          <img src={banner} alt={farm.name} className="w-full h-40 object-cover" />
        ) : (
          <div className="w-full h-32 gradient-pine flex items-center justify-center">
            <Sprout className="w-9 h-9 text-white/85" />
          </div>
        )}

        <div className="p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <h1 className="font-display font-bold text-xl">{farm.name}</h1>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 capitalize flex-shrink-0">
              {farm.status || 'active'}
            </span>
          </div>

          <p className="text-xs text-muted-foreground flex items-start gap-1.5">
            <MapPin className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
            <span>{farm.address || farm.location || 'Address not set'}</span>
          </p>

          <div className="flex items-center gap-1.5 flex-wrap">
            {area ? (
              <span className="text-[10px] font-semibold px-2 py-1 rounded-full bg-muted text-muted-foreground">
                {Number(area).toLocaleString('en-MY')} ha
              </span>
            ) : null}
            <span className="text-[10px] font-semibold px-2 py-1 rounded-full bg-emerald-50 text-emerald-700">
              {farm.farming_method || 'Organic'}
            </span>
            <span className="text-[10px] font-semibold px-2 py-1 rounded-full bg-emerald-100 text-emerald-700 capitalize">
              {farm.status || 'active'}
            </span>
            {distanceKm && (
              <span className="text-[10px] font-semibold px-2 py-1 rounded-full bg-blue-50 text-blue-700 inline-flex items-center gap-1">
                <MapPin className="w-2.5 h-2.5" /> {distanceKm} km away
              </span>
            )}
          </div>

          <div className="rounded-xl bg-muted/50 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground mb-0.5">Description</p>
            <p className="text-xs">{farm.description || 'Pineapple Farm'}</p>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <Camera className="w-4 h-4 text-primary" />
              <p className="text-sm font-semibold">Virtual Tour</p>
            </div>
            {tourStops?.length ? (
              <FarmTourViewer farm={{ ...farm, gallery_images: tourStops }} />
            ) : (
              <p className="text-xs text-muted-foreground">
                No tour stops yet — add image URLs when you edit this farm.
              </p>
            )}
          </div>
        </div>
      </Card>

      <Card className="rounded-2xl border-border/60 shadow-premium p-4 bg-white">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="font-display font-bold text-base">Batches ({batches.length})</h2>
            <p className="text-[10px] text-muted-foreground">Approved Grade A batches from this farm</p>
          </div>
          <Link to={`/farmer/harvest?subtab=entry&farm=${encodeURIComponent(farm.name)}`}>
            <Button size="sm" className="rounded-xl gradient-green text-white border-0 font-semibold">
              <Plus className="w-4 h-4 mr-1" /> Add Batch
            </Button>
          </Link>
        </div>

        {batches.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-6">
            No approved batches for this farm yet.
          </p>
        ) : (
          <div className="space-y-2">
            {batches.map((b) => (
              <Link key={b.id} to={`/farmer/batches/${b.id}`}>
                <div className="rounded-xl border border-border/60 p-3 flex items-center gap-3 hover:border-primary/30 transition-colors">
                  <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center flex-shrink-0">
                    <QrCode className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-xs font-bold break-all">{b.batch_code}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      {b.variety} · Plot {b.plot_number} ·{' '}
                      {b.harvest_date ? format(new Date(`${b.harvest_date}T00:00:00`), 'dd MMM yyyy') : '—'}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>

      <FarmFormModal
        open={editing}
        onOpenChange={setEditing}
        farm={farm}
        onDeleted={() => navigate('/farmer/farms')}
      />
    </div>
  );
}