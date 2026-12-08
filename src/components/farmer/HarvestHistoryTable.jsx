import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { History, Download, Pencil, Trash2, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { exportHarvestsCsv } from '@/lib/csv';
import HarvestEditModal from '@/components/farmer/HarvestEditModal';

const PREVIEW_COUNT = 6;
const pageItems = (raw) => (Array.isArray(raw) ? raw : raw?.items ?? []);

const rm = (value) =>
  `RM ${Number(value || 0).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function HarvestHistoryTable() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showAll, setShowAll] = useState(false);
  const [editing, setEditing] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const { data: raw, isLoading } = useQuery({
    queryKey: ['harvests', user?.id],
    queryFn: () => base44.entities.Harvest.filter({ farmer_id: user?.id }, { sort: '-created_date', limit: 500 }),
    enabled: !!user?.id,
  });

  const harvests = pageItems(raw);
  const visible = showAll ? harvests : harvests.slice(0, PREVIEW_COUNT);

  // Export always writes every harvest record in the database, never just the visible rows.
  const exportAll = async () => {
    setExporting(true);
    try {
      const all = pageItems(
        await base44.entities.Harvest.filter(
          { farmer_id: user?.id },
          { sort: '-created_date', limit: 1000 }
        )
      );
      exportHarvestsCsv(all, 'pinegrow-harvest-history.csv');
    } catch (error) {
      toast.error('Could not export harvest records');
    } finally {
      setExporting(false);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete?.id) return;
    setDeleting(true);
    try {
      await base44.entities.Harvest.delete(pendingDelete.id);
      queryClient.invalidateQueries({ queryKey: ['harvests'] });
      queryClient.invalidateQueries({ queryKey: ['harvest-stats'] });
      queryClient.invalidateQueries({ queryKey: ['catalog'] });
      toast.success('Harvest deleted');
      setPendingDelete(null);
    } catch (error) {
      toast.error('Could not delete this harvest');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Card className="rounded-2xl glass-card p-4">
      <div className="flex items-start justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
            <History className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h2 className="font-display font-bold text-base">Harvest History</h2>
            <p className="text-[10px] text-muted-foreground">Green = Approved · Red = Rejected</p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={exportAll}
          disabled={exporting}
          className="rounded-xl font-semibold flex-shrink-0"
        >
          {exporting ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <Download className="w-3.5 h-3.5 mr-1.5" />}
          Export CSV / Excel
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
        </div>
      ) : harvests.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-8">
          No harvests recorded yet.
        </p>
      ) : (
        <>
          <div className="overflow-x-auto -mx-4 px-4">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="text-left text-[10px] uppercase tracking-wide text-muted-foreground border-b border-border/50">
                  <th className="pb-2 font-semibold">Harvest Date</th>
                  <th className="pb-2 font-semibold">Farm</th>
                  <th className="pb-2 font-semibold">Variety</th>
                  <th className="pb-2 font-semibold">Plot</th>
                  <th className="pb-2 font-semibold">Brix</th>
                  <th className="pb-2 font-semibold">Weight</th>
                  <th className="pb-2 font-semibold">Est. Value</th>
                  <th className="pb-2 font-semibold">Batch Code</th>
                  <th className="pb-2 font-semibold">Status</th>
                  <th className="pb-2 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((h) => {
                  const approved = h.status === 'Approved';
                  return (
                    <tr
                      key={h.id}
                      className={`border-b border-border/30 last:border-0 ${approved ? 'bg-emerald-50/70' : 'bg-red-50/70'}`}
                    >
                      <td className="py-2.5 pr-3 whitespace-nowrap text-xs text-muted-foreground">
                        {h.harvest_date ? format(new Date(`${h.harvest_date}T00:00:00`), 'dd MMM yyyy') : '—'}
                      </td>
                      <td className="py-2.5 pr-3 text-xs text-muted-foreground max-w-[150px] truncate">{h.farm_name || '—'}</td>
                      <td className="py-2.5 pr-3 font-medium">{h.variety || '—'}</td>
                      <td className="py-2.5 pr-3 text-muted-foreground">{h.plot_number || '—'}</td>
                      <td className="py-2.5 pr-3">{h.brix_value ?? '—'}</td>
                      <td className="py-2.5 pr-3">{h.weight_kg != null ? `${h.weight_kg} kg` : '—'}</td>
                      <td className="py-2.5 pr-3 whitespace-nowrap">
                        {approved ? rm((h.weight_kg || 0) * (h.price_per_kg ?? 3)) : '—'}
                      </td>
                      <td className="py-2.5 pr-3">
                        {h.batch_code ? (
                          <span className="font-mono text-[11px] font-semibold text-emerald-800">{h.batch_code}</span>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="py-2.5 pr-3">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          approved ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {h.status || '—'}
                        </span>
                      </td>
                      <td className="py-2.5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setEditing(h)}
                            aria-label={`Edit harvest ${h.batch_code || h.plot_number || ''}`}
                            className="w-9 h-9 rounded-lg flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-muted transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setPendingDelete(h)}
                            aria-label={`Delete harvest ${h.batch_code || h.plot_number || ''}`}
                            className="w-9 h-9 rounded-lg flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {harvests.length > PREVIEW_COUNT && (
            <Button
              variant="outline"
              onClick={() => setShowAll((prev) => !prev)}
              className="w-full mt-3 h-11 rounded-xl font-semibold text-xs"
            >
              {showAll ? (
                <>Show fewer records <ChevronUp className="w-3.5 h-3.5 ml-1.5" /></>
              ) : (
                <>View all history ({harvests.length}) <ChevronDown className="w-3.5 h-3.5 ml-1.5" /></>
              )}
            </Button>
          )}
        </>
      )}

      <HarvestEditModal
        harvest={editing}
        open={!!editing}
        onOpenChange={(open) => !open && setEditing(null)}
      />

      <AlertDialog open={!!pendingDelete} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <AlertDialogContent className="w-[90vw] max-w-sm rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this harvest?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingDelete?.batch_code
                ? `Batch ${pendingDelete.batch_code} will be removed from your records and the buyer catalog.`
                : 'This harvest record will be permanently removed.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl" disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); confirmDelete(); }}
              disabled={deleting}
              className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? 'Deleting…' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}