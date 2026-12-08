import React, { useState, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Camera, Keyboard, ScanLine, Clock, CheckCircle2, XCircle, Trash2, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { format } from 'date-fns';
import QRScannerCamera from '@/components/scanner/QRScannerCamera';
import BackButton from '@/components/shared/BackButton';
import { extractBatchCode, findHarvestByBatchCode } from '@/lib/passport';

export default function QRScanner() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [mode, setMode] = useState('choice'); // choice | camera | manual
  const [manualCode, setManualCode] = useState('');
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');

  const { data: history = [] } = useQuery({
    queryKey: ['scan-history', user?.id],
    queryFn: () => base44.entities.ScanHistory.filter({ user_id: user.id }, '-created_date', 20),
    enabled: !!user?.id,
  });

  const saveScan = async (batchCode, batch, method) => {
    if (!user?.id) return;
    await base44.entities.ScanHistory.create({
      user_id: user.id,
      batch_code: batchCode,
      batch_id: batch?.id || '',
      farm_name: batch?.farm_name || '',
      variety: batch?.variety || '',
      scan_method: method,
      verified: !!batch,
    });
    queryClient.invalidateQueries({ queryKey: ['scan-history', user.id] });
  };

  const lookupAndNavigate = useCallback(async (rawCode, method = 'camera') => {
    // Accepts a raw PG-… code, a passport URL (?batch=… or /batch/…) or a JSON QR payload.
    const batchCode = extractBatchCode(rawCode);

    if (!/^PG-/i.test(batchCode)) {
      setError('Scan or type a PineGrow batch code, e.g. PG-MD2-261022-B15-001.');
      return;
    }

    setSearching(true);
    setError('');
    setMode('choice');

    try {
      // Same tolerant resolver the Scan History rows use, so casing never blocks a scan.
      const found = await findHarvestByBatchCode(batchCode);
      const canonical = found?.batch_code || batchCode;

      await saveScan(canonical, found, method);

      toast.success(`Batch ${canonical} scanned`);
      // Opens the complete Batch Passport, exactly like tapping a Scan History row.
      navigate(`/batch/${encodeURIComponent(canonical)}`);
    } finally {
      setSearching(false);
    }
  }, [navigate, user]);

  const handleCameraScan = useCallback((decoded) => {
    lookupAndNavigate(decoded, 'camera');
  }, [lookupAndNavigate]);

  const clearHistory = async () => {
    await Promise.all(history.map(h => base44.entities.ScanHistory.delete(h.id)));
    queryClient.invalidateQueries({ queryKey: ['scan-history', user.id] });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <BackButton fallback="/" />
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-display font-bold">Scan &amp; Verify</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Verify pineapple batch traceability</p>
        </div>
      </div>

      {/* Choice */}
      {mode === 'choice' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 gap-3">
          <Card className="p-5 rounded-2xl glass-card text-center cursor-pointer hover:shadow-md transition-all active:scale-[0.97]"
            onClick={() => { setError(''); setMode('camera'); }}>
            <div className="w-14 h-14 mx-auto rounded-2xl gradient-green flex items-center justify-center mb-3">
              <Camera className="w-6 h-6 text-white" />
            </div>
            <p className="font-semibold text-sm">Camera</p>
            <p className="text-[10px] text-muted-foreground mt-1">Point at QR label</p>
          </Card>

          <Card className="p-5 rounded-2xl glass-card text-center cursor-pointer hover:shadow-md transition-all active:scale-[0.97]"
            onClick={() => { setError(''); setMode('manual'); }}>
            <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500 flex items-center justify-center mb-3">
              <Keyboard className="w-6 h-6 text-white" />
            </div>
            <p className="font-semibold text-sm">Enter Code</p>
            <p className="text-[10px] text-muted-foreground mt-1">Type batch code</p>
          </Card>
        </motion.div>
      )}

      {/* Camera scanner */}
      <AnimatePresence>
        {mode === 'camera' && (
          <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="space-y-3">
            <QRScannerCamera onScan={handleCameraScan} onClose={() => setMode('choice')} />
            <p className="text-center text-xs text-muted-foreground">Or enter batch code manually below</p>
            <div className="flex gap-2">
              <Input value={manualCode} onChange={e => setManualCode(e.target.value)}
                placeholder="e.g. PG-MD2-2027-001"
                className="rounded-xl h-10 text-sm"
                onKeyDown={e => e.key === 'Enter' && manualCode.trim() && lookupAndNavigate(manualCode, 'manual')} />
              <button onClick={() => manualCode.trim() && lookupAndNavigate(manualCode, 'manual')}
                disabled={searching || !manualCode.trim()}
                className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-semibold disabled:opacity-50">
                {searching ? '...' : 'Go'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Manual entry */}
      {mode === 'manual' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          <Card className="p-5 rounded-2xl glass-card space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
                <ScanLine className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-sm">Enter Batch Code</p>
                <p className="text-xs text-muted-foreground">Printed on the pineapple label</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Input value={manualCode} onChange={e => setManualCode(e.target.value)}
                placeholder="e.g. PG-MD2-2027-001"
                className="rounded-xl h-11 text-sm font-mono"
                onKeyDown={e => e.key === 'Enter' && manualCode.trim() && lookupAndNavigate(manualCode, 'manual')} />
              <button onClick={() => lookupAndNavigate(manualCode, 'manual')}
                disabled={searching || !manualCode.trim()}
                className="px-5 py-2 bg-primary text-white rounded-xl text-sm font-semibold disabled:opacity-50">
                {searching ? '...' : 'Search'}
              </button>
            </div>
            <button onClick={() => setMode('choice')} className="text-xs text-muted-foreground hover:text-foreground w-full text-center">← Back</button>
          </Card>
        </motion.div>
      )}

      {/* Error */}
      {error && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Card className="p-3 rounded-xl bg-red-50 border-red-200 flex items-center gap-2">
            <XCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
            <p className="text-xs text-red-700">{error}</p>
          </Card>
        </motion.div>
      )}

      {/* Scan History */}
      {history.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <p className="font-semibold text-sm flex items-center gap-2">
              <Clock className="w-4 h-4 text-muted-foreground" /> Scan History
            </p>
            <button onClick={clearHistory} className="text-[11px] text-muted-foreground flex items-center gap-1 hover:text-destructive transition-colors">
              <Trash2 className="w-3 h-3" /> Clear
            </button>
          </div>
          <div className="space-y-2">
            {history.map((h, i) => (
              <motion.div key={h.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}>
                <button className="w-full" onClick={() => navigate(`/batch/${encodeURIComponent(h.batch_code)}`)}>
                  <Card className="p-3 rounded-xl glass-card flex items-center gap-3 hover:shadow-md transition-all active:scale-[0.98] text-left">
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 bg-green-100">
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-mono font-semibold text-xs">{h.batch_code}</p>
                      <p className="text-[10px] font-semibold text-emerald-700 mt-0.5">
                        {h.verified ? 'Scanned · Verified' : 'Scanned · Available'}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">
                        {h.farm_name || '–'} · {h.variety || '–'} · {h.scan_method}
                      </p>
                    </div>
                    <div className="flex-shrink-0 text-right">
                      <p className="text-[10px] text-muted-foreground">
                        {h.created_date ? format(new Date(h.created_date), 'dd MMM') : ''}
                      </p>
                      <ChevronRight className="w-3.5 h-3.5 text-muted-foreground ml-auto mt-0.5" />
                    </div>
                  </Card>
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}