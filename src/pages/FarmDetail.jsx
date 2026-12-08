import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import BatchCard from '@/components/shared/BatchCard';
import { ArrowLeft, MapPin, Ruler, Award, Edit, Leaf, Navigation } from 'lucide-react';
import FarmTourViewer from '@/components/shared/FarmTourViewer';
import { motion } from 'framer-motion';
import { useGeoLocation, calculateDistance } from '@/hooks/useGeoLocation';

const certLabels = {
  organic: '🌿 Organic', gap_certified: '✅ GAP',
  fair_trade: '🤝 Fair Trade', conventional: '📋 Standard',
};

export default function FarmDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { location, loading: geoLoading } = useGeoLocation();

  const { data: farms = [] } = useQuery({
    queryKey: ['farm', id],
    queryFn: () => base44.entities.Farm.filter({ id }),
  });
  const farm = farms[0];

  const { data: batches = [] } = useQuery({
    queryKey: ['farm-batches', id],
    queryFn: () => base44.entities.PlantingBatch.filter({ farm_id: id }, '-created_date'),
    enabled: !!id,
  });

  const distanceToFarm = location && farm?.latitude && farm?.longitude 
    ? calculateDistance(location.latitude, location.longitude, farm.latitude, farm.longitude)
    : null;

  if (!farm) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header image */}
      <div className="relative -mx-4 -mt-4">
        {farm.cover_image ? (
          <div className="h-48 w-full overflow-hidden">
            <img src={farm.cover_image} alt={farm.name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
          </div>
        ) : (
          <div className="h-32 w-full gradient-green-light" />
        )}
        <div className="absolute top-3 left-3 flex gap-2">
          <Button variant="ghost" size="icon" className="rounded-xl bg-white/80 backdrop-blur-sm" onClick={() => navigate('/farms')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </div>
        <div className="absolute top-3 right-3">
          <Link to={`/farms/${id}/edit`}>
            <Button variant="ghost" size="icon" className="rounded-xl bg-white/80 backdrop-blur-sm">
              <Edit className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Info */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-display font-bold">{farm.name}</h1>
        <div className="space-y-2">
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="w-3.5 h-3.5" />
            <span>{farm.location}</span>
          </div>
          {distanceToFarm && !geoLoading && (
            <div className="flex items-center gap-1 text-sm text-primary font-medium">
              <Navigation className="w-3.5 h-3.5" />
              <span>{distanceToFarm} km from your location</span>
            </div>
          )}
          {geoLoading && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <div className="w-3 h-3 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
              <span>Detecting location...</span>
            </div>
          )}
        </div>
      </motion.div>

      <div className="flex flex-wrap gap-2">
        {farm.size_hectares > 0 && (
          <Badge variant="secondary" className="rounded-lg gap-1">
            <Ruler className="w-3 h-3" /> {farm.size_hectares} ha
          </Badge>
        )}
        {farm.certification && (
          <Badge variant="secondary" className="rounded-lg gap-1">
            <Award className="w-3 h-3" /> {certLabels[farm.certification]}
          </Badge>
        )}
        <Badge className={`rounded-lg border-0 ${farm.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
          {farm.status}
        </Badge>
      </div>

      {farm.description && (
        <Card className="p-4 rounded-2xl glass-card">
          <p className="text-sm text-muted-foreground leading-relaxed">{farm.description}</p>
        </Card>
      )}

      {/* Virtual Farm Tour + Map */}
      <FarmTourViewer farm={farm} />

      {/* Batches */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-heading font-semibold flex items-center gap-2">
            <Leaf className="w-4 h-4" /> Batches ({batches.length})
          </h2>
          <Link to={`/batches/new?farm=${id}`}>
            <Button size="sm" variant="outline" className="rounded-xl">Add Batch</Button>
          </Link>
        </div>
        <div className="space-y-3">
          {batches.map((batch, i) => (
            <Link key={batch.id} to={`/batches/${batch.id}`}>
              <BatchCard batch={batch} delay={i * 0.05} />
            </Link>
          ))}
          {batches.length === 0 && (
            <Card className="p-6 rounded-2xl glass-card text-center">
              <p className="text-sm text-muted-foreground">No batches for this farm yet</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}