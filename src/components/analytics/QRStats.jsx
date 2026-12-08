import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { QrCode, TrendingUp, Users, Smartphone } from 'lucide-react';
import { motion } from 'framer-motion';

export default function QRStats() {
  const stats = [
    { label: 'Total Scans', value: '2,847', icon: Smartphone, trend: '+12%' },
    { label: 'Unique Scanners', value: '1,203', icon: Users, trend: '+8%' },
    { label: 'Verification Rate', value: '99.2%', icon: QrCode, trend: '+0.5%' },
    { label: 'Avg. Response Time', value: '340ms', icon: TrendingUp, trend: '-22%' },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="p-4 rounded-2xl glass-card">
        <div className="flex items-center gap-2 mb-4">
          <QrCode className="w-4 h-4 text-primary" />
          <p className="text-sm font-semibold">Live QR Verification Statistics</p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {stats.map(stat => {
            const Icon = stat.icon;
            const isPositive = !stat.trend.includes('-') || stat.label === 'Avg. Response Time';

            return (
              <div key={stat.label} className="bg-gradient-surface rounded-xl p-3">
                <div className="flex items-start justify-between mb-2">
                  <Icon className="w-4 h-4 text-primary flex-shrink-0" />
                  <Badge
                    className={`text-[8px] border-0 ${
                      isPositive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {stat.trend}
                  </Badge>
                </div>
                <p className="text-[10px] text-muted-foreground mb-1">{stat.label}</p>
                <p className="font-display font-bold text-base text-primary">{stat.value}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-3 pt-3 border-t border-border/40">
          <p className="text-[10px] text-muted-foreground mb-1.5">Most Scanned Batch</p>
          <div className="bg-accent/10 rounded-lg p-2">
            <p className="text-xs font-semibold">BATCH-2024-001 (MD2)</p>
            <p className="text-[10px] text-muted-foreground">842 scans in last 7 days</p>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}