import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import {
  CheckCircle2, MapPin, Calendar, Leaf, Package, Users,
  ArrowLeft, Camera, Shield, Hash, Scale, FlaskConical
} from 'lucide-react';
import FarmTourViewer from '@/components/shared/FarmTourViewer';
import { format } from 'date-fns';

const STATUS_COLOR = {
  planted:           'bg-blue-100 text-blue-700',
  growing:           'bg-emerald-100 text-emerald-700',
  flowering:         'bg-purple-100 text-purple-700',
  fruiting:          'bg-amber-100 text-amber-700',
  ready_to_harvest:  'bg-orange-100 text-orange-700',
  harvested:         'bg-green-100 text-green-700',
  available_for_sale:'bg-primary/10 text-primary',
  sold:              'bg-slate-100 text-slate-600',
};

const CERT_LABEL = {
  organic: 'Organic Certified',
  gap_certified: 'GAP Certified',
  fair_trade: 'Fair Trade',
  conventional: 'Conventional',
};

// Production timeline stages
const TIMELINE_STAGES = [
  { key: 'planted',    label: 'Planted',        month: 0 },
  { key: 'growing',    label: 'Growing',         month: 2 },
  { key: 'flowering',  label: 'Flowering',       month: 6 },
  { key: 'fruiting',   label: 'Fruiting',        month: 9 },
  { key: 'harvested',  label: 'Harvested',       month: 12 },
];

const STATUS_ORDER = ['planted','growing','flowering','fruiting','ready_to_harvest','harvested','available_for_sale','sold'];

