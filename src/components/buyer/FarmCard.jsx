import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Camera, ArrowRight, Sprout } from 'lucide-react';
import { farmPhoto, farmArea, farmAddress, hasVirtualTour } from '@/lib/farms';

/** Farm card — photo, name, address, area, method badge and linked Grade A batches. */
export default function FarmCard({ farm, batches = [], variant = 'row', onOpen }) {
  const photo = farmPhoto(farm);
  const area = farmArea(farm);
  const isGrid = variant === 'grid';

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpen(farm)}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onOpen(farm)}
      className={`min-w-0 w-full text-left cursor-pointer rounded-2xl border border-border/60 bg-white shadow-premium overflow-hidden hover:border-primary/30 transition-colors ${
        isGrid ? '' : 'flex-shrink-0 !w-56'
      }`}
    >
      {photo ? (
        <img
          src={photo}
          alt={farm.name}
          className={`w-full object-cover ${isGrid ? 'h-32' : 'h-24'}`}
        />
      ) : (
        <div className={`w-full gradient-pine flex items-center justify-center ${isGrid ? 'h-32' : 'h-24'}`}>
          <Sprout className="w-8 h-8 text-white/85" />
        </div>
      )}

      <div className="p-3 min-w-0">
        <p className="font-semibold text-sm break-words">{farm.name}</p>
        <p className="text-[10px] text-muted-foreground mt-0.5 flex items-start gap-1 min-w-0">
          <MapPin className="w-3 h-3 flex-shrink-0 mt-0.5" />
          <span className={isGrid ? 'break-words' : 'truncate'}>{farmAddress(farm)}</span>
        </p>

        {isGrid && batches.length > 0 && (
          <div className="flex flex-wrap items-center gap-1 mt-2">
            {batches.slice(0, 2).map((batch) => (
              <Link
                key={batch.id}
                to={`/batch/${batch.batch_code}`}
                onClick={(e) => e.stopPropagation()}
                className="font-mono text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700"
              >
                {batch.batch_code}
              </Link>
            ))}
            {batches.length > 2 && (
              <span className="text-[9px] text-muted-foreground">+{batches.length - 2} more</span>
            )}
          </div>
        )}

        <div className="flex items-center gap-1.5 mt-2 flex-wrap">
          {area ? (
            <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
              {Number(area).toLocaleString('en-MY')} ha
            </span>
          ) : null}
          <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700">
            {farm.farming_method || 'Organic'}
          </span>
          {hasVirtualTour(farm) && (
            <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 inline-flex items-center gap-1">
              <Camera className="w-2.5 h-2.5" /> Tour
            </span>
          )}
          <ArrowRight className="w-3.5 h-3.5 text-muted-foreground ml-auto" />
        </div>
      </div>
    </div>
  );
}