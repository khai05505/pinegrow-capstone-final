import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';
import {
  Download, FileSpreadsheet, FileText, RefreshCw,
  CheckCircle2, Cloud, CloudOff, TableProperties, Loader2
} from 'lucide-react';
import { format } from 'date-fns';

function buildRows(batches, farms, harvests) {
  const farmMap = Object.fromEntries(farms.map(f => [f.id, f]));
  const harvestMap = Object.fromEntries(harvests.map(h => [h.batch_id, h]));

  return batches.map(b => {
    const farm = farmMap[b.farm_id] || {};
    const harvest = harvestMap[b.id] || {};
    return {
      'Batch Code':       b.batch_code || '',
      'Farm Name':        farm.name || '',
      'Location':         farm.location || '',
      'Variety':          b.variety?.replace(/_/g, ' ') || '',
      'Status':           b.status?.replace(/_/g, ' ') || '',
      'Planting Date':    b.planting_date || '',
      'Expected Harvest': b.expected_harvest_date || '',
      'Area (ha)':        b.area_hectares || '',
      'Plant Count':      b.plant_count || '',
      'Harvest Date':     harvest.harvest_date || '',
      'Weight (kg)':      harvest.weight_kg || b.total_weight_kg || '',
      'Quality Grade':    harvest.quality_grade?.replace(/_/g, ' ') || '',
      'Brix Level':       harvest.brix_level || '',
      'Price/kg (RM)':    b.price_per_kg || '',
      'Total Value (RM)': b.price_per_kg && (harvest.weight_kg || b.total_weight_kg)
                            ? (b.price_per_kg * (harvest.weight_kg || b.total_weight_kg)).toFixed(2)
                            : '',
      'Certification':    farm.certification?.replace(/_/g, ' ') || '',
      'Notes':            b.notes || '',
    };
  });
}

