import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { motion } from 'framer-motion';
import { Star, MapPin, CheckCircle2, ThumbsUp, Send } from 'lucide-react';

const FARMS_DATA = [
  {
    id: 'barkath', name: 'Barkath Pineapple', location: 'Kubang Pasu, Kedah', certified: true,
    rating: 4.8, total_reviews: 24,
    reviews: [
      { id: 1, author: 'Ahmad Razif', date: 'Jun 2026', rating: 5, text: 'Excellent quality MD2! Very sweet, Brix above 14. Will order again.', helpful: 8 },
      { id: 2, author: 'Siti Norzahra', date: 'May 2026', rating: 5, text: 'Super fresh and well-packaged. Arrived on time. Highly recommended.', helpful: 5 },
      { id: 3, author: 'Khairul Anuar', date: 'Apr 2026', rating: 4, text: 'Good produce. Some fruits smaller than expected but taste was great.', helpful: 3 },
    ]
  },
  {
    id: 'tanah-merah', name: 'Tanah Merah Agro', location: 'Tanah Merah, Kelantan', certified: true,
    rating: 4.5, total_reviews: 12,
    reviews: [
      { id: 4, author: 'Lee Wei Keat', date: 'Jun 2026', rating: 5, text: 'Consistent quality every time. Maspine variety is underrated!', helpful: 6 },
      { id: 5, author: 'Nurul Hidayah', date: 'May 2026', rating: 4, text: 'Good service, prompt delivery. Packaging could be improved.', helpful: 2 },
    ]
  },
];

const Stars = ({ rating, size = 'sm' }) => (
  <div className="flex gap-0.5">
    {[1, 2, 3, 4, 5].map(s => (
      <Star key={s} className={`${size === 'sm' ? 'w-3 h-3' : 'w-4 h-4'} ${s <= rating ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground'}`} />
    ))}
  </div>
);

export default function FarmReviews() {
  const [selectedFarm, setSelectedFarm] = useState('barkath');
  const [newReview, setNewReview] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const farm = FARMS_DATA.find(f => f.id === selectedFarm);

  const handleSubmit = () => {
    if (newReview.trim()) { setSubmitted(true); setNewReview(''); }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-display font-bold">Farm Reviews</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Community feedback on verified farms</p>
      </div>

      {/* Farm selector */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {FARMS_DATA.map(f => (
          <button key={f.id} onClick={() => setSelectedFarm(f.id)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${selectedFarm === f.id ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>
            {f.name.split(' ')[0]}
          </button>
        ))}
      </div>

      {farm && (
        <>
          {/* Farm summary */}
          <Card className="p-4 rounded-2xl glass-card">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-xl gradient-green flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                {farm.name[0]}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="font-semibold">{farm.name}</p>
                  {farm.certified && <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />}
                </div>
                <p className="text-[10px] text-muted-foreground flex items-center gap-0.5 mt-0.5">
                  <MapPin className="w-2.5 h-2.5" />{farm.location}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <Stars rating={Math.round(farm.rating)} size="md" />
                  <span className="font-display font-bold text-lg">{farm.rating}</span>
                  <span className="text-xs text-muted-foreground">({farm.total_reviews} reviews)</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Write review */}
          <Card className="p-4 rounded-2xl glass-card space-y-3">
            <p className="font-semibold text-sm">Write a Review</p>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map(s => (
                <button key={s} onMouseEnter={() => setHoverRating(s)} onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setNewRating(s)}>
                  <Star className={`w-6 h-6 transition-colors ${s <= (hoverRating || newRating) ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground'}`} />
                </button>
              ))}
            </div>
            <Textarea value={newReview} onChange={e => setNewReview(e.target.value)}
              placeholder="Share your experience with this farm..."
              className="rounded-xl bg-muted/50 border-border/50 resize-none text-xs" rows={3} />
            {submitted && (
              <p className="text-xs text-green-600 font-medium">✓ Review submitted, thank you!</p>
            )}
            <button onClick={handleSubmit}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-xs font-semibold">
              <Send className="w-3.5 h-3.5" /> Submit Review
            </button>
          </Card>

          {/* Reviews list */}
          <div className="space-y-3">
            {farm.reviews.map((r, i) => (
              <motion.div key={r.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                <Card className="p-4 rounded-2xl glass-card">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="text-xs font-semibold">{r.author}</p>
                      <p className="text-[10px] text-muted-foreground">{r.date}</p>
                    </div>
                    <Stars rating={r.rating} />
                  </div>
                  <p className="text-xs text-foreground leading-relaxed">{r.text}</p>
                  <button className="flex items-center gap-1 mt-2 text-[10px] text-muted-foreground hover:text-foreground transition-colors">
                    <ThumbsUp className="w-3 h-3" /> Helpful ({r.helpful})
                  </button>
                </Card>
              </motion.div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}