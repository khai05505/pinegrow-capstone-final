import React, { useEffect, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Share2 } from 'lucide-react';

function generateQRSVG(data, size = 200) {
  // Simple QR-like visual using a grid pattern seeded from the data hash
  const hash = Array.from(data).reduce((acc, ch) => ((acc << 5) - acc + ch.charCodeAt(0)) | 0, 0);
  const gridSize = 21;
  const cellSize = size / gridSize;
  let cells = [];
  
  // Position patterns (corners)
  const addPattern = (ox, oy) => {
    for (let y = 0; y < 7; y++) {
      for (let x = 0; x < 7; x++) {
        if (y === 0 || y === 6 || x === 0 || x === 6 || (y >= 2 && y <= 4 && x >= 2 && x <= 4)) {
          cells.push({ x: ox + x, y: oy + y, filled: true });
        }
      }
    }
  };
  addPattern(0, 0);
  addPattern(gridSize - 7, 0);
  addPattern(0, gridSize - 7);

  // Data modules
  let seed = Math.abs(hash);
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      if (cells.find(c => c.x === x && c.y === y)) continue;
      seed = (seed * 16807 + 12345) & 0x7fffffff;
      if (seed % 3 !== 0) {
        cells.push({ x, y, filled: true });
      }
    }
  }

  const rects = cells
    .filter(c => c.filled)
    .map(c => `<rect x="${c.x * cellSize + 1}" y="${c.y * cellSize + 1}" width="${cellSize - 0.5}" height="${cellSize - 0.5}" rx="1.5" fill="currentColor"/>`)
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" class="text-foreground">${rects}</svg>`;
}

export default function QRCodeDisplay({ data, batchCode, size = 200 }) {
  const svgRef = useRef(null);

  useEffect(() => {
    if (svgRef.current && data) {
      svgRef.current.innerHTML = generateQRSVG(data, size);
    }
  }, [data, size]);

  const handleDownload = () => {
    if (!svgRef.current) return;
    const svg = svgRef.current.innerHTML;
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `PineGrow-QR-${batchCode || 'code'}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: `PineGrow Batch ${batchCode}`,
        text: `Scan this QR code to verify batch ${batchCode} traceability on PineGrow`,
      });
    }
  };

  return (
    <Card className="p-5 rounded-2xl glass-card text-center">
      <p className="text-sm font-semibold mb-3">Batch QR Code</p>
      <div ref={svgRef} className="inline-block p-3 bg-white rounded-2xl shadow-sm" />
      <p className="text-xs text-muted-foreground mt-3 font-mono">{batchCode}</p>
      <div className="flex gap-2 mt-4 justify-center">
        <Button size="sm" variant="outline" className="rounded-xl" onClick={handleDownload}>
          <Download className="w-3.5 h-3.5 mr-1.5" /> Download
        </Button>
        <Button size="sm" variant="outline" className="rounded-xl" onClick={handleShare}>
          <Share2 className="w-3.5 h-3.5 mr-1.5" /> Share
        </Button>
      </div>
    </Card>
  );
}