import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import ReviewCard from '@/components/shared/ReviewCard';
import { ArrowLeft, Star, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

export default function BuyerReviews() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [sortBy, setSortBy] = useState('recent');

  // Fetch all reviews written by this buyer
  const { data: reviews = [] } = useQuery({
    queryKey: ['my-reviews', user?.id],
    queryFn: () => base44.entities.OrderReview.filter({ reviewer_id: user?.id }, '-created_date', 100),
    enabled: !!user?.id,
  });

  // Fetch all purchases for context
  const { data: purchases = [] } = useQuery({
    queryKey: ['my-purchases', user?.id],
    queryFn: () => base44.entities.Purchase.filter({ buyer_id: user?.id }, '-created_date', 100),
    enabled: !!user?.id,
  });

  const deliveredOrders = purchases.filter(p => p.status === 'delivered').length;
  const avgRating = reviews.length > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : 0;

  // Sort reviews
  const sortedReviews = [...reviews].sort((a, b) => {
    if (sortBy === 'recent') return new Date(b.created_date) - new Date(a.created_date);
    if (sortBy === 'rating-high') return b.rating - a.rating;
    if (sortBy === 'rating-low') return a.rating - b.rating;
    return 0;
  });

  return (
    <div className="space-y-4 pb-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="rounded-xl" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-display font-bold">My Reviews</h1>
          <p className="text-xs text-muted-foreground mt-0.5">{reviews.length} reviews written</p>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 gap-3">
        <Card className="p-4 rounded-2xl glass-card text-center">
          <p className="text-xs text-muted-foreground mb-1">Average Rating</p>
          <div className="flex items-center justify-center gap-1 mb-1">
            {[1, 2, 3, 4, 5].map(s => (
              <Star
                key={s}
                className={`w-4 h-4 ${s <= Math.round(avgRating) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`}
              />
            ))}
          </div>
          <p className="text-lg font-display font-bold text-primary">{avgRating}</p>
        </Card>
        <Card className="p-4 rounded-2xl glass-card text-center">
          <p className="text-xs text-muted-foreground mb-1">Delivered Orders</p>
          <p className="text-lg font-display font-bold text-primary">{deliveredOrders}</p>
          <p className="text-[10px] text-muted-foreground mt-1">{reviews.length} reviewed</p>
        </Card>
      </motion.div>

      {/* Sort Controls */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-1.5 overflow-x-auto pb-1">
        {['recent', 'rating-high', 'rating-low'].map(sort => (
          <button
            key={sort}
            onClick={() => setSortBy(sort)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
              sortBy === sort ? 'bg-primary text-white' : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            {sort === 'recent' ? 'Most Recent' : sort === 'rating-high' ? '⭐ Highest First' : '⭐ Lowest First'}
          </button>
        ))}
      </motion.div>

      {/* Reviews List */}
      {reviews.length === 0 ? (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="p-10 rounded-2xl glass-card text-center">
            <MessageCircle className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">No reviews yet</p>
            <p className="text-xs text-muted-foreground mt-1">Leave reviews on delivered orders to help other buyers</p>
            <button
              onClick={() => navigate('/buyer/orders')}
              className="mt-4 text-xs font-semibold text-primary hover:opacity-80 transition-opacity"
            >
              Go to Orders →
            </button>
          </Card>
        </motion.div>
      ) : (
        <div className="space-y-3">
          {sortedReviews.map((review, i) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <ReviewCard review={review} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}