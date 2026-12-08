import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy, Flame, Star } from 'lucide-react';
import { motion } from 'framer-motion';

export default function FarmLeaderboard() {
  const { data: farms = [] } = useQuery({
    queryKey: ['farms-leaderboard'],
    queryFn: () => base44.entities.Farm.list('-created_date', 100),
  });

  const { data: batches = [] } = useQuery({
    queryKey: ['batches-leaderboard'],
    queryFn: () => base44.entities.PlantingBatch.list('-created_date', 200),
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['reviews-leaderboard'],
    queryFn: () => base44.entities.OrderReview.list('-created_date', 500),
  });

  // Calculate farm scores
  const farmScores = farms.map(farm => {
    const farmBatches = batches.filter(b => b.farm_id === farm.id);
    const farmReviews = reviews.filter(r => r.farm_id === farm.id);

    // Average brix level
    const avgBrix = farmBatches.length > 0
      ? (farmBatches.reduce((sum, b) => sum + (b.brix_level || 0), 0) / farmBatches.length).toFixed(1)
      : 0;

    // Average quality rating from reviews
    const avgQualityRating = farmReviews.length > 0
      ? (farmReviews.reduce((sum, r) => sum + (r.quality_rating || 5), 0) / farmReviews.length).toFixed(1)
      : 0;

    // Overall score (weighted: 50% brix, 50% quality rating)
    const score = ((avgBrix / 15) * 50 + (avgQualityRating / 5) * 50).toFixed(1);

    return {
      id: farm.id,
      name: farm.name,
      location: farm.location,
      avgBrix,
      avgQualityRating,
      score,
      reviewCount: farmReviews.length,
      certified: farm.certification,
    };
  });

  // Sort by score descending
  const topFarms = farmScores.sort((a, b) => b.score - a.score).slice(0, 5);

  const getMedalIcon = (rank) => {
    if (rank === 0) return <Trophy className="w-4 h-4 text-amber-500" />;
    if (rank === 1) return <Trophy className="w-4 h-4 text-gray-400" />;
    if (rank === 2) return <Trophy className="w-4 h-4 text-orange-600" />;
    return <Flame className="w-4 h-4 text-red-500" />;
  };

  const getMedalColor = (rank) => {
    if (rank === 0) return 'bg-amber-50 border-amber-200';
    if (rank === 1) return 'bg-gray-50 border-gray-200';
    if (rank === 2) return 'bg-orange-50 border-orange-200';
    return 'bg-white border-border/60';
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Trophy className="w-5 h-5 text-primary" />
        <h2 className="font-display font-bold text-base text-foreground">Top Rated Farms</h2>
      </div>

      {topFarms.length === 0 ? (
        <Card className="p-6 rounded-2xl glass-card text-center">
          <p className="text-sm text-muted-foreground">No farm data available yet</p>
        </Card>
      ) : (
        <div className="space-y-2">
          {topFarms.map((farm, rank) => (
            <motion.div
              key={farm.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: rank * 0.05 }}
              className={`rounded-2xl border shadow-sm p-3 ${getMedalColor(rank)}`}
            >
              <div className="flex items-start gap-3">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 flex-shrink-0">
                  {getMedalIcon(rank)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-semibold text-foreground">#{rank + 1}</p>
                    <p className="text-sm font-semibold text-foreground truncate">{farm.name}</p>
                    {farm.certified && (
                      <Badge className="text-[9px] bg-green-100 text-green-700 border-0 px-1.5 py-0">
                        {farm.certified}
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mb-2 truncate">{farm.location}</p>
                  <div className="flex items-center gap-3 text-xs">
                    <div className="flex items-center gap-1">
                      <span className="text-muted-foreground">Quality:</span>
                      <span className="font-semibold text-foreground">{farm.avgQualityRating}/5</span>
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-2.5 h-2.5 ${i < Math.round(farm.avgQualityRating) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-muted-foreground">Brix:</span>
                      <span className="font-semibold text-foreground">{farm.avgBrix}°</span>
                    </div>
                  </div>
                  <div className="mt-2 pt-2 border-t border-current/10">
                    <div className="w-full bg-muted rounded-full h-1.5">
                      <div
                        className="bg-gradient-to-r from-primary to-accent h-1.5 rounded-full"
                        style={{ width: `${Math.min(farm.score, 100)}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between mt-1 text-[10px]">
                      <span className="text-muted-foreground">{farm.reviewCount} reviews</span>
                      <span className="font-bold text-primary">Score: {farm.score}</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}