import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { ArrowRight, QrCode, Package } from 'lucide-react';
import BackButton from '@/components/shared/BackButton';
import HarvestEntryForm from '@/components/farmer/HarvestEntryForm';
import HarvestHistoryTable from '@/components/farmer/HarvestHistoryTable';
import FertilizerCalculator from '@/components/farmer/FertilizerCalculator';

const TABS = [
  { key: 'entry', label: 'Harvest Entry' },
  { key: 'fertilizer', label: 'Fertilizer' },
];

export default function HarvestManagement() {
  const [params, setParams] = useSearchParams();
  const subtab = params.get('subtab') === 'fertilizer' ? 'fertilizer' : 'entry';
  const farmParam = params.get('farm') || '';

  return (
    <div className="space-y-4 max-w-3xl mx-auto">
      <div className="flex items-center gap-3">
        <BackButton fallback="/farmer/home" />
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-display font-bold">Harvest</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Quality gate, history and fertilizer planning
          </p>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="grid grid-cols-2 gap-1 p-1 bg-muted/60 rounded-xl">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setParams({ subtab: tab.key })}
            className={`h-9 rounded-lg text-xs font-semibold transition-colors ${
              subtab === tab.key ? 'bg-white shadow-sm text-primary' : 'text-muted-foreground'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {subtab === 'entry' ? (
        <div className="space-y-5">
          <HarvestEntryForm initialFarm={farmParam} />

          {/* Shortcut banner to approved batches & QR management */}
          <Link to="/farmer/batches">
            <Card className="rounded-2xl glass-card p-4 my-5 flex items-center gap-3 hover:border-primary/25 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center flex-shrink-0">
                <QrCode className="w-5 h-5 text-amber-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold">Approved Batches &amp; QR Codes</p>
                <p className="text-xs text-muted-foreground">Download or share traceability passports</p>
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            </Card>
          </Link>

          <HarvestHistoryTable />
        </div>
      ) : (
        <FertilizerCalculator />
      )}
    </div>
  );
}