import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Leaf, Calendar, Weight, MapPin } from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';

const statusColors = {
  planted: 'bg-blue-100 text-blue-700',
  growing: 'bg-emerald-100 text-emerald-700',
  flowering: 'bg-purple-100 text-purple-700',
  fruiting: 'bg-amber-100 text-amber-700',
  ready_to_harvest: 'bg-orange-100 text-orange-700',
  harvested: 'bg-green-100 text-green-700',
  available_for_sale: 'bg-primary/10 text-primary',
  sold: 'bg-gray-100 text-gray-600',
};

const varietyEmoji = {
  MD2: '🍍',
  Smooth_Cayenne: '🌿',
  Queen: '👑',
  Red_Spanish: '🔴',
  Sugarloaf: '🍬',
};

export default function BatchCard({ batch, farm, onClick, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
    >
      <Card
        className="p-4 rounded-2xl glass-card hover:shadow-md transition-all cursor-pointer active:scale-[0.98]"
        onClick={onClick}
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-accent flex items-center justify-center text-xl">
              {varietyEmoji[batch.variety] || '🍍'}
            </div>
            <div>
              <p className="font-semibold text-sm">{batch.batch_code}</p>
              <p className="text-xs text-muted-foreground">{batch.variety?.replace('_', ' ')}</p>
            </div>
          </div>
          <Badge className={`${statusColors[batch.status] || 'bg-muted text-muted-foreground'} border-0 text-[10px] font-medium`}>
            {batch.status?.replace(/_/g, ' ')}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {farm && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="w-3 h-3" />
              <span className="truncate">{farm.name}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Calendar className="w-3 h-3" />
            <span>{batch.planting_date ? format(new Date(batch.planting_date), 'MMM d, yy') : 'N/A'}</span>
          </div>
          {batch.plant_count > 0 && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Leaf className="w-3 h-3" />
              <span>{batch.plant_count?.toLocaleString()} plants</span>
            </div>
          )}
          {batch.total_weight_kg > 0 && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Weight className="w-3 h-3" />
              <span>{batch.total_weight_kg} kg</span>
            </div>
          )}
        </div>

        {batch.price_per_kg > 0 && (
          <div className="mt-3 pt-3 border-t border-border/50 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Price</span>
            <span className="font-display font-bold text-primary">${batch.price_per_kg}/kg</span>
          </div>
        )}
      </Card>
    </motion.div>
  );
}