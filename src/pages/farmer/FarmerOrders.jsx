import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import OrderStatusTracker from '@/components/shared/OrderStatusTracker';
import {
  Package, Truck, CheckCircle2, Clock, XCircle, MapPin, ArrowRight
} from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const STATUS_CONFIG = {
  pending:   { label: 'Pending',   icon: Clock,        color: 'bg-amber-100 text-amber-700', next: 'confirmed', nextLabel: 'Confirm Order' },
  confirmed: { label: 'Confirmed', icon: CheckCircle2, color: 'bg-blue-100 text-blue-700',   next: 'shipped',   nextLabel: '🚚 Mark as Shipped' },
  shipped:   { label: 'Shipped',   icon: Truck,        color: 'bg-purple-100 text-purple-700', next: null, nextLabel: null },
  delivered: { label: 'Delivered', icon: CheckCircle2, color: 'bg-green-100 text-green-700',  next: null, nextLabel: null },
  cancelled: { label: 'Cancelled', icon: XCircle,      color: 'bg-red-100 text-red-600',      next: null, nextLabel: null },
};

const TABS = ['All', 'Pending', 'Active', 'Shipped', 'Delivered'];

export default function FarmerOrders() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [tab, setTab] = useState('All');

  const { data: farms = [] } = useQuery({
    queryKey: ['farmer-farms', user?.id],
    queryFn: () => base44.entities.Farm.filter({ created_by_id: user?.id }),
    enabled: !!user?.id,
  });
  const farmIds = farms.map(f => f.id);

  const { data: allPurchases = [] } = useQuery({
    queryKey: ['farmer-orders', user?.id],
    queryFn: () => base44.entities.Purchase.filter({ farmer_id: user?.id }, '-created_date', 100),
    enabled: !!user?.id,
  });

  const { data: batches = [] } = useQuery({
    queryKey: ['farmer-batches-for-orders'],
    queryFn: () => base44.entities.PlantingBatch.list('-created_date', 200),
    enabled: farmIds.length > 0,
  });
  const batchMap = Object.fromEntries(batches.map(b => [b.id, b]));
  const farmMap = Object.fromEntries(farms.map(f => [f.id, f]));

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }) => {
      const purchase = await base44.entities.Purchase.read(id);
      const batch = await base44.entities.PlantingBatch.read(purchase.batch_id);
      await base44.entities.Purchase.update(id, { status });
      
      // Create notification for buyer on shipped/delivered
      if (['shipped', 'delivered'].includes(status)) {
        const notifMessages = {
          shipped: {
            title: 'Order Update',
            message: `Batch #${batch?.batch_code || 'Unknown'} has been shipped! Track your delivery now.`,
          },
          delivered: {
            title: 'Order Delivered',
            message: `Your order for Batch #${batch?.batch_code || 'Unknown'} has been delivered. Leave a review to help other buyers.`,
          },
        };
        const msg = notifMessages[status];
        await base44.entities.Notification.create({
          user_id: purchase.buyer_id,
          type: status,
          title: msg.title,
          message: msg.message,
          purchase_id: id,
          batch_id: purchase.batch_id,
          read: false,
          dismissed: false,
        });
      }
      
      return { id, status };
    },
    onSuccess: (_, { status }) => {
      toast.success(`Order marked as ${status}`);
      qc.invalidateQueries(['farmer-orders', user?.id]);
    },
  });

  const filtered = allPurchases.filter(o => {
    if (tab === 'All') return true;
    if (tab === 'Pending') return o.status === 'pending';
    if (tab === 'Active') return o.status === 'confirmed';
    if (tab === 'Shipped') return o.status === 'shipped';
    if (tab === 'Delivered') return o.status === 'delivered';
    return true;
  });

  const pendingCount = allPurchases.filter(o => o.status === 'pending').length;

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-display font-bold">Incoming Orders</h1>
          <p className="text-xs text-muted-foreground mt-0.5">{allPurchases.length} total orders</p>
        </div>
        {pendingCount > 0 && (
          <Badge className="bg-amber-100 text-amber-700 border-0">{pendingCount} pending</Badge>
        )}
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

      {filtered.length === 0 ? (
        <Card className="p-10 rounded-2xl glass-card text-center">
          <Package className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">No orders here yet.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((order, i) => {
            const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
            const Icon = cfg.icon;
            const batch = batchMap[order.batch_id];
            const farm = farmMap[order.farm_id];
            return (
              <motion.div key={order.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <Card className={`rounded-2xl glass-card overflow-hidden ${order.status === 'pending' ? 'border-amber-200' : ''}`}>
                  <div className="p-4">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="text-xs font-bold">#{order.id?.slice(-6).toUpperCase()}</p>
                        <p className="text-[10px] text-muted-foreground">
                          {batch?.variety?.replace('_', ' ')} · {order.quantity_kg}kg
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          {order.created_date ? format(new Date(order.created_date), 'dd MMM yyyy') : '–'}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge className={`${cfg.color} border-0 text-[10px] flex items-center gap-1 mb-1`}>
                          <Icon className="w-2.5 h-2.5" />{cfg.label}
                        </Badge>
                        <p className="font-display font-bold text-primary text-sm">RM{Number(order.total_amount).toFixed(2)}</p>
                      </div>
                    </div>

                    {/* Delivery address */}
                    {order.delivery_address && (
                      <p className="text-[10px] text-muted-foreground flex gap-1 mb-3">
                        <MapPin className="w-3 h-3 mt-0.5 flex-shrink-0" />{order.delivery_address}
                      </p>
                    )}

                    {/* Status tracker */}
                    <div className="mb-3 -mx-4 px-4 py-2 bg-muted/40 rounded-lg">
                      <OrderStatusTracker status={order.status} compact={true} />
                    </div>

                    {/* Action buttons */}
                    <div className="flex gap-2">
                      {cfg.next && (
                        <Button
                          onClick={() => updateStatus.mutate({ id: order.id, status: cfg.next })}
                          disabled={updateStatus.isPending}
                          className="flex-1 h-9 rounded-xl text-xs font-semibold gradient-green text-white border-0"
                        >
                          {cfg.nextLabel} <ArrowRight className="w-3 h-3 ml-1" />
                        </Button>
                      )}
                      {order.status === 'pending' && (
                        <Button
                          variant="outline"
                          onClick={() => updateStatus.mutate({ id: order.id, status: 'cancelled' })}
                          disabled={updateStatus.isPending}
                          className="h-9 rounded-xl text-xs text-destructive border-destructive/20"
                        >
                          Cancel
                        </Button>
                      )}
                    </div>
                  </div>

                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}