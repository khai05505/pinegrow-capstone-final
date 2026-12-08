import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const verificationItems = [
  { label: 'QR Code Authenticity', status: 'verified', score: 100 },
  { label: 'Batch Traceability', status: 'verified', score: 100 },
  { label: 'Harvest Documentation', status: 'verified', score: 95 },
  { label: 'Farm Certification', status: 'verified', score: 98 },
  { label: 'Price Consistency', status: 'warning', score: 82 },
  { label: 'Storage Conditions', status: 'verified', score: 96 },
];

export default function VerificationScore() {
  const avgScore = Math.round(verificationItems.reduce((s, i) => s + i.score, 0) / verificationItems.length);
  const riskLevel = avgScore >= 95 ? 'Very Low' : avgScore >= 85 ? 'Low' : avgScore >= 70 ? 'Medium' : 'High';
  const riskColor = avgScore >= 95 ? 'bg-green-100 text-green-700' : avgScore >= 85 ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700';

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="p-4 rounded-2xl glass-card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-primary" />
            <p className="text-sm font-semibold">Verification Confidence</p>
          </div>
          <Badge className={`text-[10px] border-0 ${riskColor}`}>{riskLevel} Risk</Badge>
        </div>

        <div className="mb-3 p-3 bg-primary/5 rounded-xl">
          <p className="text-[10px] text-muted-foreground mb-1">Overall Confidence Score</p>
          <div className="flex items-end gap-2">
            <p className="font-display font-bold text-3xl text-primary">{avgScore}%</p>
            <div className="flex-1 h-2.5 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-green-500 to-primary"
                style={{ width: `${avgScore}%` }}
              />
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          {verificationItems.map(item => (
            <div key={item.label} className="flex items-center gap-2">
              {item.status === 'verified' ? (
                <CheckCircle2 className="w-3 h-3 text-green-600 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-3 h-3 text-amber-600 flex-shrink-0" />
              )}
              <p className="text-xs text-muted-foreground flex-1">{item.label}</p>
              <p className={`text-[10px] font-semibold ${item.status === 'verified' ? 'text-green-600' : 'text-amber-600'}`}>
                {item.score}%
              </p>
            </div>
          ))}
        </div>

        <div className="mt-3 pt-3 border-t border-border/40">
          <p className="text-[10px] text-muted-foreground">
            ✓ Batch verified on {new Date().toLocaleDateString()}. Safe to source.
          </p>
        </div>
      </Card>
    </motion.div>
  );
}