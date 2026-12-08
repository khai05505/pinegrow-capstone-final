import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { Package, Truck, CheckCircle2, Clock, XCircle, MapPin, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';

// Sample orders to pad the UI when no real data exists
const SAMPLE_ORDERS = [
  { id: 'demo1', farm: 'Barkath Pineapple', variety: 'MD2', qty: 200, total: 700, status: 'shipped', date: '2026-06-10', address: 'No. 12, Jalan Kenanga, Shah Alam, Selangor' },
  { id: 'demo2', farm: 'Tanah Merah Agro', variety: 'Maspine', qty: 100, total: 350, status: 'delivered', date: '2026-05-28', address: 'No. 5, Jalan Mawar, Petaling Jaya, Selangor' },
  { id: 'demo3', farm: 'Barkath Pineapple', variety: 'Morris', qty: 50, total: 160, status: 'confirmed', date: '2026-06-18', address: 'No. 12, Jalan Kenanga, Shah Alam, Selangor' },
];

const STATUS_CONFIG = {
  pending:   { label: 'Pending',   icon: Clock,        color: 'bg-amber-100 text-amber-700', dot: 'bg-amber-400' },
  confirmed: { label: 'Confirmed', icon: CheckCircle2,  color: 'bg-blue-100 text-blue-700',  dot: 'bg-blue-400' },
  shipped:   { label: 'Shipped',   icon: Truck,         color: 'bg-purple-100 text-purple-700', dot: 'bg-purple-500' },
  delivered: { label: 'Delivered', icon: CheckCircle2,  color: 'bg-green-100 text-green-700', dot: 'bg-green-500' },
  cancelled: { label: 'Cancelled', icon: XCircle,       color: 'bg-red-100 text-red-600',    dot: 'bg-red-400' },
};

const TABS = ['All', 'Active', 'Delivered', 'Cancelled'];

const ShipmentTracker = ({ status }) => {
  const steps = ['confirmed', 'shipped', 'delivered'];
  const idx = steps.indexOf(status);
  return (
    <div className="mt-3 flex items-center gap-0">
      {steps.map((s, i) => {
        const done = i <= idx;
        const label = s.charAt(0).toUpperCase() + s.slice(1);
        return (
          <React.Fragment key={s}>
            <div className="flex flex-col items-center">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold transition-all ${done ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>
                {i + 1}
              </div>
              <p className="text-[8px] text-muted-foreground mt-0.5 w-12 text-center">{label}</p>
            </div>
            {i < steps.length - 1 && (
              <div className={`flex-1 h-0.5 mb-3 transition-all ${i < idx ? 'bg-primary' : 'bg-muted'}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export default function BuyerOrders() {
  const { user } = useAuth();
  const [tab, setTab] = useState('All');

  const { data: purchases = [] } = useQuery({
    queryKey: ['my-purchases'],
    queryFn: () => base44.entities.Purchase.filter({ buyer_id: user?.id }, '-created_date', 50),
    enabled: !!user?.id,
  });

  // Merge real + sample orders for demo richness
  const allOrders = purchases.length > 0 ? purchases : SAMPLE_ORDERS;

  const filtered = allOrders.filter(o => {
    if (tab === 'All') return true;
    if (tab === 'Active') return ['pending', 'confirmed', 'shipped'].includes(o.status);
    if (tab === 'Delivered') return o.status === 'delivered';
    if (tab === 'Cancelled') return o.status === 'cancelled';
    return true;
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-display font-bold">My Orders</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Track your purchases & shipments</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-0.5 scrollbar-hide">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${tab === t ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Orders */}
      {filtered.length === 0 ? (
        <Card className="p-10 rounded-2xl glass-card text-center">
          <Package className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">No orders here yet.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((o, i) => {
            const cfg = STATUS_CONFIG[o.status] || STATUS_CONFIG.pending;
            const Icon = cfg.icon;
            const isTracked = ['confirmed', 'shipped', 'delivered'].includes(o.status);
            const farm = o.farm || 'Unknown Farm';
            const variety = o.variety || '–';
            const qty = o.quantity_kg || o.qty || '–';
            const total = o.total_amount || o.total || 0;
            const date = o.created_date ? format(new Date(o.created_date), 'dd MMM yyyy') : o.date || '–';
            const address = o.delivery_address || o.address || '–';

            return (
              <motion.div key={o.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card className="p-4 rounded-2xl glass-card">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="text-xs font-bold">{farm}</p>
                      <p className="text-[10px] text-muted-foreground">{variety} · {qty}kg · {date}</p>
                    </div>
                    <Badge className={`${cfg.color} border-0 text-[10px] flex items-center gap-1`}>
                      <Icon className="w-2.5 h-2.5" /> {cfg.label}
                    </Badge>
                  </div>
                  {address && address !== '–' && (
                    <p className="text-[10px] text-muted-foreground flex items-start gap-1 mb-2">
                      <MapPin className="w-2.5 h-2.5 mt-0.5 flex-shrink-0" />{address}
                    </p>
                  )}
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-primary">RM{Number(total).toFixed(2)}</p>
                     {!['demo1','demo2','demo3'].includes(o.id) && (
                      <Link to={`/buyer/orders/${o.id}`} className="text-[10px] text-primary font-semibold flex items-center gap-0.5">
                        View Details <ArrowRight className="w-2.5 h-2.5" />
                      </Link>
                    )}
                  </div>
                  {isTracked && <ShipmentTracker status={o.status} />}
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}