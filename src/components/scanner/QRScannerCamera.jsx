import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Flashlight, FlashlightOff, X, ScanLine } from 'lucide-react';

const SCANNER_ID = 'qr-reader-element';

export default function QRScannerCamera({ onScan, onClose }) {
  const scannerRef = useRef(null);
  const [torchOn, setTorchOn] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);
  const [status, setStatus] = useState('starting'); // starting | scanning | error

  useEffect(() => {
    let html5Qr = null;

    const start = async () => {
      try {
        html5Qr = new Html5Qrcode(SCANNER_ID);
        scannerRef.current = html5Qr;

        await html5Qr.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 240, height: 240 }, aspectRatio: 1.0 },
          (decodedText) => {
            // Success — parse and return
            onScan(decodedText);
          },
          () => {} // ignore per-frame errors
        );

        setStatus('scanning');

        // Check torch support
        const track = html5Qr?.getRunningTrackCapabilities?.();
        if (track?.torch !== undefined) setTorchSupported(true);
      } catch (err) {
        console.error(err);
        setStatus('error');
      }
    };

    start();

    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
        scannerRef.current = null;
      }
    };
  }, [onScan]);

  const toggleTorch = async () => {
    if (!scannerRef.current) return;
    try {
      const next = !torchOn;
      await scannerRef.current.applyVideoConstraints({ advanced: [{ torch: next }] });
      setTorchOn(next);
    } catch {}
  };

  return (
    <div className="relative w-full rounded-2xl overflow-hidden bg-black" style={{ minHeight: 320 }}>
      {/* Scanner element */}
      <div id={SCANNER_ID} className="w-full" />

      {/* Overlay UI */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Corner frame */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative w-56 h-56">
            <div className="absolute top-0 left-0 w-8 h-8 border-t-3 border-l-3 border-white rounded-tl-xl" style={{ borderWidth: '3px' }} />
            <div className="absolute top-0 right-0 w-8 h-8 border-t-3 border-r-3 border-white rounded-tr-xl" style={{ borderWidth: '3px' }} />
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-3 border-l-3 border-white rounded-bl-xl" style={{ borderWidth: '3px' }} />
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-3 border-r-3 border-white rounded-br-xl" style={{ borderWidth: '3px' }} />
            {/* Scan line animation */}
            {status === 'scanning' && (
              <div className="absolute left-1 right-1 h-0.5 bg-primary/80 rounded-full animate-bounce" style={{ top: '50%' }} />
            )}
          </div>
        </div>

        {/* Status */}
        <div className="absolute bottom-4 left-0 right-0 text-center pointer-events-none">
          {status === 'starting' && <p className="text-white/70 text-xs">Starting camera...</p>}
          {status === 'scanning' && <p className="text-white/80 text-xs">Position QR code within the frame</p>}
          {status === 'error' && <p className="text-red-300 text-xs">Camera error. Use manual entry.</p>}
        </div>
      </div>

      {/* Controls */}
      <div className="absolute top-3 right-3 flex gap-2 pointer-events-auto">
        {torchSupported && (
          <button onClick={toggleTorch}
            className="w-9 h-9 rounded-full bg-black/60 backdrop-blur flex items-center justify-center text-white hover:bg-black/80 transition-colors">
            {torchOn
              ? <Flashlight className="w-4 h-4 text-yellow-400" />
              : <FlashlightOff className="w-4 h-4" />}
          </button>
        )}
        <button onClick={onClose}
          className="w-9 h-9 rounded-full bg-black/60 backdrop-blur flex items-center justify-center text-white hover:bg-black/80 transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}