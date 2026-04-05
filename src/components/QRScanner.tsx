import React, { useEffect, useRef } from 'react';
import { Html5QrcodeScanner, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { X, Camera, RefreshCw } from 'lucide-react';
import { Button } from './ui/Button';

interface QRScannerProps {
  onScan: (decodedText: string) => void;
  onClose: () => void;
  onManualSelect: () => void;
}

export const QRScanner: React.FC<QRScannerProps> = ({ onScan, onClose, onManualSelect }) => {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "qr-reader",
      { 
        fps: 10, 
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
        formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE]
      },
      /* verbose= */ false
    );

    scanner.render(
      (decodedText) => {
        scanner.clear();
        onScan(decodedText);
      },
      (error) => {
        // console.warn(error);
      }
    );

    scannerRef.current = scanner;

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(err => console.error("Failed to clear scanner", err));
      }
    };
  }, [onScan]);

  return (
    <div className="flex flex-col items-center justify-center space-y-6 p-4">
      <div className="relative w-full max-w-sm aspect-square bg-black rounded-3xl overflow-hidden border-4 border-primary/20 shadow-2xl">
        <div id="qr-reader" className="w-full h-full"></div>
        
        {/* Overlay for scanning effect */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className="w-64 h-64 border-2 border-primary/50 rounded-2xl relative">
            <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-primary rounded-tl-lg"></div>
            <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-primary rounded-tr-lg"></div>
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-primary rounded-bl-lg"></div>
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-primary rounded-br-lg"></div>
            
            {/* Scanning Line Animation */}
            <div className="absolute top-0 left-0 w-full h-1 bg-primary/50 shadow-[0_0_15px_rgba(225,29,72,0.8)] animate-[scan_2s_linear_infinite]"></div>
          </div>
        </div>
      </div>

      <div className="text-center space-y-2">
        <h3 className="text-lg font-bold text-gray-900">Aponte para o QR Code</h3>
        <p className="text-sm text-gray-500">O sistema identificará o equipamento automaticamente.</p>
      </div>

      <div className="flex flex-col w-full gap-3">
        <Button variant="outline" className="w-full h-12 border-2" onClick={onManualSelect}>
          <RefreshCw size={18} className="mr-2" />
          Selecionar Manualmente
        </Button>
        <Button variant="ghost" className="w-full h-12 text-gray-500" onClick={onClose}>
          Cancelar
        </Button>
      </div>

      <style>{`
        @keyframes scan {
          0% { top: 0; }
          100% { top: 100%; }
        }
        #qr-reader {
          border: none !important;
        }
        #qr-reader__dashboard {
          padding: 10px !important;
          background: white !important;
          border-top: 1px solid #eee !important;
        }
        #qr-reader__status_span {
          display: none !important;
        }
        #qr-reader__camera_selection {
          padding: 8px !important;
          border-radius: 8px !important;
          border: 1px solid #ddd !important;
          width: 100% !important;
          margin-bottom: 10px !important;
        }
        #qr-reader__dashboard_section_csr button {
          background: #E11D48 !important;
          color: white !important;
          border: none !important;
          padding: 8px 16px !important;
          border-radius: 8px !important;
          font-weight: 600 !important;
          cursor: pointer !important;
        }
      `}</style>
    </div>
  );
};
