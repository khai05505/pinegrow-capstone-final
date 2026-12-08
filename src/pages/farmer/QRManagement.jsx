import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { motion } from 'framer-motion';
import { QrCode, Search, Download, Share2, Leaf } from 'lucide-react';
import { toast } from 'sonner';
import BackButton from '@/components/shared/BackButton';
import { buildQrUrl, passportUrl } from '@/lib/passport';



export default function QRManagement() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  const { data: raw, isLoading } = useQuery({
    queryKey: ['harvests', user?.id, 'approved'],
    queryFn: () => base44.entities.Harvest.filter(
      { farmer_id: user?.id, status: 'Approved' },
      { sort: '-created_date', limit: 50 }
    ),
    enabled: !!user?.id,
  });

  const batches = Array.isArray(raw) ? raw : (raw?.items ?? []);
  const filtered = batches.filter(b =>
    !search || b.batch_code?.toLowerCase().includes(search.toLowerCase())
  );

  const qrUrl = selected ? buildQrUrl(selected.batch_code) : '';
  const shareUrl = selected ? passportUrl(selected.batch_code) : '';

  const handleDownload = async () => {
    try {
      const res = await fetch(qrUrl);
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = `${selected.batch_code}-QR.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
      toast.success('QR code downloaded');
    } catch (err) {
      toast.error('Could not download the QR code');
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: selected.batch_code,
          text: `Traceability passport for ${selected.batch_code}`,
          url: shareUrl,
        });
        return;
      } catch (err) {
        // user dismissed the share sheet
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Passport link copied to clipboard');
    } catch (err) {
      toast.error('Could not share this batch');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <BackButton fallback="/farmer/batches" />
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-display font-bold">QR Code Management</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Approved batches only — download or share the traceability passport
          </p>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search batch code..."
          className="pl-9 rounded-xl h-10 text-sm"
        />
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <Card className="p-3 rounded-xl glass-card">
          <p className="text-lg font-display font-bold text-primary">{batches.length}</p>
          <p className="text-[10px] text-muted-foreground">Approved Batches</p>
        </Card>
        <Card className="p-3 rounded-xl glass-card">
          <p className="text-lg font-display font-bold text-emerald-600">
            {batches.filter(b => b.quality_grade === 'Grade A').length}
          </p>
          <p className="text-[10px] text-muted-foreground">Grade A</p>
        </Card>
        <Card className="p-3 rounded-xl glass-card">
          <p className="text-lg font-display font-bold text-amber-500">
            {[...new Set(batches.map(b => b.variety))].length}
          </p>
          <p className="text-[10px] text-muted-foreground">Varieties</p>
        </Card>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-semibold">{filtered.length} Batches</p>
        {isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3].map(i => <div key={i} className="h-16 rounded-xl bg-muted animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-8">
            <QrCode className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
            <p className="text-sm text-muted-foreground">No approved batches found</p>
          </div>
        ) : (
          filtered.map((batch, i) => (
            <motion.div
              key={batch.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
            >
              <Card
                className="p-3 rounded-xl glass-card cursor-pointer hover:border-primary/20 hover:shadow-md transition-all"
                onClick={() => setSelected(batch)}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center flex-shrink-0 text-xl">
                    🍍
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-mono font-semibold text-sm truncate">{batch.batch_code}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                      <span className="flex items-center gap-1">
                        <Leaf className="w-3 h-3" />{batch.variety}
                      </span>
                      <span>·</span>
                      <span>Plot {batch.plot_number}</span>
                      <span>·</span>
                      <span>{batch.weight_kg} kg</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 flex-shrink-0">
                    {batch.quality_grade}
                  </span>
                </div>
              </Card>
            </motion.div>
          ))
        )}
      </div>

      {/* Detail dialog */}
      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="rounded-2xl max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-center">Batch QR Code</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="text-center space-y-4">
              <p className="font-mono font-bold text-sm break-all">{selected.batch_code}</p>
              <img
                src={qrUrl}
                alt={`QR code for ${selected.batch_code}`}
                className="w-64 h-64 mx-auto rounded-2xl bg-white p-2 border border-border/60"
              />
              <div className="flex gap-2">
                <Button onClick={handleDownload} className="flex-1 h-11 rounded-xl font-semibold">
                  <Download className="w-4 h-4 mr-2" /> Download
                </Button>
                <Button
                  variant="outline"
                  onClick={handleShare}
                  className="flex-1 h-11 rounded-xl font-semibold"
                >
                  <Share2 className="w-4 h-4 mr-2" /> Share
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}