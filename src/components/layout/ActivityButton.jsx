import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Clock } from 'lucide-react';
import ActivityFeed from '@/components/dashboard/ActivityFeed';

export default function ActivityButton() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  const { data: harvestRaw = [] } = useQuery({
    queryKey: ['harvests', user?.id],
    queryFn: () => base44.entities.Harvest.filter(
      { farmer_id: user?.id },
      { sort: '-harvest_date', limit: 200 }
    ),
    enabled: !!user?.id,
    select: (raw) => (Array.isArray(raw) ? raw : raw?.items ?? []),
  });

  const { data: scanRaw = [] } = useQuery({
    queryKey: ['scan-history', 'farmer', user?.id],
    queryFn: () => base44.entities.ScanHistory.list('-created_date', 100),
    enabled: !!user?.id,
    select: (raw) => (Array.isArray(raw) ? raw : raw?.items ?? []),
  });

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Activity"
        className="w-11 h-11 rounded-xl bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors"
      >
        <Clock className="w-[18px] h-[18px] text-muted-foreground" />
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="w-[90vw] max-w-[340px] sm:max-w-lg max-h-[68vh] sm:max-h-[85vh] overflow-y-auto rounded-2xl p-3.5 sm:p-4 text-xs shadow-xl gap-2.5">
          <DialogHeader className="space-y-1">
            <DialogTitle className="font-display text-base sm:text-lg">Activity</DialogTitle>
            <DialogDescription className="text-[11px] sm:text-xs">
              Traceability events grouped by how recently they happened.
            </DialogDescription>
          </DialogHeader>
          <div>
            <ActivityFeed harvests={harvestRaw} scans={scanRaw} title="Traceability Activity" />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}