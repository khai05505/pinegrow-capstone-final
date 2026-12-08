// Quality gate rules shared by harvest entry and harvest editing.

export const DEFAULT_PRICE = 3.0;

export const today = () => new Date().toISOString().split('T')[0];

/** YYMMDD taken straight from the date input string (no timezone drift). */
export const toYyMmDd = (isoDate) => {
  const [y, m, d] = String(isoDate || '').split('-');
  if (!y || !m || !d) return '';
  return `${y.slice(2)}${m}${d}`;
};

/** Approved (Grade A) only when Brix >= 12 and 1.8 kg <= weight <= 2.5 kg. */
export const passesQualityGate = (brix, weight) =>
  brix >= 12 && weight >= 1.8 && weight <= 2.5;

export const buildBatchCode = ({ variety, harvestDate, plot, total }) =>
  `PG-${variety}-${toYyMmDd(harvestDate)}-${plot}-${String((total || 0) + 1).padStart(3, '0')}`;