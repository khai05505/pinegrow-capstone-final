import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Plus, MapPin, Ruler, Award, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const certLabels = {
  organic: '🌿 Organic',
  gap_certified: '✅ GAP',
  fair_trade: '🤝 Fair Trade',
  conventional: '📋 Standard',
};

export default function Farms() {
  const { user } = useAuth();

  const { data: farms = [], isLoading } = useQuery({
    queryKey: ['my-farms'],
    queryFn: () => base44.entities.Farm.filter({ created_by_id: user.id }),
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-display font-bold">My Farms</h1>
        <Link to="/farms/new">
          <Button size="sm" className="rounded-xl gradient-green text-white border-0">
            <Plus className="w-4 h-4 mr-1" /> Add Farm
          </Button>
        </Link>
      </div>

      {isLoading && (
        <div className="space-y-3">
          {[1,2].map(i => (
            <Card key={i} className="h-36 rounded-2xl animate-pulse bg-muted" />
          ))}
        </div>
      )}

      {!isLoading && farms.length === 0 && (
        <Card className="p-10 rounded-2xl glass-card text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl gradient-green-light flex items-center justify-center mb-4 text-3xl">
            🌱
          </div>
          <p className="font-semibold mb-1">No farms yet</p>
          <p className="text-sm text-muted-foreground mb-4">Add your first farm to start managing batches</p>
          <Link to="/farms/new">
            <Button className="rounded-xl gradient-green text-white border-0">
              <Plus className="w-4 h-4 mr-1" /> Create Farm
            </Button>
          </Link>
        </Card>
      )}

      <div className="space-y-3">
        {farms.map((farm, i) => (
          <motion.div
            key={farm.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Link to={`/farms/${farm.id}`}>
              <Card className="rounded-2xl glass-card overflow-hidden hover:shadow-md transition-all">
                {farm.cover_image && (
                  <div className="h-32 w-full overflow-hidden">
                    <img src={farm.cover_image} alt={farm.name} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold">{farm.name}</h3>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <MapPin className="w-3 h-3" />
                        <span>{farm.location}</span>
                      </div>
                    </div>
                    <Badge className={`border-0 text-[10px] ${farm.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                      {farm.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 mt-3">
                    {farm.size_hectares > 0 && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Ruler className="w-3 h-3" />
                        <span>{farm.size_hectares} ha</span>
                      </div>
                    )}
                    {farm.certification && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Award className="w-3 h-3" />
                        <span>{certLabels[farm.certification]}</span>
                      </div>
                    )}
                    <ArrowRight className="w-4 h-4 ml-auto text-muted-foreground" />
                  </div>
                </div>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}