export default function DataExport() {
  const { user } = useAuth();
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(null);

  const { data: farms = [] } = useQuery({
    queryKey: ['my-farms-export', user?.id],
    queryFn: () => base44.entities.Farm.filter({ created_by_id: user.id }),
    enabled: !!user?.id,
  });

  const farmIds = farms.map(f => f.id);

  const { data: batches = [], isLoading: loadingBatches } = useQuery({
    queryKey: ['batches-export', farmIds.join(',')],
    queryFn: () => base44.entities.PlantingBatch.list('-created_date', 500),
    enabled: farmIds.length > 0,
    select: data => data.filter(b => farmIds.includes(b.farm_id)),
  });

  const { data: harvests = [], isLoading: loadingHarvests } = useQuery({
    queryKey: ['harvests-export'],
    queryFn: () => base44.entities.HarvestRecord.list('-created_date', 500),
    enabled: farmIds.length > 0,
    select: data => data.filter(h => farmIds.includes(h.farm_id)),
  });

  const isLoading = loadingBatches || loadingHarvests;
  const rows = buildRows(batches, farms, harvests);
  const harvestedRows = rows.filter(r => r['Harvest Date']);

  const exportCSV = () => {
    const headers = Object.keys(rows[0] || {});
    const csv = [headers.join(','), ...rows.map(r => headers.map(h => `"${r[h]}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `pinegrow-harvest-${format(new Date(), 'yyyy-MM-dd')}.csv`; a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported successfully!');
  };

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(rows);
    // Style header row width
    ws['!cols'] = Object.keys(rows[0] || {}).map(() => ({ wch: 18 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Harvest Batches');

    // Add a summary sheet
    const summary = [
      { Metric: 'Total Batches', Value: batches.length },
      { Metric: 'Harvested Batches', Value: harvestedRows.length },
      { Metric: 'Total Farms', Value: farms.length },
      { Metric: 'Total Weight (kg)', Value: harvests.reduce((s, h) => s + (h.weight_kg || 0), 0) },
      { Metric: 'Export Date', Value: format(new Date(), 'dd MMM yyyy HH:mm') },
    ];
    const ws2 = XLSX.utils.json_to_sheet(summary);
    ws2['!cols'] = [{ wch: 24 }, { wch: 20 }];
    XLSX.utils.book_append_sheet(wb, ws2, 'Summary');

    XLSX.writeFile(wb, `pinegrow-harvest-${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
    toast.success('Excel file exported successfully!');
  };

  const handleManualSync = async () => {
    setSyncing(true);
    await new Promise(r => setTimeout(r, 1200)); // simulate
    setSyncing(false);
    setLastSync(new Date());
    toast.info('Google Sheets sync requires a Builder+ plan. Use CSV/Excel export in the meantime.');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-display font-bold">Data Export & Sync</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Export your harvest data or sync to Google Sheets</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <Card className="p-3 rounded-xl glass-card">
          <p className="text-lg font-display font-bold text-primary">{batches.length}</p>
          <p className="text-[10px] text-muted-foreground">Batches</p>
        </Card>
        <Card className="p-3 rounded-xl glass-card">
          <p className="text-lg font-display font-bold text-amber-500">{harvestedRows.length}</p>
          <p className="text-[10px] text-muted-foreground">Harvested</p>
        </Card>
        <Card className="p-3 rounded-xl glass-card">
          <p className="text-lg font-display font-bold text-green-600">{farms.length}</p>
          <p className="text-[10px] text-muted-foreground">Farms</p>
        </Card>
      </div>

      {/* Google Sheets section */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="p-4 rounded-2xl glass-card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
              <TableProperties className="w-5 h-5 text-green-700" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-sm">Google Sheets Sync</p>
              <p className="text-xs text-muted-foreground">Auto-sync harvest data to your spreadsheet</p>
            </div>
            <Badge className="bg-amber-100 text-amber-700 border-0 text-[10px]">Builder+ Required</Badge>
          </div>

          {/* Connection status */}
          <div className="bg-muted/50 rounded-xl p-3 flex items-center gap-3 mb-4">
            <CloudOff className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <div className="flex-1">
              <p className="text-xs font-medium text-muted-foreground">Not connected</p>
              <p className="text-[10px] text-muted-foreground">Upgrade to Builder+ to connect your Google account</p>
            </div>
          </div>

          {/* Features list */}
          <div className="space-y-2 mb-4">
            {[
              'Connect your personal Google account',
              'Select target spreadsheet',
              'Auto-sync on batch create/update',
              'Manual sync button',
              'Sync status indicator',
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                <div className="w-4 h-4 rounded-full border border-muted-foreground/30 flex items-center justify-center flex-shrink-0">
                  <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40" />
                </div>
                {f}
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleManualSync}
              disabled={syncing}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-dashed border-muted-foreground/30 text-xs text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors disabled:opacity-50"
            >
              {syncing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
              {syncing ? 'Syncing...' : 'Manual Sync'}
            </button>
            <button className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-green-600 text-white text-xs font-semibold opacity-60 cursor-not-allowed">
              <Cloud className="w-3.5 h-3.5" /> Connect Google
            </button>
          </div>

          {lastSync && (
            <p className="text-[10px] text-muted-foreground text-center mt-2 flex items-center justify-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-green-500" />
              Last attempt: {format(lastSync, 'HH:mm dd MMM')}
            </p>
          )}
        </Card>
      </motion.div>

      {/* Export section */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <Card className="p-4 rounded-2xl glass-card space-y-3">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Download className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-sm">Download Export</p>
              <p className="text-xs text-muted-foreground">{rows.length} batches · {farms.length} farms ready</p>
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-6">
              <Loader2 className="w-5 h-5 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {/* CSV */}
              <button
                onClick={exportCSV}
                disabled={rows.length === 0}
                className="flex flex-col items-center gap-2 p-4 rounded-xl bg-blue-50 border border-blue-200 hover:bg-blue-100 transition-colors disabled:opacity-50 active:scale-[0.97]"
              >
                <FileText className="w-7 h-7 text-blue-600" />
                <div>
                  <p className="font-semibold text-sm text-blue-700">Export CSV</p>
                  <p className="text-[10px] text-blue-500">Plain text format</p>
                </div>
              </button>

              {/* Excel */}
              <button
                onClick={exportExcel}
                disabled={rows.length === 0}
                className="flex flex-col items-center gap-2 p-4 rounded-xl bg-green-50 border border-green-200 hover:bg-green-100 transition-colors disabled:opacity-50 active:scale-[0.97]"
              >
                <FileSpreadsheet className="w-7 h-7 text-green-600" />
                <div>
                  <p className="font-semibold text-sm text-green-700">Export Excel</p>
                  <p className="text-[10px] text-green-500">With summary sheet</p>
                </div>
              </button>
            </div>
          )}
        </Card>
      </motion.div>

      {/* Preview table */}
      {rows.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="p-4 rounded-2xl glass-card">
            <p className="font-semibold text-sm mb-3">Data Preview</p>
            <div className="overflow-x-auto -mx-1">
              <table className="w-full text-[11px]">
                <thead>
                  <tr className="border-b border-border">
                    {['Batch Code','Farm Name','Variety','Status','Weight (kg)','Price/kg (RM)','Total Value (RM)'].map(h => (
                      <th key={h} className="text-left pb-2 pr-3 font-semibold text-muted-foreground whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, 8).map((r, i) => (
                    <tr key={i} className="border-b border-border/40 hover:bg-muted/30">
                      <td className="py-1.5 pr-3 font-mono font-semibold text-primary">{r['Batch Code']}</td>
                      <td className="py-1.5 pr-3 whitespace-nowrap">{r['Farm Name']}</td>
                      <td className="py-1.5 pr-3">{r['Variety']}</td>
                      <td className="py-1.5 pr-3 whitespace-nowrap">{r['Status']}</td>
                      <td className="py-1.5 pr-3">{r['Weight (kg)'] || '–'}</td>
                      <td className="py-1.5 pr-3">{r['Price/kg (RM)'] || '–'}</td>
                      <td className="py-1.5 pr-3 font-semibold">{r['Total Value (RM)'] || '–'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {rows.length > 8 && (
                <p className="text-[10px] text-muted-foreground text-center mt-2">+{rows.length - 8} more rows in export</p>
              )}
            </div>
          </Card>
        </motion.div>
      )}
    </div>
  );
}