const HEADERS = [
  'ID',
  'Batch_Code',
  'Farm_Name',
  'Plot_Number',
  'Variety',
  'Planting_Date',
  'Harvest_Date',
  'Brix_Value',
  'Weight_kg',
  'Price_per_kg (RM)',
  'Quality_Grade',
  'Status',
];

const cell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;

/** Download all harvest records as a UTF-8 CSV / Excel-compatible file. */
export function exportHarvestsCsv(harvests = [], filename = 'pinegrow-harvests.csv') {
  const rows = harvests.map((h) => [
    h.id,
    h.batch_code || '',
    h.farm_name || '',
    h.plot_number || '',
    h.variety || '',
    h.planting_date || '',
    h.harvest_date || '',
    h.brix_value ?? '',
    h.weight_kg ?? '',
    h.price_per_kg ?? 3,
    h.quality_grade || '',
    h.status || '',
  ]);

  const csv = [HEADERS, ...rows].map((row) => row.map(cell).join(',')).join('\r\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}