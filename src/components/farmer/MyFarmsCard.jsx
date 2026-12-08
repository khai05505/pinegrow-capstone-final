import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, MapPin, ArrowRight, Camera, Sprout } from 'lucide-react';
import FarmFormModal from '@/components/farmer/FarmFormModal';

const pageItems = (raw) => (Array.isArray(raw) ? raw : raw?.items ?? []);

export default function MyFarmsCard({ limit = 2 }) {
  const { user } = useAuth();
  const [adding, setAdding] = useState(false);

  const { data: raw = [], isLoading } = useQuery({
    queryKey: ['my-farms'],
    queryFn: () => base44.entities.Farm.filter(
      { created_by_id: user.id },
      { sort: '-created_date', limit: 20 }
    ),
    enabled: !!user?.id,
    select: pageItems,
  });

  const farms = pageItems(raw);
  // Homepage shows a compact preview; the full directory renders every farm.
  const visibleFarms = limit ? farms.slice(0, limit) : farms;

  return (
    <Card className="rounded-2xl border-border/60 shadow-premium p-4 bg-white">
      <div className="flex items-start justify-between gap-3 mb-2">
        <div>
          <h2 className="font-display font-bold text-base">My Farms</h2>
          <p className="text-[10px] text-muted-foreground">
            {farms.length} registered farm{farms.length === 1 ? '' : 's'} · tap a card to manage
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => setAdding(true)}
          className="rounded-xl gradient-green text-white border-0 font-semibold flex-shrink-0"
        >
          <Plus className="w-4 h-4 mr-1" /> Add Farm
        </Button>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-4">
          {[1, 2].map((i) => <div key={i} className="h-24 rounded-xl bg-muted animate-pulse" />)}
        </div>
      ) : farms.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-5 text-center">
          <p className="text-xs text-muted-foreground">
            No farms yet. Add your first farm to unlock farm-level batches and virtual tours.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4 sm:grid sm:grid-cols-2 sm:gap-4">
          {visibleFarms.map((farm) => {
            const banner = farm.banner_image_url || farm.cover_image;
            const area = farm.area_ha ?? farm.size_hectares;
            const hasTour = (farm.virtual_tour_data?.length || farm.gallery_images?.length) > 0;

            return (
              <Link key={farm.id} to={`/farmer/farms/${farm.id}`}>
                <div className="rounded-xl border border-border/60 overflow-hidden hover:border-primary/30 transition-colors bg-white">
                  <div className="flex">
                    {banner ? (
                      <img src={banner} alt={farm.name} className="w-24 h-24 object-cover flex-shrink-0" />
                    ) : (
                      <div className="w-24 h-24 gradient-green flex items-center justify-center flex-shrink-0">
                        <Sprout className="w-7 h-7 text-white/85" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0 p-4">
                      <div className="flex items-start gap-2">
                        <p className="font-semibold text-sm truncate flex-1">{farm.name}</p>
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 capitalize flex-shrink-0">
                          {farm.status || 'active'}
                        </span>
                      </div>
                      <p className="text-[10px] text-muted-foreground mt-0.5 flex items-start gap-1 line-clamp-2">
                        <MapPin className="w-3 h-3 mt-0.5 flex-shrink-0" />
                        <span className="line-clamp-2">{farm.address || farm.location || 'Address not set'}</span>
                      </p>
                      <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                        {area ? (
                          <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                            {Number(area).toLocaleString('en-MY')} ha
                          </span>
                        ) : null}
                        <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700">
                          {farm.farming_method || 'Organic'}
                        </span>
                        {hasTour && (
                          <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 inline-flex items-center gap-1">
                            <Camera className="w-2.5 h-2.5" /> Virtual Tour
                          </span>
                        )}
                        <ArrowRight className="w-3.5 h-3.5 text-muted-foreground ml-auto" />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {limit > 0 && farms.length > limit && (
        <Link
          to="/farmer/farms"
          className="mt-3 flex items-center justify-center gap-1 h-11 rounded-xl border border-border/60 text-xs font-semibold text-primary hover:bg-muted/50 transition-colors"
        >
          View all farms ({farms.length}) <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      )}

      <FarmFormModal open={adding} onOpenChange={setAdding} />
    </Card>
  );
}