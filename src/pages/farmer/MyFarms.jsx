import React from 'react';
import MyFarmsCard from '@/components/farmer/MyFarmsCard';
import BackButton from '@/components/shared/BackButton';

export default function MyFarms() {
  return (
    <div className="space-y-4 max-w-3xl mx-auto pb-4">
      <div className="flex items-center gap-3">
        <BackButton fallback="/farmer/home" />
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-display font-bold">All Farms</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Every registered farm — tap a card to manage it
          </p>
        </div>
      </div>

      <MyFarmsCard limit={0} />
    </div>
  );
}