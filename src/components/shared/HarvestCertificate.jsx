import React, { useRef } from 'react';
import { jsPDF } from 'jspdf';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Download, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import QRCode from 'qrcode';

async function generateCertificatePDF({ batch, farm, harvest, farmerName }) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const W = 210, H = 297;

  // ── Background ──────────────────────────────────────────────────
  doc.setFillColor(249, 255, 249);
  doc.rect(0, 0, W, H, 'F');

  // Border frame
  doc.setDrawColor(34, 139, 34);
  doc.setLineWidth(0.8);
  doc.rect(8, 8, W - 16, H - 16);
  doc.setLineWidth(0.3);
  doc.rect(11, 11, W - 22, H - 22);

  // ── Header band ─────────────────────────────────────────────────
  doc.setFillColor(34, 139, 34);
  doc.rect(11, 11, W - 22, 38, 'F');

  // Logo circle
  doc.setFillColor(255, 255, 255, 0.25);
  doc.circle(35, 30, 10, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text('🌿', 30, 33);

  // PineGrow title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(255, 255, 255);
  doc.text('PineGrow', 50, 27);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(200, 255, 200);
  doc.text('Pineapple Traceability Platform', 50, 34);

  // Certificate title (right)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text('HARVEST CERTIFICATE', W - 15, 27, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(200, 255, 200);
  doc.text(`Issued: ${format(new Date(), 'dd MMMM yyyy')}`, W - 15, 34, { align: 'right' });

  // ── Verified badge ───────────────────────────────────────────────
  doc.setFillColor(220, 255, 220);
  doc.roundedRect(W / 2 - 28, 52, 56, 12, 3, 3, 'F');
  doc.setDrawColor(34, 139, 34);
  doc.setLineWidth(0.4);
  doc.roundedRect(W / 2 - 28, 52, 56, 12, 3, 3, 'S');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(20, 100, 20);
  doc.text('✓  VERIFIED AUTHENTIC PRODUCE', W / 2, 59.5, { align: 'center' });

  // ── Section: Batch & Farm ────────────────────────────────────────
  const drawSection = (title, y) => {
    doc.setFillColor(240, 250, 240);
    doc.roundedRect(15, y, W - 30, 7, 1.5, 1.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(34, 100, 34);
    doc.text(title.toUpperCase(), 20, y + 5);
  };

  const drawRow = (label, value, x, y, colW = 85) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 100, 100);
    doc.text(label, x, y);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(20, 20, 20);
    doc.text(String(value || '—'), x, y + 5.5);
  };

  // Batch information
  drawSection('Batch Information', 70);
  drawRow('Batch ID', batch.batch_code, 20, 82);
  drawRow('Variety', batch.variety?.replace(/_/g, ' '), 110, 82);
  drawRow('Status', batch.status?.replace(/_/g, ' ').toUpperCase(), 20, 95);
  drawRow('Area (ha)', batch.area_hectares ? `${batch.area_hectares} ha` : '—', 110, 95);

  // Farm information
  drawSection('Farm Information', 110);
  drawRow('Farm Name', farm?.name, 20, 122);
  drawRow('Farmer Name', farmerName || '—', 110, 122);
  drawRow('Location', farm?.location, 20, 135);
  drawRow('Certification', farm?.certification?.replace(/_/g, ' ') || '—', 110, 135);

  // Dates & Harvest
  drawSection('Cultivation & Harvest', 150);
  drawRow('Planting Date', batch.planting_date ? format(new Date(batch.planting_date), 'dd MMMM yyyy') : '—', 20, 162);
  drawRow('Expected Harvest', batch.expected_harvest_date ? format(new Date(batch.expected_harvest_date), 'dd MMMM yyyy') : '—', 110, 162);

  if (harvest) {
    drawRow('Harvest Date', harvest.harvest_date ? format(new Date(harvest.harvest_date), 'dd MMMM yyyy') : '—', 20, 175);
    drawRow('Total Weight', harvest.weight_kg ? `${harvest.weight_kg.toLocaleString()} kg` : '—', 110, 175);
    drawRow('Quality Grade', harvest.quality_grade?.replace(/_/g, ' ') || '—', 20, 188);
    drawRow('Brix Level', harvest.brix_level ? `${harvest.brix_level}°Bx` : '—', 110, 188);
  } else {
    drawRow('Total Weight (est.)', batch.total_weight_kg ? `${batch.total_weight_kg.toLocaleString()} kg` : '—', 20, 175);
    drawRow('Price per kg', batch.price_per_kg ? `RM ${batch.price_per_kg}` : '—', 110, 175);
  }

  if (batch.notes) {
    drawSection('Notes', 200);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(60, 60, 60);
    const lines = doc.splitTextToSize(batch.notes, W - 40);
    doc.text(lines, 20, 212);
  }

  // ── QR Code ─────────────────────────────────────────────────────
  const qrUrl = `${window.location.origin}/verify/${encodeURIComponent(batch.batch_code)}`;
  const qrDataUrl = await QRCode.toDataURL(qrUrl, { width: 200, margin: 1 });
  const qrY = batch.notes ? 225 : 207;
  doc.addImage(qrDataUrl, 'PNG', W - 55, qrY, 40, 40);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(100, 100, 100);
  doc.text('Scan to verify', W - 35, qrY + 43, { align: 'center' });
  doc.text(batch.batch_code, W - 35, qrY + 48, { align: 'center' });

  // ── Footer ───────────────────────────────────────────────────────
  doc.setFillColor(34, 139, 34);
  doc.rect(11, H - 25, W - 22, 14, 'F');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(200, 255, 200);
  doc.text('This certificate verifies the authenticity and traceability of the pineapple batch registered on PineGrow.', W / 2, H - 18, { align: 'center' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(255, 255, 255);
  doc.text('pinegrow.app', W / 2, H - 13, { align: 'center' });

  return doc;
}

export default function DownloadCertificateButton({ batch, farm, size = 'default' }) {
  const [loading, setLoading] = React.useState(false);

  const { data: harvests = [] } = useQuery({
    queryKey: ['harvest-for-cert', batch?.id],
    queryFn: () => base44.entities.HarvestRecord.filter({ batch_id: batch.id }),
    enabled: !!batch?.id,
  });

  const harvest = harvests[0] || null;

  const handleDownload = async () => {
    setLoading(true);
    try {
      // Try to get farmer name from User entity
      let farmerName = 'Registered Farmer';
      try {
        const users = await base44.entities.User.list();
        const farmer = users.find(u => u.id === farm?.created_by_id);
        if (farmer?.full_name) farmerName = farmer.full_name;
      } catch {}

      const doc = await generateCertificatePDF({ batch, farm, harvest, farmerName });
      doc.save(`PineGrow-Certificate-${batch.batch_code}.pdf`);
      toast.success(`Certificate for ${batch.batch_code} downloaded!`);
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate certificate');
    } finally {
      setLoading(false);
    }
  };

  const small = size === 'sm';

  return (
    <button
      onClick={handleDownload}
      disabled={loading}
      className={`flex items-center gap-1.5 bg-primary text-white rounded-xl font-semibold transition-all active:scale-[0.97] disabled:opacity-60 hover:bg-primary/90 ${
        small ? 'px-3 py-1.5 text-[11px]' : 'px-4 py-2 text-xs'
      }`}
    >
      {loading
        ? <Loader2 className={`animate-spin ${small ? 'w-3 h-3' : 'w-3.5 h-3.5'}`} />
        : <Download className={small ? 'w-3 h-3' : 'w-3.5 h-3.5'} />}
      {loading ? 'Generating...' : 'Harvest Certificate'}
    </button>
  );
}