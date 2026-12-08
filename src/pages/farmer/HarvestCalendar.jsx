import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import {
  ChevronLeft, ChevronRight, Leaf, Sprout,
  CalendarDays, AlertCircle, CheckCircle2, Clock
} from 'lucide-react';
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval,
  isSameMonth, isSameDay, addMonths, subMonths, isToday,
  parseISO, isValid
} from 'date-fns';

// ── Status config ─────────────────────────────────────────────────
const STATUS = {
  planted:           { color: 'bg-blue-500',    light: 'bg-blue-100 text-blue-700',    label: 'Planted' },
  growing:           { color: 'bg-emerald-500',  light: 'bg-emerald-100 text-emerald-700', label: 'Growing' },
  flowering:         { color: 'bg-purple-500',   light: 'bg-purple-100 text-purple-700',  label: 'Flowering' },
  fruiting:          { color: 'bg-amber-500',    light: 'bg-amber-100 text-amber-700',    label: 'Fruiting' },
  ready_to_harvest:  { color: 'bg-orange-500',   light: 'bg-orange-100 text-orange-700',  label: 'Ready' },
  harvested:         { color: 'bg-green-600',    light: 'bg-green-100 text-green-700',    label: 'Harvested' },
  available_for_sale:{ color: 'bg-primary',      light: 'bg-primary/10 text-primary',     label: 'For Sale' },
  sold:              { color: 'bg-slate-400',    light: 'bg-slate-100 text-slate-600',    label: 'Sold' },
};

// Which date field maps to which event type
const EVENT_TYPES = [
  { key: 'planting',  dateField: 'planting_date',          label: 'Ditanam',          color: 'bg-blue-500',   dotColor: 'bg-blue-400' },
  { key: 'harvest',   dateField: 'expected_harvest_date',  label: 'Jangka Tuaian',    color: 'bg-orange-500', dotColor: 'bg-orange-400' },
];

function safeDate(str) {
  if (!str) return null;
  try { const d = parseISO(str); return isValid(d) ? d : null; } catch { return null; }
}

function buildEvents(batches, farmMap) {
  const events = [];
  batches.forEach(b => {
    EVENT_TYPES.forEach(et => {
      const d = safeDate(b[et.dateField]);
      if (d) events.push({ date: d, batch: b, farm: farmMap[b.farm_id], type: et });
    });
  });
  return events;
}

// ── Day cell ─────────────────────────────────────────────────────
function DayCell({ day, events, currentMonth, onSelect, selected }) {
  const dayEvents = events.filter(e => isSameDay(e.date, day));
  const inMonth = isSameMonth(day, currentMonth);
  const today = isToday(day);
  const isSelected = selected && isSameDay(day, selected);

  return (
    <button
      onClick={() => dayEvents.length > 0 && onSelect(day)}
      className={`relative min-h-[52px] p-1 rounded-xl text-left transition-colors w-full ${
        !inMonth ? 'opacity-30' : ''
      } ${isSelected ? 'ring-2 ring-primary' : ''} ${
        today ? 'bg-primary/8 border border-primary/20' : 'hover:bg-muted/50'
      } ${dayEvents.length > 0 ? 'cursor-pointer' : 'cursor-default'}`}
    >
      <span className={`text-[11px] font-semibold block mb-0.5 w-5 h-5 flex items-center justify-center rounded-full ${
        today ? 'bg-primary text-white' : 'text-foreground'
      }`}>
        {format(day, 'd')}
      </span>
      <div className="space-y-0.5">
        {dayEvents.slice(0, 2).map((ev, i) => (
          <div key={i} className={`w-full h-1.5 rounded-full ${ev.type.dotColor}`} />
        ))}
        {dayEvents.length > 2 && (
          <p className="text-[8px] text-muted-foreground">+{dayEvents.length - 2}</p>
        )}
      </div>
    </button>
  );
}

// ── Upcoming list item ────────────────────────────────────────────
function EventItem({ event, delay = 0 }) {
  const st = STATUS[event.batch.status] || STATUS.planted;
  const daysUntil = Math.round((event.date - new Date()) / 86400000);
  const isOverdue = daysUntil < 0;
  const isSoon = daysUntil >= 0 && daysUntil <= 14;

  return (
    <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay }}>
      <Link to={`/batches/${event.batch.id}`}>
        <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/40 transition-colors">
          <div className={`w-2 h-10 rounded-full flex-shrink-0 ${event.type.color}`} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <p className="text-sm font-semibold truncate">{event.batch.batch_code}</p>
              <Badge className={`${st.light} border-0 text-[9px] py-0`}>{st.label}</Badge>
            </div>
            <p className="text-[11px] text-muted-foreground">{event.farm?.name || '—'} · {event.type.label}</p>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-xs font-semibold">{format(event.date, 'dd MMM')}</p>
            <p className={`text-[10px] font-medium ${isOverdue ? 'text-red-500' : isSoon ? 'text-orange-500' : 'text-muted-foreground'}`}>
              {isOverdue ? `${Math.abs(daysUntil)}d ago` : daysUntil === 0 ? 'Today' : `in ${daysUntil}d`}
            </p>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

