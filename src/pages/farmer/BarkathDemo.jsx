import React from 'react';
import BarkathDemoCard from '@/components/farmer/BarkathDemoCard';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Info } from 'lucide-react';

export default function BarkathDemo() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-display font-bold">Demo Farm</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Barkath Pineapple — Kubang Pasu, Kedah</p>
      </div>

      {/* Demo notice */}
      <Card className="p-3 rounded-xl bg-blue-50 border-blue-200 flex items-start gap-2">
        <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-blue-700">
          This is a <b>demonstration farm</b> showing real cultivation data. Your own farms are managed separately via Farm Profile, Plantation & Harvest modules.
        </p>
      </Card>

      <BarkathDemoCard />
    </div>
  );
}