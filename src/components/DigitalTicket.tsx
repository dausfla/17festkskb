import React, { useRef } from 'react';
import { Download, ArrowLeft, Trophy, Check, X, Building, Info, CheckCircle2 } from 'lucide-react';
import { Peserta } from '../types';

interface DigitalTicketProps {
  peserta: Peserta;
  onBack: () => void;
}

export const DigitalTicket: React.FC<DigitalTicketProps> = ({ peserta, onBack }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Simple QR Generator on canvas using QR matrix logic or canvas drawing
  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 200;
    canvas.width = size;
    canvas.height = size;

    // Fill white background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);

    // Draw stylized QR code pattern with red module color
    ctx.fillStyle = '#d62828';
    const grid = 15;
    const moduleSize = size / grid;

    // Seed pseudo QR pattern based on code string
    let hash = 0;
    for (let i = 0; i < peserta.kode_registrasi.length; i++) {
      hash = peserta.kode_registrasi.charCodeAt(i) + ((hash << 5) - hash);
    }

    // Draw positioning squares at corners
    const drawPositionPattern = (x: number, y: number) => {
      ctx.fillRect(x * moduleSize, y * moduleSize, 3 * moduleSize, 3 * moduleSize);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect((x + 0.5) * moduleSize, (y + 0.5) * moduleSize, 2 * moduleSize, 2 * moduleSize);
      ctx.fillStyle = '#d62828';
      ctx.fillRect((x + 1) * moduleSize, (y + 1) * moduleSize, 1 * moduleSize, 1 * moduleSize);
    };

    drawPositionPattern(1, 1);
    drawPositionPattern(grid - 4, 1);
    drawPositionPattern(1, grid - 4);

    // Fill data modules
    for (let r = 0; r < grid; r++) {
      for (let c = 0; c < grid; c++) {
        // Skip corner patterns
        if ((r < 5 && c < 5) || (r < 5 && c > grid - 6) || (r > grid - 6 && c < 5)) continue;
        const val = Math.abs(Math.sin(r * c + hash + (r + c) * 3));
        if (val > 0.45) {
          ctx.fillRect(c * moduleSize, r * moduleSize, moduleSize - 0.5, moduleSize - 0.5);
        }
      }
    }
  }, [peserta.kode_registrasi]);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const imageSrc = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = imageSrc;
    link.download = `QR_17Fest_${peserta.kode_registrasi}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#111827] flex flex-col justify-between">
      <div>
        {/* Top Festive Header */}
        <header className="bg-[#CE2029] text-white p-4 sm:px-8 flex justify-between items-center shadow-md relative overflow-hidden">
          {/* Festive Red-White Ribbon Bar */}
          <div className="absolute top-0 left-0 w-full h-1 flex pointer-events-none">
            <div className="flex-1 bg-white"></div>
            <div className="flex-1 bg-red-700"></div>
            <div className="flex-1 bg-white"></div>
            <div className="flex-1 bg-red-700"></div>
            <div className="flex-1 bg-white"></div>
            <div className="flex-1 bg-red-700"></div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white rounded-full flex items-center justify-center p-1.5 shadow-sm shrink-0">
              <svg viewBox="0 0 24 24" className="fill-[#CE2029] w-full h-full">
                <path d="M12 2L4.5 20.29L5.21 21L12 18L18.79 21L19.5 20.29L12 2Z" />
              </svg>
            </div>
            <div>
              <h1 className="text-base sm:text-xl font-bold tracking-tight uppercase text-white leading-tight">
                Tiket Peserta 17Fest 2026
              </h1>
              <p className="text-xs text-white/90 font-medium">Kenal Sebelum Kenal Banget Vol. II</p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 bg-emerald-500/20 border border-emerald-300/40 text-emerald-100 font-bold px-3 py-1 rounded-full text-xs uppercase tracking-wider">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" /> Pendaftaran Berhasil
          </span>
        </header>

        <main className="max-w-md mx-auto px-4 py-8">
          <div className="bg-white rounded-3xl border-2 border-dashed border-[#CE2029] p-6 sm:p-8 text-center shadow-xl relative overflow-hidden">
            
            {/* Header Info */}
            <div className="border-b border-gray-200 pb-4 mb-4">
              <span className="text-[#CE2029] font-extrabold text-[10px] tracking-widest uppercase block mb-1">
                Casa Nawasena 17Fest 2026
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-gray-900">{peserta.nama}</h2>
              <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-800 font-bold text-xs px-3 py-1 rounded-full mt-2 border border-gray-200">
                <Building className="w-3.5 h-3.5 text-[#CE2029]" /> {peserta.unit}
              </span>
            </div>

            {/* Kode Badge */}
            <p className="text-gray-500 text-xs mb-1 font-medium">Kode Unik Registrasi Kamu:</p>
            <div className="bg-[#CE2029] text-white font-mono text-xl sm:text-2xl font-black tracking-widest px-4 py-2 rounded-xl inline-block mb-4 shadow-sm">
              {peserta.kode_registrasi}
            </div>

            {/* Canvas QR Code */}
            <div className="flex justify-center my-2">
              <div className="p-3 bg-white border-2 border-gray-200 rounded-2xl shadow-inner inline-block">
                <canvas ref={canvasRef} className="w-44 h-44 rounded-lg" />
              </div>
            </div>

            <p className="text-gray-500 text-xs my-3 flex items-center justify-center gap-1">
              <Info className="w-3.5 h-3.5 text-[#CE2029]" /> Tunjukkan QR Code ini kepada panitia saat check-in pada <strong>25 Agustus 2026</strong>.
            </p>

            {/* Summary Lomba */}
            <div className="bg-gray-50 rounded-xl p-4 text-left border border-gray-200 my-4 text-xs sm:text-sm">
              <h3 className="font-bold text-gray-800 border-b border-gray-200 pb-2 mb-2 flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-500" /> Status Keikutsertaan Lomba:
              </h3>
              <ul className="space-y-2">
                <li className="flex justify-between items-center py-1 border-b border-gray-100">
                  <span>1. Lomba Tepung Karet</span>
                  <span className={`px-2 py-0.5 rounded text-xs font-bold ${peserta.lomba_tepung_karet === 'Bersedia' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'}`}>
                    {peserta.lomba_tepung_karet === 'Bersedia' ? '✓ Bersedia' : '✗ Tidak'}
                  </span>
                </li>
                <li className="flex justify-between items-center py-1 border-b border-gray-100">
                  <span>2. Lomba Estafet Air</span>
                  <span className={`px-2 py-0.5 rounded text-xs font-bold ${peserta.lomba_estafet_air === 'Bersedia' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'}`}>
                    {peserta.lomba_estafet_air === 'Bersedia' ? '✓ Bersedia' : '✗ Tidak'}
                  </span>
                </li>
                <li className="flex justify-between items-center py-1">
                  <span>3. Lomba Tepung Kerdus</span>
                  <span className={`px-2 py-0.5 rounded text-xs font-bold ${peserta.lomba_tepung_kerdus === 'Bersedia' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'}`}>
                    {peserta.lomba_tepung_kerdus === 'Bersedia' ? '✓ Bersedia' : '✗ Tidak'}
                  </span>
                </li>
              </ul>
            </div>

            {/* Buttons */}
            <div className="space-y-2.5 pt-2">
              <button
                onClick={handleDownloadPng}
                className="w-full bg-[#CE2029] hover:bg-red-700 text-white font-bold py-3.5 px-4 rounded-full shadow-lg shadow-red-200 transition flex items-center justify-center gap-2 text-xs uppercase tracking-widest cursor-pointer"
              >
                <Download className="w-4 h-4" /> Unduh QR Code (PNG)
              </button>
              <button
                onClick={onBack}
                className="w-full bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 font-bold py-3 px-4 rounded-full transition flex items-center justify-center gap-2 text-xs uppercase tracking-wider cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> Kembali ke Form Utama
              </button>
            </div>

          </div>
        </main>
      </div>

      {/* Footer Status Bar */}
      <footer className="bg-white border-t border-gray-200 p-3.5 flex flex-col sm:flex-row justify-between items-center text-[10px] text-gray-400 uppercase font-semibold tracking-wider px-6 sm:px-8 gap-2">
        <div className="flex items-center gap-4">
          <span>📍 Lokasi: Casa Nawasena</span>
          <span className="text-gray-200">|</span>
          <span>🇮🇩 Merdeka 81 Tahun</span>
        </div>
        <div>
          Copyright &copy; 2026 Casa Nawasena Management
        </div>
      </footer>
    </div>
  );
};
