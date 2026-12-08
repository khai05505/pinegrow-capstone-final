import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import OrderStatusTracker from '@/components/shared/OrderStatusTracker';
import {
  ArrowLeft, Package, Truck, CheckCircle2, Clock, XCircle,
  MapPin, Star
} from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const STATUS_CONFIG = {
  pending:   { label: 'Pending',   icon: Clock,        color: 'bg-amber-100 text-amber-700' },
  confirmed: { label: 'Confirmed', icon: CheckCircle2, color: 'bg-blue-100 text-blue-700' },
  shipped:   { label: 'Shipped',   icon: Truck,        color: 'bg-purple-100 text-purple-700' },
  delivered: { label: 'Delivered', icon: CheckCircle2, color: 'bg-green-100 text-green-700' },
  cancelled: { label: 'Cancelled', icon: XCircle,      color: 'bg-red-100 text-red-600' },
};

const StarRating = ({ value, onChange, size = 'md' }) => {
  const sz = size === 'sm' ? 'w-4 h-4' : 'w-6 h-6';
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(s => (
        <button key={s} type="button" onClick={() => onChange && onChange(s)}>
          <Star className={`${sz} ${s <= value ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/40'}`} />
        </button>
      ))}
    </div>
  );
};

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const qc = useQueryClient();

  const [showReview, setShowReview] = useState(false);
  const [rating, setRating] = useState(5);
  const [qualityRating, setQualityRating] = useState(5);
  const [deliveryRating, setDeliveryRating] = useState(5);
  const [commRating, setCommRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  const { data: purchases = [] } = useQuery({
    queryKey: ['purchase', id],
    queryFn: () => base44.entities.Purchase.filter({ id }),
    enabled: !!id,
  });
  const order = purchases[0];

  const { data: batches = [] } = useQuery({
    queryKey: ['order-batch', order?.batch_id],
    queryFn: () => base44.entities.PlantingBatch.filter({ id: order.batch_id }),
    enabled: !!order?.batch_id,
  });
  const batch = batches[0];

  const { data: farms = [] } = useQuery({
    queryKey: ['order-farm', order?.farm_id],
    queryFn: () => base44.entities.Farm.filter({ id: order.farm_id }),
    enabled: !!order?.farm_id,
  });
  const farm = farms[0];

  const { data: reviews = [] } = useQuery({
    queryKey: ['order-review', id],
    queryFn: () => base44.entities.OrderReview.filter({ purchase_id: id }),
    enabled: !!id,
  });
  const hasReview = reviews.length > 0;

  const submitReview = useMutation({
    mutationFn: (data) => base44.entities.OrderReview.create(data),
    onSuccess: () => { toast.success('Review submitted!'); setShowReview(false); qc.invalidateQueries(['order-review', id]); },
  });

  const markDelivered = useMutation({
    mutationFn: () => base44.entities.Purchase.update(id, { status: 'delivered' }),
    onSuccess: () => { toast.success('Marked as delivered!'); qc.invalidateQueries(['purchase', id]); },
  });

  const handleReview = () => {
    submitReview.mutate({
      purchase_id: id,
      batch_id: order.batch_id,
      farm_id: order.farm_id,
      reviewer_id: user.id,
      reviewer_name: user.display_name || user.full_name,
      rating, quality_rating: qualityRating, delivery_rating: deliveryRating,
      communication_rating: commRating, review_text: reviewText,
    });
  };

  if (!order) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
    </div>
  );

  const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
  const Icon = cfg.icon;

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="rounded-xl" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-lg font-display font-bold">Order Details</h1>
          <p className="text-[10px] text-muted-foreground">#{order.id?.slice(-8).toUpperCase()}</p>
        </div>
        <Badge className={`ml-auto ${cfg.color} border-0 flex items-center gap-1 text-[10px]`}>
          <Icon className="w-3 h-3" />{cfg.label}
        </Badge>
      </div>

      {/* Tracker */}
      <Card className="p-4 rounded-2xl glass-card">
        <p className="text-xs font-semibold mb-3">Order Progress</p>
        <OrderStatusTracker status={order.status} />
        {order.status === 'shipped' && (
          <Button onClick={() => markDelivered.mutate()} disabled={markDelivered.isPending}
            className="w-full mt-4 h-9 rounded-xl text-xs font-semibold gradient-green text-white border-0">
            ✓ Confirm I Received My Order
          </Button>
        )}
      </Card>

      {/* Order summary */}
      <Card className="p-4 rounded-2xl glass-card">
        <p className="text-xs font-semibold mb-3">Order Summary</p>
        <div className="flex gap-3 items-start">
          <div className="w-12 h-12 rounded-xl bg-accent/60 flex items-center justify-center text-2xl flex-shrink-0">🍍</div>
          <div className="flex-1">
            <p className="text-sm font-semibold">{farm?.name || 'Farm'}</p>
            <p className="text-xs text-muted-foreground">{batch?.variety?.replace('_', ' ')} · {batch?.batch_code}</p>
            <div className="mt-1.5 space-y-0.5 text-xs text-muted-foreground">
              <p>📦 {order.quantity_kg} kg × RM{order.price_per_kg}/kg</p>
              {order.delivery_address && <p className="flex gap-1"><MapPin className="w-3 h-3 flex-shrink-0 mt-0.5" />{order.delivery_address}</p>}
              {order.notes && <p>📝 {order.notes}</p>}
            </div>
          </div>
          <div className="text-right">
            <p className="font-display font-bold text-primary text-base">RM{Number(order.total_amount).toFixed(2)}</p>
            <p className="text-[9px] text-muted-foreground">Total</p>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-border/40 text-[10px] text-muted-foreground">
          Placed {order.created_date ? format(new Date(order.created_date), 'dd MMM yyyy, h:mm a') : '–'}
        </div>
      </Card>

      {/* Review section */}
      {order.status === 'delivered' && !hasReview && (
        <Card className="p-4 rounded-2xl glass-card border-amber-200 bg-amber-50/50">
          <div className="flex items-center gap-2 mb-2">
            <Star className="w-4 h-4 text-amber-500" />
            <p className="text-sm font-semibold">Rate Your Order</p>
          </div>
          <p className="text-xs text-muted-foreground mb-3">How was your experience with {farm?.name}?</p>
          {!showReview ? (
            <Button onClick={() => setShowReview(true)} className="w-full h-9 rounded-xl text-sm font-semibold gradient-gold text-white border-0">
              Write a Review
            </Button>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">Overall</p>
                <StarRating value={rating} onChange={setRating} />
              </div>
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">Quality</p>
                <StarRating value={qualityRating} onChange={setQualityRating} size="sm" />
              </div>
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">Delivery</p>
                <StarRating value={deliveryRating} onChange={setDeliveryRating} size="sm" />
              </div>
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">Communication</p>
                <StarRating value={commRating} onChange={setCommRating} size="sm" />
              </div>
              <Textarea value={reviewText} onChange={e => setReviewText(e.target.value)}
                placeholder="Share your experience..." className="rounded-xl text-sm" rows={3} />
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setShowReview(false)} className="flex-1 rounded-xl h-9 text-sm">Cancel</Button>
                <Button onClick={handleReview} disabled={submitReview.isPending} className="flex-1 rounded-xl h-9 text-sm gradient-green text-white border-0">
                  {submitReview.isPending ? 'Submitting...' : 'Submit Review'}
                </Button>
              </div>
            </motion.div>
          )}
        </Card>
      )}

      {/* Existing review */}
      {hasReview && reviews[0] && (
        <Card className="p-4 rounded-2xl glass-card">
          <p className="text-xs font-semibold mb-2 flex items-center gap-1"><Star className="w-3.5 h-3.5 text-amber-400" />Your Review</p>
          <div className="flex gap-1 mb-1">
            {[1,2,3,4,5].map(s => <Star key={s} className={`w-3.5 h-3.5 ${s <= reviews[0].rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`} />)}
          </div>
          {reviews[0].review_text && <p className="text-xs text-muted-foreground italic">"{reviews[0].review_text}"</p>}
        </Card>
      )}
    </div>
  );
}