function ProductionTimeline({ status, plantingDate }) {
  const currentIdx = STATUS_ORDER.indexOf(status);
  return (
    <div className="space-y-2">
      {TIMELINE_STAGES.map((stage, i) => {
        const stageIdx = STATUS_ORDER.indexOf(stage.key);
        const done = stageIdx <= currentIdx;
        const active = stage.key === status;
        let dateLabel = '';
        if (plantingDate && done) {
          try {
            const d = new Date(plantingDate);
            d.setMonth(d.getMonth() + stage.month);
            dateLabel = format(d, 'MMM yyyy');
          } catch {}
        }
        return (
          <div key={stage.key} className="flex items-center gap-3">
            <div className={`w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center text-[9px] font-bold ${done ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>
              {done ? '✓' : i + 1}
            </div>
            <div className="flex-1 flex items-center justify-between">
              <p className={`text-xs font-medium ${active ? 'text-primary' : done ? 'text-foreground' : 'text-muted-foreground'}`}>
                {stage.label}
                {active && <span className="ml-1.5 text-[9px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-md">Current</span>}
              </p>
              {dateLabel && <p className="text-[10px] text-muted-foreground">{dateLabel}</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function BatchVerification() {
  const { batchCode } = useParams();
  const decodedCode = decodeURIComponent(batchCode || '');

  const { data: batches = [], isLoading } = useQuery({
    queryKey: ['verify-batch', decodedCode],
    queryFn: () => base44.entities.PlantingBatch.list('-created_date', 500),
    enabled: !!decodedCode,
  });

  const batch = batches.find(b =>
    b.batch_code?.toUpperCase() === decodedCode.toUpperCase() || b.id === decodedCode
  );

  const { data: farms = [] } = useQuery({
    queryKey: ['farms-for-verify'],
    queryFn: () => base44.entities.Farm.list(),
    enabled: !!batch,
  });

  const { data: harvests = [] } = useQuery({
    queryKey: ['harvests-for-batch', batch?.id],
    queryFn: () => base44.entities.HarvestRecord.filter({ batch_id: batch.id }),
    enabled: !!batch?.id,
  });

  const farm = farms.find(f => f.id === batch?.farm_id);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-32 bg-muted rounded-xl animate-pulse" />
        <div className="h-40 bg-muted rounded-2xl animate-pulse" />
        <div className="h-48 bg-muted rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!batch) {
    return (
      <div className="space-y-4">
        <Link to="/scan" className="flex items-center gap-2 text-sm text-muted-foreground">
          <ArrowLeft className="w-4 h-4" /> Back to Scanner
        </Link>
        <Card className="p-8 rounded-2xl glass-card text-center border-red-200">
          <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-3">
            <Shield className="w-7 h-7 text-red-500" />
          </div>
          <p className="font-bold text-sm">Batch Not Found</p>
          <p className="text-xs text-muted-foreground mt-1">
            Code <span className="font-mono bg-muted px-1.5 py-0.5 rounded">{decodedCode}</span> is not registered in PineGrow.
          </p>
          <Link to="/scan">
            <button className="mt-4 px-4 py-2 bg-primary text-white rounded-xl text-xs font-semibold">Try Again</button>
          </Link>
        </Card>
      </div>
    );
  }

  const harvest = harvests[0];

  return (
    <div className="space-y-4">
      <Link to="/scan" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Scanner
      </Link>

      {/* Verified banner */}
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="rounded-2xl overflow-hidden glass-card">
          <div className="gradient-green p-4 flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
              <CheckCircle2 className="w-7 h-7 text-white" />
            </div>
            <div>
              <p className="text-white font-display font-bold text-base">Batch Verified ✓</p>
              <p className="text-white/80 text-xs">Registered on PineGrow · Authentic produce</p>
            </div>
            <Badge className="ml-auto bg-white/20 text-white border-0 font-mono text-xs">{batch.batch_code}</Badge>
          </div>

          {/* Farm cover */}
          {farm?.cover_image && (
            <img src={farm.cover_image} alt={farm.name} className="w-full h-36 object-cover" />
          )}

          <div className="p-4 space-y-4">
            {/* Farm info */}
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-display font-bold text-base">{farm?.name || 'Unknown Farm'}</p>
                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3" />{farm?.location || '–'}
                </p>
              </div>
              {farm?.certification && (
                <Badge className="bg-green-100 text-green-700 border-0 text-[10px] flex-shrink-0">
                  <CheckCircle2 className="w-3 h-3 mr-1" />{CERT_LABEL[farm.certification]}
                </Badge>
              )}
            </div>

            {/* Batch details grid */}
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Batch ID', value: batch.batch_code, icon: Hash },
                { label: 'Variety', value: batch.variety?.replace(/_/g, ' '), icon: Leaf },
                { label: 'Planted', value: batch.planting_date ? format(new Date(batch.planting_date), 'dd MMM yyyy') : '–', icon: Calendar },
                { label: 'Exp. Harvest', value: batch.expected_harvest_date ? format(new Date(batch.expected_harvest_date), 'dd MMM yyyy') : '–', icon: Calendar },
                { label: 'Plants', value: batch.plant_count ? batch.plant_count.toLocaleString() : '–', icon: Users },
                { label: 'Area', value: batch.area_hectares ? `${batch.area_hectares} ha` : '–', icon: MapPin },
                { label: 'Weight', value: batch.total_weight_kg ? `${batch.total_weight_kg.toLocaleString()} kg` : 'Pending', icon: Scale },
                { label: 'Price', value: batch.price_per_kg ? `RM${batch.price_per_kg}/kg` : '–', icon: Package },
              ].map(f => (
                <div key={f.label} className="bg-muted/50 rounded-xl p-2.5 flex items-start gap-2">
                  <f.icon className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-[10px] text-muted-foreground">{f.label}</p>
                    <p className="text-xs font-semibold mt-0.5">{f.value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Status */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Status:</span>
              <Badge className={`${STATUS_COLOR[batch.status] || 'bg-muted'} border-0 text-[10px]`}>
                {batch.status?.replace(/_/g, ' ')}
              </Badge>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Harvest record */}
      {harvest && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="p-4 rounded-2xl glass-card">
            <p className="font-semibold text-sm mb-3 flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-primary" /> Harvest Record
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-muted/50 rounded-xl p-2.5">
                <p className="text-[10px] text-muted-foreground">Harvest Date</p>
                <p className="text-xs font-semibold">{harvest.harvest_date ? format(new Date(harvest.harvest_date), 'dd MMM yyyy') : '–'}</p>
              </div>
              <div className="bg-muted/50 rounded-xl p-2.5">
                <p className="text-[10px] text-muted-foreground">Weight</p>
                <p className="text-xs font-semibold">{harvest.weight_kg ? `${harvest.weight_kg.toLocaleString()} kg` : '–'}</p>
              </div>
              <div className="bg-muted/50 rounded-xl p-2.5">
                <p className="text-[10px] text-muted-foreground">Grade</p>
                <p className="text-xs font-semibold">{harvest.quality_grade?.replace(/_/g, ' ') || '–'}</p>
              </div>
              <div className="bg-muted/50 rounded-xl p-2.5">
                <p className="text-[10px] text-muted-foreground">Brix (Sugar)</p>
                <p className="text-xs font-semibold">{harvest.brix_level ? `${harvest.brix_level}°Bx` : '–'}</p>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Production timeline */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <Card className="p-4 rounded-2xl glass-card">
          <p className="font-semibold text-sm mb-3">Production Timeline</p>
          <ProductionTimeline status={batch.status} plantingDate={batch.planting_date} />
        </Card>
      </motion.div>

      {/* Virtual Farm Tour */}
      {farm?.gallery_images?.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <FarmTourViewer farm={farm} />
        </motion.div>
      )}

      {/* Farm description */}
      {farm?.description && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <Card className="p-4 rounded-2xl glass-card">
            <p className="font-semibold text-sm mb-2">About This Farm</p>
            <p className="text-xs text-muted-foreground leading-relaxed">{farm.description}</p>
          </Card>
        </motion.div>
      )}

      {/* Notes */}
      {batch.notes && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="p-4 rounded-2xl glass-card bg-accent/20">
            <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wide mb-1">Farmer Notes</p>
            <p className="text-xs text-foreground leading-relaxed">{batch.notes}</p>
          </Card>
        </motion.div>
      )}
    </div>
  );
}