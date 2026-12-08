// Shared helpers for batch QR codes and public traceability passports.

import { base44 } from '@/api/base44Client';

/** Current app origin — QR deep links must resolve on the live host, never a hardcoded one. */
export const appOrigin = () =>
  typeof window !== 'undefined' ? window.location.origin : 'https://pinegrow.base44.app';

/**
 * Public passport link. The root query parameter is the QR-safe form:
 * it always lands on index.html, so external scanners never hit "App not found".
 */
export const passportUrl = (batchCode) =>
  `${appOrigin()}/?batch=${encodeURIComponent(batchCode)}`;

export const buildQrUrl = (batchCode, size = 400) =>
  `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(passportUrl(batchCode))}`;

/**
 * Extracts a `PG-…` batch code from a raw code, a passport URL
 * (`https://…/?batch=PG-…` or `https://…/batch/PG-…`) or a JSON QR payload.
 */
export const extractBatchCode = (value) => {
  if (!value) return '';
  let text = String(value).trim();

  try {
    const parsed = JSON.parse(text);
    if (parsed?.batch_code) text = String(parsed.batch_code).trim();
  } catch {
    /* not a JSON payload */
  }

  try {
    const url = new URL(text);
    const fromQuery = url.searchParams.get('batch');
    if (fromQuery) return fromQuery.trim().toUpperCase();
  } catch {
    /* not a URL */
  }

  const pg = text.match(/PG-[A-Za-z0-9-]+/i);
  if (pg) return pg[0].replace(/-+$/, '').toUpperCase();

  return text.split('/').filter(Boolean).pop()?.split('?')[0].trim() || '';
};

const pageItems = (res) => (Array.isArray(res) ? res : res?.items ?? []);
const normalizeCode = (code) => String(code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Resolves a harvest by batch code with tolerance for whitespace, casing and
 * malformed segments: case-insensitive exact match → normalized match → parsed PG code match.
 * Shared by the public passport and the QR scanner so both resolve identically.
 */
export async function findHarvestByBatchCode(code) {
  const clean = String(code || '').trim();
  if (!clean) return null;

  const exact = pageItems(
    await base44.entities.Harvest.filter(
      { batch_code: { $regex: `^${escapeRegex(clean)}$`, $options: 'i' } },
      { limit: 1 }
    )
  );
  if (exact[0]) return exact[0];

  const all = pageItems(await base44.entities.Harvest.filter({}, { limit: 300 }));
  const target = normalizeCode(clean);
  const normalized = all.find((h) => normalizeCode(h.batch_code) === target);
  if (normalized) return normalized;

  // Smart parser fallback: PG-[Variety]-[YYMMDD]-[Plot]-[3-Digit]
  const parts = clean.split('-').map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 5) {
    const [, variety, , plot] = parts;
    const parsed = all.find(
      (h) =>
        String(h.variety || '').toUpperCase() === String(variety || '').toUpperCase() &&
        String(h.plot_number || '').toUpperCase() === String(plot || '').toUpperCase()
    );
    if (parsed) return parsed;
  }

  return null;
}

/** Downloads the QR image to the user's device. */
export async function downloadQrCode(batchCode, qrUrl) {
  const res = await fetch(qrUrl || buildQrUrl(batchCode));
  if (!res.ok) throw new Error('QR download failed');
  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = `${batchCode}-QR.png`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}

/** Native share sheet when available, otherwise copies the passport link. */
export async function sharePassport(batchCode) {
  const url = passportUrl(batchCode);
  if (navigator.share) {
    try {
      await navigator.share({
        title: `Batch ${batchCode}`,
        text: `Pineapple traceability passport for ${batchCode}`,
        url,
      });
      return 'shared';
    } catch (err) {
      return 'cancelled';
    }
  }
  await navigator.clipboard.writeText(url);
  return 'copied';
}