import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bell, ChevronRight, BadgeCheck, MapPin, Tag } from 'lucide-react';
import PartnerFarms from '@/components/buyer/PartnerFarms';
import { greetUser } from '@/lib/greeting';

export default function BuyerDashboard() {
  const { user } = useAuth();

  const [searchParams] = useSearchParams();

  const { data: raw, isLoading } = useQuery({
    queryKey: ['catalog', 'dashboard'],
    queryFn: () => base44.entities.Harvest.filter(
      { status: 'Approved' },
      { sort: '-created_date', limit: 6 }
    ),
    refetchInterval: 20000,
  });

  const batches = Array.isArray(raw) ? raw : (raw?.items ?? []);

  const { data: unreadNotifications = [] } = useQuery({
    queryKey: ['unread-notifications', user?.id],
    queryFn: () => base44.entities.Notification.filter(
      { user_id: user?.id, read: false, dismissed: false },
      { sort: '-created_date', limit: 20 }
    ),
    enabled: !!user?.id,
  });

  const location = user?.location || user?.company_name || 'Malaysia';
  const unreadCount = unreadNotifications.length;

  // Tab shortcuts resolve to their dedicated buyer routes.
  const tab = searchParams.get('tab');
  if (tab === 'catalog') {
    return <Navigate to="/buyer/catalog" replace />;
  }
  if (tab === 'farms') {
    return <Navigate to="/buyer/farms" replace />;
  }

  return (
    <div className="w-full max-w-full overflow-x-hidden px-4 box-border space-y-5 sm:px-0 lg:max-w-5xl lg:mx-auto">

      {/* ── Welcome ──────────────────────────────────────────── */}
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="w-full min-w-0">
        <h1 className="text-xl sm:text-2xl font-display font-bold text-foreground break-words">
          {greetUser(user, 'Buyer')}
        </h1>
        <p className="text-[11px] font-bold text-primary mt-1">PineGrow AgriTech</p>
        <p className="text-xs text-muted-foreground flex items-start gap-1 mt-0.5 min-w-0">
          <MapPin className="w-3 h-3 flex-shrink-0 mt-0.5" />
          <span className="break-words">{location}</span>
        </p>
      </motion.div>

      {/* ── Notifications ────────────────────────────────────── */}
      {unreadCount > 0 && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <Link to="/buyer/notifications">
            <div className="w-full min-w-0 gradient-gold rounded-2xl p-4 text-accent-foreground cursor-pointer hover:opacity-90 transition-opacity">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 bg-white/20 rounded-lg">
                  <Bell className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold">
                    You have {unreadCount} new notification{unreadCount > 1 ? 's' : ''}
                  </p>
                  <p className="text-xs opacity-90">Traceability updates awaiting your attention</p>
                </div>
                <ChevronRight className="w-4 h-4 flex-shrink-0" />
              </div>
            </div>
          </Link>
        </motion.div>
      )}

      {/* ── Indicative price ─────────────────────────────────── */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 }}>
        <div className="w-full min-w-0 gradient-pine rounded-2xl p-5 text-white relative overflow-hidden">
          <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/5 rounded-full" />
          <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-white/60 mb-1">
            Indicative Farmgate Price
          </p>
          <p className="font-display font-bold text-3xl">RM 3.00 <span className="text-sm font-normal text-white/70">/ kg</span></p>
          <p className="text-xs text-white/65 mt-1.5">
            Fixed reference price for verified Grade A batches
          </p>
        </div>
      </motion.div>

      {/* ── Partner farms + verified batches ─────────────────── */}
      <div className="grid gap-5 lg:grid-cols-2 lg:items-start w-full min-w-0">
        <PartnerFarms limit={2} showViewAll />

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="w-full min-w-0"
        >
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display font-bold text-base text-foreground">Verified Batches</h2>
          <Link to="/buyer/catalog" className="text-xs text-primary font-semibold">View catalog</Link>
        </div>

        {isLoading ? (
          <div className="flex flex-col gap-3.5 sm:grid sm:gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 rounded-2xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : batches.length === 0 ? (
          <div className="bg-white rounded-2xl border border-border/60 shadow-premium p-6 text-center">
            <p className="text-xs text-muted-foreground">
              No verified batches published yet.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3.5 sm:grid sm:gap-4">
            {batches.map((b) => (
              <Link key={b.id} to={`/batch/${b.batch_code}`}>
                <div className="w-full min-w-0 bg-white rounded-2xl border border-border/60 shadow-premium p-4 flex items-center gap-3 hover:border-primary/20 transition-colors">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-100 to-amber-200 flex items-center justify-center flex-shrink-0 text-2xl">
                    🍍
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-mono text-xs font-bold break-all leading-snug">{b.batch_code}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-accent text-accent-foreground">
                        {b.variety}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 inline-flex items-center gap-1">
                        <BadgeCheck className="w-3 h-3" /> {b.quality_grade || 'Grade A'}
                      </span>
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1">
                      <Tag className="w-3 h-3" /> RM {Number(b.price_per_kg ?? 3).toFixed(2)} / kg
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                </div>
              </Link>
            ))}
          </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}