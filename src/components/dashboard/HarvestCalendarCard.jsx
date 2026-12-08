import React, { useMemo, useState } from 'react';
import { Card } from '@/components/ui/card';
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';
import { format } from 'date-fns';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const dayKey = (year, month, day) =>
  `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

export default function HarvestCalendarCard({ harvests = [] }) {
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selected, setSelected] = useState(null);

  const byDate = useMemo(() => {
    return harvests.reduce((acc, h) => {
      if (!h.harvest_date) return acc;
      const key = String(h.harvest_date).slice(0, 10);
      if (!acc[key]) acc[key] = [];
      acc[key].push(h);
      return acc;
    }, {});
  }, [harvests]);

  const cells = useMemo(() => {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const offset = (new Date(year, month, 1).getDay() + 6) % 7;
    const total = new Date(year, month + 1, 0).getDate();
    const todayKey = format(new Date(), 'yyyy-MM-dd');
    const list = [];
    for (let i = 0; i < offset; i += 1) list.push(null);
    for (let d = 1; d <= total; d += 1) {
      const key = dayKey(year, month, d);
      list.push({
        day: d,
        key,
        hasData: !!byDate[key],
        isToday: key === todayKey,
      });
    }
    return list;
  }, [cursor, byDate]);

  const monthLabel = format(cursor, 'MMMM yyyy');
  const entries = selected ? (byDate[selected] || []) : [];

  const shift = (delta) => {
    setSelected(null);
    setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + delta, 1));
  };

  return (
    <Card className="rounded-2xl glass-card p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-sky-50 flex items-center justify-center">
            <CalendarDays className="w-4 h-4 text-sky-600" />
          </div>
          <div>
            <h2 className="font-display font-bold text-sm">Harvest Calendar</h2>
            <p className="text-[10px] text-muted-foreground">Tap a date to inspect that day's entries</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => shift(-1)} className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center hover:bg-muted/70">
            <ChevronLeft className="w-4 h-4 text-muted-foreground" />
          </button>
          <span className="text-xs font-semibold min-w-[92px] text-center">{monthLabel}</span>
          <button onClick={() => shift(1)} className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center hover:bg-muted/70">
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-1">
        {WEEKDAYS.map((d) => (
          <span key={d} className="text-[9px] font-bold uppercase tracking-wide text-muted-foreground text-center py-1">
            {d}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell, i) => {
          if (!cell) return <div key={`empty-${i}`} />;
          const isSelected = selected === cell.key;
          return (
            <button
              key={cell.key}
              onClick={() => setSelected(isSelected ? null : cell.key)}
              className={`relative aspect-square rounded-xl text-xs font-medium flex items-center justify-center transition-colors ${
                isSelected
                  ? 'bg-primary text-white'
                  : cell.hasData
                    ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    : 'hover:bg-muted text-foreground'
              } ${cell.isToday && !isSelected ? 'ring-1 ring-primary/40' : ''}`}
            >
              {cell.day}
              {cell.hasData && (
                <span className={`absolute bottom-1 w-1 h-1 rounded-full ${isSelected ? 'bg-white' : 'bg-emerald-500'}`} />
              )}
            </button>
          );
        })}
      </div>

      {selected && (
        <div className="mt-4 pt-3 border-t border-border/50">
          <p className="text-xs font-semibold mb-2">
            {format(new Date(`${selected}T00:00:00`), 'dd MMM yyyy')} · {entries.length} entr{entries.length === 1 ? 'y' : 'ies'}
          </p>
          {entries.length === 0 ? (
            <p className="text-xs text-muted-foreground">No harvest was recorded on this date.</p>
          ) : (
            <div className="space-y-1.5">
              {entries.map((h) => {
                const approved = h.status === 'Approved';
                return (
                  <div key={h.id} className="flex items-center justify-between gap-2 rounded-xl bg-muted/40 px-2.5 py-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold">
                        {h.variety} · Plot {h.plot_number || '—'}
                      </p>
                      <p className="text-[10px] text-muted-foreground truncate">
                        {h.farm_name || 'Farm'} · {h.brix_value ?? '—'} °Brix · {h.weight_kg ?? '—'} kg
                        {h.batch_code ? ` · ${h.batch_code}` : ''}
                      </p>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${
                      approved ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {h.status}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}