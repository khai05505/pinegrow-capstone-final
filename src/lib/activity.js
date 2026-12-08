import { base44 } from '@/api/base44Client';
import { queryClientInstance } from '@/lib/query-client';

export const ACTIVITY_GROUPS = [
  { key: 'recent', label: 'Recent' },
  { key: 'week', label: 'One Week Ago' },
  { key: 'long', label: 'A Long Time Ago' },
];

export const ACTIVITY_MAX_DAYS = 90;
export const ACTIVITY_LIMIT = 10;
export const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Recent (0–6 days) → One Week Ago (7–14 days) → A Long Time Ago (15–90 days).
 * Returns null for anything older than 3 months, which expires it from the feed.
 */
export const activityGroupFor = (days) => {
  if (days < 7) return 'recent';
  if (days < 15) return 'week';
  if (days <= ACTIVITY_MAX_DAYS) return 'long';
  return null;
};

/**
 * Records a buyer action for the Activity clock. Buyers only — farmers and
 * anonymous visitors are ignored — and it never blocks the page it happens on.
 */
export async function logBuyerActivity(event) {
  try {
    const me = await base44.auth.me();
    if (!me?.id || me.user_role !== 'buyer') return;

    await base44.entities.BuyerActivity.create({ user_id: me.id, ...event });
    queryClientInstance.invalidateQueries({ queryKey: ['buyer-activity'] });
  } catch {
    /* activity logging is best-effort and must never break the page */
  }
}