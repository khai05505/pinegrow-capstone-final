import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import {
  BadgeCheck, MapPin, Calendar, Droplets, Weight,
  Tag, QrCode, ShieldCheck
} from 'lucide-react';
import { format } from 'date-fns';
import BackButton from '@/components/shared/BackButton';
import { buildQrUrl, passportUrl, findHarvestByBatchCode } from '@/lib/passport';
import { logBuyerActivity } from '@/lib/activity';

export default function BatchPassport() {
  const { batchCode: paramCode } = useParams();
  const pathCode = typeof window !== 'undefined' && window.location.pathname.includes('/batch/')
    ? window.location.pathname.split('/batch/')[1]
    : '';
  const queryCode = typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search).get('batch') || ''
    : '';
  const batchCode = decodeURIComponent(paramCode || queryCode || pathCode || '')
    .split('/')[0]
    .split('?')[0]
    .trim();

  const { data, isLoading } = useQuery({
    queryKey: ['passport', batchCode],
    queryFn: () => findHarvestByBatchCode(batchCode),
    enabled: !!batchCode,
  });

  // A logged-in buyer viewing the passport is recorded in their activity timeline.
  useEffect(() => {
    if (!data) return;
    logBuyerActivity({
      event_type: 'batch_view',
      batch_code: data.batch_code || batchCode,
      farm_name: data.farm_name || '',
    });
  }, [data?.id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#f2f7f3] to-white flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#f2f7f3] to-white flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-premium p-8 text-center">
          <div className="w-14 h-14 mx-auto rounded-full bg-muted flex items-center justify-center mb-4">
            <QrCode className="w-7 h-7 text-muted-foreground" />
          </div>
          <h1 className="font-display font-bold text-xl">Batch not found</h1>
          <p className="text-sm text-muted-foreground mt-2">
            No traceability record matches batch code{' '}
            <span className="font-mono font-semibold text-foreground">{batchCode || '—'}</span>.
          </p>
          <Link to="/" className="inline-flex items-center h-11 mt-5 text-sm font-semibold text-primary hover:underline">
            Back to PineGrow
          </Link>
        </div>
      </div>
    );
  }

  const price = data.price_per_kg ?? 3.0;
  const qrUrl = buildQrUrl(data.batch_code);

  const facts = [
    { icon: Tag, label: 'Pineapple Variety', value: data.variety || '—' },
    {
      icon: MapPin,
      label: 'Origin Farm & Plot',
      value: `${data.farm_name || 'Farm'} • Plot ${data.plot_number || '—'}`,
    },
    {
      icon: Calendar,
      label: 'Planting Date',
      value: data.planting_date ? format(new Date(data.planting_date), 'dd MMM yyyy') : '—',
    },
    {
      icon: Calendar,
      label: 'Harvest Date',
      value: data.harvest_date ? format(new Date(data.harvest_date), 'dd MMM yyyy') : '—',
    },
    { icon: Droplets, label: 'Sweetness Value', value: `${data.brix_value ?? '—'} °Brix` },
    { icon: Weight, label: 'Fruit Weight', value: `${data.weight_kg ?? '—'} kg` },
    { icon: Tag, label: 'Indicative Price', value: `RM ${Number(price).toFixed(2)} / kg` },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#eef6ef] via-white to-white">
      <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
        <div className="mb-5">
          <BackButton fallback="/" label="Back" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-premium border border-border/60 overflow-hidden"
        >
          {/* Header */}
          <div className="gradient-pine px-6 py-7 text-center relative overflow-hidden">
            <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/5 rounded-full" />
            <div className="relative">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-white/15 flex items-center justify-center mb-3">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
              <h1 className="font-display font-bold text-xl text-white">Pineapple Traceability Passport</h1>
              <p className="text-[11px] text-white/70 mt-1 tracking-wide uppercase">Verified Farm Origin</p>

              <div className="inline-flex items-center gap-1.5 mt-4 bg-emerald-500/95 text-white text-xs font-bold px-3.5 py-1.5 rounded-full">
                <BadgeCheck className="w-4 h-4" /> {data.quality_grade || 'Grade A (Verified)'}
              </div>
            </div>
          </div>

          <div className="px-6 py-6">
            {/* Batch code */}
            <div className="text-center pb-5 border-b border-border/50">
              <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-semibold">Batch Code</p>
              <p className="font-mono font-bold text-lg text-foreground mt-1.5 break-all">{data.batch_code}</p>
            </div>

            {/* Facts */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-5">
              {facts.map((f) => (
                <div key={f.label} className="flex items-center gap-3 rounded-2xl bg-muted/40 px-3.5 py-3">
                  <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center flex-shrink-0 shadow-sm">
                    <f.icon className="w-4 h-4 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-semibold">{f.label}</p>
                    <p className="text-sm font-semibold text-foreground truncate">{f.value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* QR */}
            <div className="pt-5 border-t border-border/50 text-center">
              <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-semibold mb-3">
                Scan to re-verify
              </p>
              <img
                src={qrUrl}
                alt={`QR code for batch ${data.batch_code}`}
                className="w-48 h-48 mx-auto rounded-2xl border border-border/60 bg-white p-2"
              />
              <p className="text-[11px] text-muted-foreground mt-3 break-all">
                {passportUrl(data.batch_code).replace(/^https?:\/\//, '')}
              </p>
            </div>
          </div>
        </motion.div>

        <p className="text-center text-[11px] text-muted-foreground mt-5">
          This passport is publicly verifiable traceability data recorded by the farm at harvest.
        </p>
      </div>
    </div>
  );
}