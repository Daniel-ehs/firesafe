import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Button } from './ui/Button';
import { Download, Printer } from 'lucide-react';

interface QRCodeGeneratorProps {
  value: string;
  title?: string;
  subtitle?: string;
}

export const QRCodeGenerator = ({ value, title, subtitle }: QRCodeGeneratorProps) => {
  const downloadQRCode = () => {
    const svg = document.getElementById('qr-code-svg');
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.download = `qrcode-${value}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  };

  return (
    <div className="flex flex-col items-center gap-6 p-8 bg-white rounded-2xl border-2 border-dashed border-gray-200">
      <div className="text-center">
        {title && <h4 className="text-lg font-bold text-gray-900">{title}</h4>}
        {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
      </div>

      <div className="p-4 bg-white rounded-xl shadow-inner border border-gray-100">
        <QRCodeSVG 
          id="qr-code-svg"
          value={value} 
          size={200} 
          level="H"
          includeMargin={true}
        />
      </div>

      <div className="flex gap-3 w-full">
        <Button variant="outline" className="flex-1" onClick={downloadQRCode}>
          <Download size={18} />
          Baixar PNG
        </Button>
        <Button variant="outline" className="flex-1" onClick={() => window.print()}>
          <Printer size={18} />
          Imprimir
        </Button>
      </div>
    </div>
  );
};
