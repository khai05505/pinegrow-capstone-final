import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bell, BellOff, Phone, X, ChevronDown, ChevronUp, CalendarDays, AlertTriangle } from 'lucide-react';
import { differenceInDays, parseISO, format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import { t } from '@/lib/lang';

function formatMyPhone(raw) {
  // Normalize to Malaysian format: 01X-XXXXXXX or 01X-XXXXXXXX
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('60')) return `+${digits}`;
  if (digits.startsWith('0')) return `+60${digits.slice(1)}`;
  return `+60${digits}`;
}

function validateMyPhone(raw) {
  const digits = raw.replace(/\D/g, '');
  // Malaysian mobile: 01[0-9], 7–8 digits after prefix
  return /^(60|0)1[0-9]\d{7,8}$/.test(digits);
}

function urgencyBadge(days) {
  if (days <= 0)  return { label: 'Tertunggak', color: 'bg-red-100 text-red-700' };
  if (days <= 7)  return { label: `${days} hari lagi`, color: 'bg-orange-100 text-orange-700' };
  if (days <= 14) return { label: `${days} hari lagi`, color: 'bg-amber-100 text-amber-700' };
  return          { label: `${days} hari lagi`, color: 'bg-blue-100 text-blue-700' };
}

export default function HarvestAlerts({ batches = [] }) {
  const [phone, setPhone] = useState(() => localStorage.getItem('pg_alert_phone') || '');
  const [phoneInput, setPhoneInput] = useState('');
  const [showPanel, setShowPanel] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const [dismissed, setDismissed] = useState(() => {
    try { return JSON.parse(localStorage.getItem('pg_dismissed_alerts') || '[]'); } catch { return []; }
  });

  const today = new Date();

  // Batches with upcoming harvest (within 30 days, or overdue), not yet harvested/sold
  const alertBatches = batches
    .filter(b => b.expected_harvest_date && !['harvested','sold','available_for_sale'].includes(b.status))
    .map(b => ({ ...b, daysLeft: differenceInDays(parseISO(b.expected_harvest_date), today) }))
    .filter(b => b.daysLeft <= 30)
    .filter(b => !dismissed.includes(b.id))
    .sort((a, b) => a.daysLeft - b.daysLeft);

  if (alertBatches.length === 0) return null;

  function savePhone() {
    if (!validateMyPhone(phoneInput)) {
      setPhoneError('Nombor telefon Malaysia tidak sah (cth: 012-3456789)');
      return;
    }
    const formatted = formatMyPhone(phoneInput);
    setPhone(formatted);
    localStorage.setItem('pg_alert_phone', formatted);
    setPhoneInput('');
    setPhoneError('');
  }

  function removePhone() {
    setPhone('');
    localStorage.removeItem('pg_alert_phone');
  }

  function dismiss(id) {
    const next = [...dismissed, id];
    setDismissed(next);
    localStorage.setItem('pg_dismissed_alerts', JSON.stringify(next));
  }

  function sendSMSAlert(batch) {
    if (!phone) return;
    const daysText = batch.daysLeft <= 0
      ? 'sudah melepasi tarikh tuaian'
      : `akan dituai dalam ${batch.daysLeft} hari (${format(parseISO(batch.expected_harvest_date), 'dd MMM yyyy')})`;
    const msg = `[PineGrow] Batch ${batch.batch_code} (${batch.variety}) ${daysText}. Sila rekod tuaian anda di aplikasi PineGrow.`;
    window.open(`https://wa.me/${phone.replace('+', '')}?text=${encodeURIComponent(msg)}`, '_blank');
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
      <Card className="rounded-2xl overflow-hidden border-amber-200">
        {/* Header */}
        <button
          className="w-full flex items-center gap-2.5 p-3.5 bg-amber-50 text-left"
          onClick={() => setShowPanel(p => !p)}
        >
          <div className="w-7 h-7 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-amber-800">
              {alertBatches.length} Batch Hampir Tarikh Tuaian
            </p>
            <p className="text-[11px] text-amber-700">
              {alertBatches.slice(0, 2).map(b => b.batch_code).join(', ')}{alertBatches.length > 2 ? ` +${alertBatches.length - 2} lagi` : ''}
            </p>
          </div>
          {showPanel ? <ChevronUp className="w-4 h-4 text-amber-600 flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-amber-600 flex-shrink-0" />}
        </button>

        <AnimatePresence>
          {showPanel && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="p-3.5 space-y-3 bg-white">
                {/* Phone setup */}
                <div className="bg-slate-50 rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Phone className="w-3.5 h-3.5 text-slate-500" />
                    <p className="text-xs font-semibold text-slate-700">Makluman SMS/WhatsApp</p>
                  </div>
                  {phone ? (
                    <div className="flex items-center gap-2">
                      <Badge className="bg-green-100 text-green-700 border-0 text-[11px]">
                        {phone}
                      </Badge>
                      <button onClick={removePhone} className="text-[11px] text-red-500 underline">Padam</button>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <div className="flex gap-2">
                        <input
                          className="flex-1 text-xs border border-input rounded-lg px-2.5 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-ring"
                          placeholder="cth: 012-3456789"
                          value={phoneInput}
                          onChange={e => { setPhoneInput(e.target.value); setPhoneError(''); }}
                        />
                        <Button size="sm" className="text-xs h-8 px-3" onClick={savePhone}>Simpan</Button>
                      </div>
                      {phoneError && <p className="text-[11px] text-red-500">{phoneError}</p>}
                      <p className="text-[10px] text-muted-foreground">Format: 01X-XXXXXXX atau +601X-XXXXXXX</p>
                    </div>
                  )}
                </div>

                {/* Alert list */}
                <div className="space-y-2">
                  {alertBatches.map(batch => {
                    const { label, color } = urgencyBadge(batch.daysLeft);
                    return (
                      <div key={batch.id} className="flex items-center gap-2.5 p-2.5 bg-slate-50 rounded-xl">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <p className="text-xs font-semibold">{batch.batch_code}</p>
                            <span className="text-[10px] text-muted-foreground">{batch.variety}</span>
                            <Badge className={`text-[9px] px-1.5 py-0 border-0 ${color}`}>{label}</Badge>
                          </div>
                          {batch.expected_harvest_date && (
                            <p className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5">
                              <CalendarDays className="w-3 h-3" />
                              {format(parseISO(batch.expected_harvest_date), 'dd MMM yyyy')}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          {phone && (
                            <button
                              onClick={() => sendSMSAlert(batch)}
                              className="w-7 h-7 rounded-lg bg-green-100 flex items-center justify-center hover:bg-green-200 transition-colors"
                              title="Hantar WhatsApp"
                            >
                              <Bell className="w-3.5 h-3.5 text-green-700" />
                            </button>
                          )}
                          <button
                            onClick={() => dismiss(batch.id)}
                            className="w-7 h-7 rounded-lg bg-slate-200 flex items-center justify-center hover:bg-slate-300 transition-colors"
                            title="Abaikan"
                          >
                            <X className="w-3.5 h-3.5 text-slate-600" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </motion.div>
  );
}