// ── Main component ────────────────────────────────────────────────
export default function HarvestCalendar() {
  const { user } = useAuth();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(null);
  const [view, setView] = useState('calendar'); // 'calendar' | 'upcoming'

  const { data: farms = [] } = useQuery({
    queryKey: ['my-farms'],
    queryFn: () => base44.entities.Farm.filter({ created_by_id: user.id }),
  });

  const { data: batches = [], isLoading } = useQuery({
    queryKey: ['my-batches-calendar'],
    queryFn: () => base44.entities.PlantingBatch.list('-created_date', 200),
  });

  const farmMap = useMemo(() => Object.fromEntries(farms.map(f => [f.id, f])), [farms]);
  const myBatches = useMemo(() => batches.filter(b => farmMap[b.farm_id]), [batches, farmMap]);
  const allEvents = useMemo(() => buildEvents(myBatches, farmMap), [myBatches, farmMap]);

  // Days in the current month view (with leading/trailing days to fill grid)
  const monthDays = useMemo(() => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);
    const days = eachDayOfInterval({ start, end });
    // Pad start (Monday-based)
    const startPad = (start.getDay() + 6) % 7;
    const padStart = Array.from({ length: startPad }, (_, i) => {
      const d = new Date(start); d.setDate(d.getDate() - startPad + i); return d;
    });
    // Pad end to complete last row
    const totalCells = Math.ceil((startPad + days.length) / 7) * 7;
    const endPad = totalCells - startPad - days.length;
    const padEnd = Array.from({ length: endPad }, (_, i) => {
      const d = new Date(end); d.setDate(d.getDate() + i + 1); return d;
    });
    return [...padStart, ...days, ...padEnd];
  }, [currentMonth]);

  // Events on selected day
  const selectedDayEvents = selectedDay
    ? allEvents.filter(e => isSameDay(e.date, selectedDay))
    : [];

  // Upcoming events (next 60 days)
  const now = new Date();
  const upcoming = allEvents
    .filter(e => e.date >= now)
    .sort((a, b) => a.date - b.date)
    .slice(0, 20);

  const overdue = allEvents
    .filter(e => e.type.key === 'harvest' && e.date < now && e.batch.status !== 'harvested' && e.batch.status !== 'sold')
    .sort((a, b) => b.date - a.date)
    .slice(0, 5);

  const thisMonthEvents = allEvents.filter(e => isSameMonth(e.date, currentMonth));

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-display font-bold">Kalendar Tuaian</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Jadual penanaman & tuaian</p>
        </div>
        <div className="flex bg-muted rounded-xl p-0.5 gap-0.5">
          <button
            onClick={() => setView('calendar')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${view === 'calendar' ? 'bg-white shadow-sm text-foreground' : 'text-muted-foreground'}`}
          >
            Kalendar
          </button>
          <button
            onClick={() => setView('upcoming')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${view === 'upcoming' ? 'bg-white shadow-sm text-foreground' : 'text-muted-foreground'}`}
          >
            Akan Datang
          </button>
        </div>
      </div>

      {/* Summary pills */}
      <div className="flex gap-2 flex-wrap">
        {EVENT_TYPES.map(et => {
          const count = allEvents.filter(e => e.type.key === et.key && e.date >= now).length;
          return (
            <div key={et.key} className="flex items-center gap-1.5 bg-muted/60 rounded-lg px-2.5 py-1.5 text-xs">
              <div className={`w-2 h-2 rounded-full ${et.dotColor}`} />
              <span className="font-medium">{et.label}</span>
              <span className="text-muted-foreground">{count} upcoming</span>
            </div>
          );
        })}
      </div>

      {view === 'calendar' && (
        <>
          {/* Calendar card */}
          <Card className="rounded-2xl glass-card overflow-hidden">
            {/* Month nav */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border/50">
              <button onClick={() => { setCurrentMonth(m => subMonths(m, 1)); setSelectedDay(null); }}
                className="w-8 h-8 rounded-lg hover:bg-muted flex items-center justify-center">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="text-center">
                <p className="font-display font-bold text-sm">{format(currentMonth, 'MMMM yyyy')}</p>
                <p className="text-[10px] text-muted-foreground">{thisMonthEvents.length} events this month</p>
              </div>
              <button onClick={() => { setCurrentMonth(m => addMonths(m, 1)); setSelectedDay(null); }}
                className="w-8 h-8 rounded-lg hover:bg-muted flex items-center justify-center">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Weekday headers */}
            <div className="grid grid-cols-7 px-2 pt-2 pb-1">
              {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => (
                <div key={d} className="text-center text-[10px] font-semibold text-muted-foreground py-1">{d}</div>
              ))}
            </div>

            {/* Day grid */}
            <div className="grid grid-cols-7 gap-0.5 px-2 pb-3">
              {monthDays.map((day, i) => (
                <DayCell
                  key={i}
                  day={day}
                  events={allEvents}
                  currentMonth={currentMonth}
                  onSelect={setSelectedDay}
                  selected={selectedDay}
                />
              ))}
            </div>

            {/* Legend */}
            <div className="flex gap-3 px-4 py-2 border-t border-border/50 bg-muted/20">
              {EVENT_TYPES.map(et => (
                <div key={et.key} className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                  <div className={`w-2.5 h-1.5 rounded-full ${et.dotColor}`} />
                  {et.label}
                </div>
              ))}
              <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground ml-auto">
                <div className="w-3 h-3 rounded-full bg-primary/90 flex items-center justify-center">
                  <div className="w-1 h-1 rounded-full bg-white" />
                </div>
                Today
              </div>
            </div>
          </Card>

          {/* Selected day events */}
          {selectedDay && selectedDayEvents.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="rounded-2xl glass-card overflow-hidden">
                <div className="px-4 py-3 border-b border-border/50 flex items-center justify-between">
                  <p className="font-semibold text-sm flex items-center gap-2">
                    <CalendarDays className="w-4 h-4 text-primary" />
                    {format(selectedDay, 'EEEE, dd MMMM yyyy')}
                  </p>
                  <Badge variant="secondary" className="text-[10px]">{selectedDayEvents.length}</Badge>
                </div>
                <div className="divide-y divide-border/30">
                  {selectedDayEvents.map((ev, i) => <EventItem key={i} event={ev} delay={i * 0.05} />)}
                </div>
              </Card>
            </motion.div>
          )}

          {/* Overdue */}
          {overdue.length > 0 && (
            <Card className="rounded-2xl glass-card overflow-hidden border-red-200">
              <div className="px-4 py-3 border-b border-red-200/50 bg-red-50/50 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500" />
                <p className="font-semibold text-sm text-red-700">Tuaian Tertunggak</p>
                <Badge className="bg-red-100 text-red-600 border-0 text-[10px] ml-auto">{overdue.length}</Badge>
              </div>
              <div className="divide-y divide-border/30">
                {overdue.map((ev, i) => <EventItem key={i} event={ev} delay={i * 0.05} />)}
              </div>
            </Card>
          )}
        </>
      )}

      {view === 'upcoming' && (
        <div className="space-y-3">
          {isLoading && (
            <div className="space-y-2">
              {[1,2,3,4].map(i => <div key={i} className="h-16 rounded-2xl bg-muted animate-pulse" />)}
            </div>
          )}

          {!isLoading && upcoming.length === 0 && (
            <Card className="p-10 rounded-2xl glass-card text-center">
              <CalendarDays className="w-10 h-10 mx-auto text-muted-foreground/30 mb-3" />
              <p className="text-sm text-muted-foreground">Tiada acara dijadualkan</p>
              <Link to="/batches/new" className="mt-3 inline-block text-xs text-primary font-medium">
                + Tambah batch
              </Link>
            </Card>
          )}

          {upcoming.length > 0 && (
            <>
              {/* Group by month */}
              {Array.from(
                upcoming.reduce((map, ev) => {
                  const key = format(ev.date, 'MMMM yyyy');
                  if (!map.has(key)) map.set(key, []);
                  map.get(key).push(ev);
                  return map;
                }, new Map())
              ).map(([month, evs], gi) => (
                <div key={month}>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 mt-3 first:mt-0">{month}</p>
                  <Card className="rounded-2xl glass-card overflow-hidden">
                    <div className="divide-y divide-border/30">
                      {evs.map((ev, i) => <EventItem key={i} event={ev} delay={gi * 0.1 + i * 0.04} />)}
                    </div>
                  </Card>
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}