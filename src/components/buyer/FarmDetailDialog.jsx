import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Card } from '@/components/ui/card';
import { MapPin, Camera, BadgeCheck } from 'lucide-react';
import FarmTourViewer from '@/components/shared/FarmTourViewer';
import { logBuyerActivity } from '@/lib/activity';
import { farmPhoto, farmArea, farmAddress, hasVirtualTour } from '@/lib/farms';

export default function FarmDetailDialog({ farm, batches = [], onClose }) {
  const [tourOpen, setTourOpen] = useState(false);

  // Every farm detail view is recorded for the buyer's activity timeline.
  useEffect(() => {
    if (!farm) return;
    setTourOpen(false);
    logBuyerActivity({
      event_type: 'farm_view',
      farm_id: farm.id,
      farm_name: farm.name || '',
      farm_location: farmAddress(farm),
    });
  }, [farm]);

  const launchTour = () => {
    setTourOpen(true);
    logBuyerActivity({
      event_type: 'tour_launch',
      farm_id: farm?.id,
      farm_name: farm?.name || '',
      farm_location: farmAddress(farm),
    });
  };

  return (
    <Dialog open={!!farm} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[92vw] max-w-md max-h-[75vh] overflow-y-auto rounded-2xl p-4 shadow-xl">
        <DialogHeader>
          <DialogTitle className="font-display text-base break-words">{farm?.name}</DialogTitle>
          <DialogDescription className="flex items-start gap-1 text-[11px]">
            <MapPin className="w-3 h-3 flex-shrink-0 mt-0.5" />
            <span className="break-words">{farm && farmAddress(farm)}</span>
          </DialogDescription>
        </DialogHeader>

        {farm && farmPhoto(farm) && (
          <img
            src={farmPhoto(farm)}
            alt={farm.name}
            className="w-full h-36 sm:h-44 object-cover rounded-xl"
          />
        )}

        <div className="flex items-center gap-2 flex-wrap">
          {farmArea(farm) ? (
            <span className="text-[10px] font-semibold px-2 py-1 rounded-full bg-muted text-muted-foreground">
              {Number(farmArea(farm)).toLocaleString('en-MY')} ha
            </span>
          ) : null}
          <span className="text-[10px] font-semibold px-2 py-1 rounded-full bg-emerald-50 text-emerald-700">
            {farm?.farming_method || 'Organic'}
          </span>
          <span className="text-[10px] font-semibold px-2 py-1 rounded-full bg-emerald-100 text-emerald-700 capitalize">
            {farm?.status || 'active'}
          </span>
        </div>

        {farm?.description && (
          <p className="text-[11px] leading-relaxed text-muted-foreground break-words">{farm.description}</p>
        )}

        {batches.length > 0 && (
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground mb-1.5">
              Grade A Batches
            </p>
            <div className="flex flex-wrap gap-1.5">
              {batches.map((batch) => (
                <Link
                  key={batch.id}
                  to={`/batch/${batch.batch_code}`}
                  className="inline-flex items-center gap-1 font-mono text-[10px] font-bold px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700"
                >
                  <BadgeCheck className="w-3 h-3" /> {batch.batch_code}
                </Link>
              ))}
            </div>
          </div>
        )}

        {hasVirtualTour(farm) ? (
          tourOpen ? (
            <FarmTourViewer
              farm={{
                ...farm,
                gallery_images: farm.virtual_tour_data?.length
                  ? farm.virtual_tour_data
                  : farm.gallery_images,
              }}
            />
          ) : (
            <button
              onClick={launchTour}
              className="w-full min-h-[44px] rounded-xl gradient-pine text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <Camera className="w-4 h-4" /> Launch 360° Virtual Tour
            </button>
          )
        ) : (
          <Card className="p-4 rounded-xl bg-muted/40 border-0 text-center">
            <p className="text-xs text-muted-foreground">Virtual tour coming soon for this farm.</p>
          </Card>
        )}
      </DialogContent>
    </Dialog>
  );
}