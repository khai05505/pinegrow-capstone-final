import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import {
  MapPin, Calendar, Leaf, Weight, Droplets, Tag,
  QrCode, PackageX, Download, Share2, Sprout
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import BackButton from '@/components/shared/BackButton';
import { buildQrUrl, passportUrl, downloadQrCode, sharePassport } from '@/lib/passport';

export default function BatchDetail() {
  const { id } = useParams();

  const { data: batch, isLoading } = useQuery({
    queryKey: ['batch', id],
    queryFn: async () => {
      const res = await base44.entities.Harvest.filter({ id }, { limit: 1 });
      const items = Array.isArray(res) ? res : (res?.items ?? []);
      return items[0] || null;
    },
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!batch) {
    return (
      <div className="space-y-4 max-w-3xl">
        <BackButton fallback="/farmer/batches" />
        <Card className="p-8 rounded-2xl glass-card text-center">
          <PackageX className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
          <p className="text-sm font-semibold">Batch not found</p>
          <p className="text-xs text-muted-foreground mt-1">This batch record no longer exists.</p>
        </Card>
      </div>
    );
  }

  const price = batch.price_per_kg ?? 3.0;
  const qrUrl = buildQrUrl(batch.batch_code);

  const handleDownload = async () => {
    try {
      await downloadQrCode(batch.batch_code, buildQrUrl(batch.batch_code));
      toast.success('QR code downloaded');
    } catch (err) {
      toast.error('Could not download the QR code');
    }
  };

  const handleShare = async () => {
    try {
      const outcome = await sharePassport(batch.batch_code);
      if (outcome === 'copied') toast.success('Passport link copied to clipboard');
    } catch (err) {
      toast.error('Could not share this batch');
    }
  };

  const fields = [
    { icon: Tag, label: 'Variety', value: batch.variety || '—' },
    { icon: MapPin, label: 'Origin Farm / Plot', value: `${batch.farm_name || 'Farm'} · Plot ${batch.plot_number || '—'}` },
    {
      icon: Calendar,
      label: 'Harvest Date',
      value: batch.harvest_date ? format(new Date(`${batch.harvest_date}T00:00:00`), 'dd MMM yyyy') : '—',
    },
    {
      icon: Sprout,
      label: 'Planting Date',
      value: batch.planting_date ? format(new Date(`${batch.planting_date}T00:00:00`), 'dd MMM yyyy') : '—',
    },
    { icon: Droplets, label: 'Brix Value', value: `${batch.brix_value ?? '—'} °Brix` },
    { icon: Weight, label: 'Weight', value: `${batch.weight_kg ?? '—'} kg` },
    { icon: Leaf, label: 'Quality Grade', value: batch.quality_grade || '—' },
    { icon: Tag, label: 'Price', value: `RM ${Number(price).toFixed(2)} / kg` },
  ];

  return (
    <div className="space-y-4 max-w-3xl mx-auto">
      <div className="flex items-center gap-3">
        <BackButton fallback="/farmer/batches" />
        <div className="flex-1 min-w-0">
          <h1 className="text-lg font-display font-bold break-all">{batch.batch_code}</h1>
          <p className="text-xs text-muted-foreground">
            {batch.variety} · {batch.farm_name || 'Farm'} · Plot {batch.plot_number}
          </p>
        </div>
        <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 flex-shrink-0">
          {batch.status}
        </span>
      </div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="p-5 rounded-2xl glass-card">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {fields.map((f) => (
              <div key={f.label}>
                <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
                  <f.icon className="w-3.5 h-3.5" />
                  <span className="text-[10px] uppercase tracking-wide font-semibold">{f.label}</span>
                </div>
                <p className="text-sm font-semibold text-foreground break-words">{f.value}</p>
              </div>
            ))}
          </div>
        </Card>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <Card className="p-5 rounded-2xl glass-card text-center">
          <div className="flex items-center justify-center gap-1.5 mb-3 text-muted-foreground">
            <QrCode className="w-4 h-4" />
            <span className="text-xs font-semibold uppercase tracking-wide">Traceability QR Code</span>
          </div>
          <img
            src={qrUrl}
            alt={`QR code for ${batch.batch_code}`}
            className="w-56 h-56 mx-auto rounded-2xl bg-white p-2 border border-border/60"
          />

          <div className="flex gap-2 mt-4">
            <Button onClick={handleDownload} className="flex-1 h-11 rounded-xl font-semibold">
              <Download className="w-4 h-4 mr-2" /> Download
            </Button>
            <Button variant="outline" onClick={handleShare} className="flex-1 h-11 rounded-xl font-semibold">
              <Share2 className="w-4 h-4 mr-2" /> Share
            </Button>
          </div>

          <p className="text-[10px] text-muted-foreground mt-3 break-all">{passportUrl(batch.batch_code)}</p>
        </Card>
      </motion.div>
    </div>
  );
}