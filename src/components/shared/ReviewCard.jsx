import React from 'react';
import { Star, User } from 'lucide-react';
import { format } from 'date-fns';

export default function ReviewCard({ review }) {
  if (!review) return null;

  return (
    <div className="bg-white rounded-2xl border border-border/60 shadow-sm p-4">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <User className="w-4 h-4 text-primary" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">{review.reviewer_name || 'Anonymous'}</p>
            <p className="text-xs text-muted-foreground">
              {review.created_date ? format(new Date(review.created_date), 'dd MMM yyyy') : 'Recently'}
            </p>
          </div>
        </div>
        <div className="flex gap-1 flex-shrink-0">
          {[1, 2, 3, 4, 5].map(s => (
            <Star
              key={s}
              className={`w-3.5 h-3.5 ${s <= review.rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`}
            />
          ))}
        </div>
      </div>

      {review.review_text && (
        <p className="text-sm text-muted-foreground leading-relaxed mb-3">"{review.review_text}"</p>
      )}

      {/* Detailed ratings */}
      <div className="grid grid-cols-3 gap-2 text-[10px]">
        {review.quality_rating && (
          <div className="bg-muted/40 rounded-lg p-2">
            <p className="text-muted-foreground mb-0.5">Quality</p>
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map(s => (
                <div
                  key={s}
                  className={`h-1.5 flex-1 rounded-sm ${s <= review.quality_rating ? 'bg-emerald-400' : 'bg-muted'}`}
                />
              ))}
            </div>
          </div>
        )}
        {review.delivery_rating && (
          <div className="bg-muted/40 rounded-lg p-2">
            <p className="text-muted-foreground mb-0.5">Delivery</p>
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map(s => (
                <div
                  key={s}
                  className={`h-1.5 flex-1 rounded-sm ${s <= review.delivery_rating ? 'bg-blue-400' : 'bg-muted'}`}
                />
              ))}
            </div>
          </div>
        )}
        {review.communication_rating && (
          <div className="bg-muted/40 rounded-lg p-2">
            <p className="text-muted-foreground mb-0.5">Communication</p>
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map(s => (
                <div
                  key={s}
                  className={`h-1.5 flex-1 rounded-sm ${s <= review.communication_rating ? 'bg-purple-400' : 'bg-muted'}`}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}