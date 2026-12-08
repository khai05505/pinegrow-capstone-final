import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import FarmCard from '@/components/buyer/FarmCard';
import FarmDetailDialog from '@/components/buyer/FarmDetailDialog';
import { batchesByFarmName, batchesForFarm, pageItems } from '@/lib/farms';

/**
 * Partner farms synced live from the farmers' own farm records.
 * `layout="row"` is the compact dashboard shortcut, `layout="grid"` is the Farms tab directory.
 */
export default function PartnerFarms({ limit, showViewAll = false, layout = 'row', search = '', variety = 'All' }) {
  const [activeFarm, setActiveFarm] = useState(null);
  const isGrid = layout === 'grid';

  const { data: farms = [] } = useQuery({
    queryKey: ['partner-farms'],
    queryFn: () => base44.entities.Farm.filter(
      { status: 'active' },
      { sort: '-created_date', limit: 50 }
    ),
    select: pageItems,
    refetchInterval: 20000,
  });

  const { data: approvedBatches = [] } = useQuery({
    queryKey: ['catalog', 'farms'],
    queryFn: () => base44.entities.Harvest.filter(
      { status: 'Approved' },
      { sort: '-created_date', limit: 300 }
    ),
    select: pageItems,
    refetchInterval: 20000,
  });

  const batchMap = useMemo(() => batchesByFarmName(approvedBatches), [approvedBatches]);
  const batchesFor = (farm) => batchesForFarm(batchMap, farm);

  // Live search (name / address / method) plus an optional pineapple variety filter.
  const filteredFarms = useMemo(() => {
    const q = search.trim().toLowerCase();
    return farms.filter((farm) => {
      const matchesSearch =
        !q ||
        [farm.name, farm.address || farm.location, farm.farming_method].some((value) =>
          String(value || '').toLowerCase().includes(q)
        );
      if (!matchesSearch) return false;
      if (variety === 'All') return true;
      return batchesForFarm(batchMap, farm).some(
        (batch) => String(batch.variety || '').toLowerCase() === variety.toLowerCase()
      );
    });
  }, [farms, search, variety, batchMap]);

  if (farms.length === 0) {
    if (!isGrid) return null;
    return (
      <Card className="p-10 rounded-2xl glass-card text-center">
        <p className="text-sm text-muted-foreground">No partner farms published yet.</p>
      </Card>
    );
  }

  if (isGrid && filteredFarms.length === 0) {
    return (
      <Card className="p-10 rounded-2xl glass-card text-center">
        <p className="text-sm text-muted-foreground">
          No partner farms match your filters.
        </p>
      </Card>
    );
  }

  const visibleFarms = limit ? filteredFarms.slice(0, limit) : filteredFarms;
  const selectedBatches = activeFarm ? batchesFor(activeFarm) : [];

  return (
    <div className="w-full min-w-0">
      <div className="flex items-center justify-between mb-3 gap-2">
        <div className="min-w-0">
          <h2 className="font-display font-bold text-base text-foreground">Partner Farms</h2>
          {isGrid && (
            <p className="text-[10px] text-muted-foreground mt-0.5">
              {filteredFarms.length} farm{filteredFarms.length === 1 ? '' : 's'} synced from farmer profiles
            </p>
          )}
        </div>
        {showViewAll ? (
          <Link
            to="/buyer?tab=farms"
            className="text-xs font-semibold text-primary inline-flex items-center h-11 px-1 flex-shrink-0"
          >
            View all farms
          </Link>
        ) : (
          !isGrid && (
            <span className="text-[10px] font-semibold text-muted-foreground flex-shrink-0">
              {filteredFarms.length} active
            </span>
          )
        )}
      </div>

      <div
        className={
          isGrid
            ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3'
            : 'flex gap-2.5 overflow-x-auto pb-1 -mx-1 px-1'
        }
      >
        {visibleFarms.map((farm) => (
          <FarmCard
            key={farm.id}
            farm={farm}
            batches={batchesFor(farm)}
            variant={isGrid ? 'grid' : 'row'}
            onOpen={setActiveFarm}
          />
        ))}
      </div>

      <FarmDetailDialog
        farm={activeFarm}
        batches={selectedBatches}
        onClose={() => setActiveFarm(null)}
      />
    </div>
  );
}