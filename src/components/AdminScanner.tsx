import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Camera, CameraOff, ArrowLeft, CheckCircle2, AlertTriangle, XCircle, Keyboard, RefreshCw, Trophy, Video, VideoOff } from 'lucide-react';
import jsQR from 'jsqr';
import { Peserta } from '../types';

interface AdminScannerProps {
  pesertaList: Peserta[];
  onCheckinSuccess: (kode: string) => void;
  onBackToDashboard: () => void;
}

export const AdminScanner: React.FC<AdminScannerProps> = ({ pesertaList, onCheckinSuccess, onBackToDashboard }) => {
  const [inputKode, setInputKode] = useState('');
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanResult, setScanResult] = useState<{
    status: 'success' | 'warning' | 'error' | null;
    message: string;
    peserta?: Peserta;
  }>({ status: null, message: '' });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const lastScannedCodeRef = useRef<string | null>(null);
  const scanCooldownRef = useRef<boolean>(false);

  const handleProcessCode = useCallback((kodeRaw: string) => {
    const kode = kodeRaw.trim().toUpperCase();
    if (!kode) return;

    // Prevent immediate duplicate scans within 3 seconds
    if (scanCooldownRef.current && lastScannedCodeRef.current === kode) {
      return;
    }

    lastScannedCodeRef.current = kode;
    scanCooldownRef.current = true;
    setTimeout(() => {
      scanCooldownRef.current = false;
    }, 3000);

    const peserta = pesertaList.find(p => p.kode_registrasi.toUpperCase() === kode);

    if (!peserta) {
      setScanResult({
        status: 'error',
        message: 'Kode QR tidak valid / tidak terdaftar!'
      });
      return;
    }

    if (peserta.status_checkin === 'Sudah') {
      const waktu = peserta.waktu_checkin ? new Date(peserta.waktu_checkin).toLocaleTimeString('id-ID') : 'sebelumnya';
      setScanResult({
        status: 'warning',
        message: `Peserta ini sudah check-in sebelumnya pada pukul ${waktu}!`,
        peserta
      });
      return;
    }

    // Perform check-in
    onCheckinSuccess(kode);

    setScanResult({
      status: 'success',
      message: `Check-in Berhasil! Selamat datang, ${peserta.nama}`,
      peserta: { ...peserta, status_checkin: 'Sudah', waktu_checkin: new Date().toISOString() }
    });
  }, [pesertaList, onCheckinSuccess]);

  // Stop camera stream cleanly
  const stopCamera = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsScanning(false);
  }, []);

  // Start camera stream
  const startCamera = useCallback(async () => {
    stopCamera();
    setCameraError(null);

    try {
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: 'environment',
          width: { ideal: 640 },
          height: { ideal: 480 }
        }
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true'); // Required for iOS Safari
        await videoRef.current.play();
        setIsScanning(true);
      }
    } catch (err: any) {
      console.warn('Camera access error:', err);
      // Fallback try simple video constraints
      try {
        const fallbackStream = await navigator.mediaDevices.getUserMedia({ video: true });
        streamRef.current = fallbackStream;
        if (videoRef.current) {
          videoRef.current.srcObject = fallbackStream;
          videoRef.current.setAttribute('playsinline', 'true');
          await videoRef.current.play();
          setIsScanning(true);
        }
      } catch (fallbackErr: any) {
        setCameraError('Kamera tidak dapat diakses atau tidak diizinkan di perangkat ini.');
        setIsScanning(false);
      }
    }
  }, [stopCamera]);

  // Toggle camera button handler
  const handleToggleCamera = () => {
    if (isCameraActive) {
      setIsCameraActive(false);
      stopCamera();
    } else {
      setIsCameraActive(true);
    }
  };

  // Manage camera lifecycle based on state
  useEffect(() => {
    if (isCameraActive) {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isCameraActive, startCamera, stopCamera]);

  // QR Code detection frame loop
  useEffect(() => {
    let active = true;

    const scanFrame = () => {
      if (!active || !isCameraActive || !videoRef.current) return;

      const video = videoRef.current;
      if (video.readyState === video.HAVE_ENOUGH_DATA) {
        const canvas = canvasRef.current || document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });

        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const qrCode = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'dontInvert',
          });

          if (qrCode && qrCode.data) {
            handleProcessCode(qrCode.data);
          }
        }
      }

      if (active && isCameraActive) {
        animFrameRef.current = requestAnimationFrame(scanFrame);
      }
    };

    if (isScanning) {
      animFrameRef.current = requestAnimationFrame(scanFrame);
    }

    return () => {
      active = false;
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [isScanning, isCameraActive, handleProcessCode]);

  const handleSubmitManual = (e: React.FormEvent) => {
    e.preventDefault();
    handleProcessCode(inputKode);
    setInputKode('');
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#111827] flex flex-col justify-between">
      <div>
        {/* Header */}
        <header className="bg-[#CE2029] text-white py-3.5 px-4 sm:px-8 shadow-md flex items-center justify-between relative overflow-hidden">
          {/* Festive Red-White Ribbon Bar */}
          <div className="absolute top-0 left-0 w-full h-1 flex pointer-events-none">
            <div className="flex-1 bg-white"></div>
            <div className="flex-1 bg-red-700"></div>
            <div className="flex-1 bg-white"></div>
            <div className="flex-1 bg-red-700"></div>
            <div className="flex-1 bg-white"></div>
            <div className="flex-1 bg-red-700"></div>
          </div>

          <button
            onClick={onBackToDashboard}
            className="text-white hover:text-red-100 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Dashboard
          </button>
          <div className="font-extrabold text-sm sm:text-base flex items-center gap-2 uppercase tracking-wide">
            <Camera className="w-4 h-4" /> Scan QR Kehadiran
          </div>
        </header>

        <main className="max-w-xl mx-auto px-4 py-8">
          
          {/* Scanner Card */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden mb-6">
            <div className="bg-[#CE2029] text-white p-4 text-center">
              <h2 className="font-extrabold text-base sm:text-lg flex items-center justify-center gap-2 uppercase tracking-wider">
                <Camera className="w-5 h-5" /> Pemindai QR Code Panitia
              </h2>
              <p className="text-white/90 text-xs mt-0.5 font-medium">Arahkan kamera ke QR Code tiket atau gunakan input manual</p>
            </div>

            <div className="p-6 text-center space-y-4">
              
              {/* Camera Status Bar & Toggle Button */}
              <div className="flex items-center justify-between bg-gray-50 p-3 rounded-xl border border-gray-200">
                <div className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${isCameraActive && !cameraError ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'}`} />
                  <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Status: {isCameraActive ? (cameraError ? 'Gagal Akses' : 'Kamera Aktif') : 'Kamera Mati'}
                  </span>
                </div>

                {/* Main Toggle Button */}
                <button
                  onClick={handleToggleCamera}
                  className={`px-4 py-2 rounded-full font-bold text-xs uppercase tracking-wider shadow-md transition flex items-center gap-2 cursor-pointer ${
                    isCameraActive
                      ? 'bg-gray-800 hover:bg-gray-900 text-white'
                      : 'bg-[#CE2029] hover:bg-red-700 text-white'
                  }`}
                >
                  {isCameraActive ? (
                    <>
                      <VideoOff className="w-4 h-4 text-red-400" /> Matikan Kamera
                    </>
                  ) : (
                    <>
                      <Video className="w-4 h-4 text-emerald-400" /> Aktifkan Kamera
                    </>
                  )}
                </button>
              </div>

              {/* Viewfinder Video Frame / Static Fallback */}
              <div className="relative w-64 h-64 mx-auto bg-gray-900 rounded-2xl overflow-hidden border-4 border-[#CE2029] flex flex-col items-center justify-center text-white shadow-inner">
                {/* Live Video Feed */}
                <video
                  ref={videoRef}
                  className={`absolute inset-0 w-full h-full object-cover ${isCameraActive && !cameraError ? 'block' : 'hidden'}`}
                  muted
                />
                
                {/* Overlay Scanning Guide */}
                {isCameraActive && !cameraError && (
                  <div className="absolute inset-4 border-2 border-dashed border-red-500/80 rounded-xl pointer-events-none flex flex-col justify-between p-2">
                    <div className="flex justify-between">
                      <div className="w-3 h-3 border-t-2 border-l-2 border-red-500" />
                      <div className="w-3 h-3 border-t-2 border-r-2 border-red-500" />
                    </div>
                    <div className="bg-black/60 backdrop-blur-xs text-white text-[10px] font-mono py-1 px-2 rounded text-center">
                      Mencari QR Code...
                    </div>
                    <div className="flex justify-between">
                      <div className="w-3 h-3 border-b-2 border-l-2 border-red-500" />
                      <div className="w-3 h-3 border-b-2 border-r-2 border-red-500" />
                    </div>
                  </div>
                )}

                {/* Camera OFF or Error Placeholder */}
                {(!isCameraActive || cameraError) && (
                  <div className="p-4 text-center z-10 flex flex-col items-center">
                    <CameraOff className="w-12 h-12 text-gray-500 mb-2" />
                    <p className="text-xs font-bold text-gray-300">
                      {cameraError ? 'Kamera Tidak Tersedia' : 'Kamera Sedang Dinonaktifkan'}
                    </p>
                    <p className="text-[10px] text-gray-400 mt-1 max-w-[200px]">
                      {cameraError
                        ? cameraError
                        : 'Klik "Aktifkan Kamera" untuk memindai QR Code secara otomatis.'}
                    </p>
                    {cameraError && (
                      <button
                        onClick={startCamera}
                        className="mt-3 bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold px-3 py-1.5 rounded-full flex items-center gap-1 cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" /> Coba Lagi
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Hidden canvas for video frame extraction */}
              <canvas ref={canvasRef} className="hidden" />

              {/* Quick Test Preset Buttons */}
              <div className="pt-2">
                <p className="text-[11px] text-gray-500 font-bold uppercase tracking-wider mb-2">
                  Atau Tes Langsung Klik Contoh Kode dari Database:
                </p>
                <div className="flex flex-wrap justify-center gap-1.5">
                  {pesertaList.slice(0, 4).map(p => (
                    <button
                      key={p.id}
                      onClick={() => handleProcessCode(p.kode_registrasi)}
                      className="bg-gray-100 hover:bg-red-50 text-gray-700 hover:text-[#CE2029] font-mono text-xs font-bold px-2.5 py-1 rounded-lg border border-gray-300 transition cursor-pointer"
                    >
                      {p.kode_registrasi} ({p.nama.split(' ')[0]})
                    </button>
                  ))}
                </div>
              </div>

              {/* Scan Feedback Result Alert */}
              {scanResult.status && (
                <div
                  className={`p-4 rounded-xl text-left border text-xs sm:text-sm shadow-sm ${
                    scanResult.status === 'success'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : scanResult.status === 'warning'
                      ? 'bg-amber-50 border-amber-300 text-amber-900'
                      : 'bg-red-50 border-red-300 text-red-900'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {scanResult.status === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />}
                    {scanResult.status === 'warning' && <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />}
                    {scanResult.status === 'error' && <XCircle className="w-5 h-5 text-[#CE2029] shrink-0 mt-0.5" />}
                    <div className="flex-1">
                      <p className="font-bold">{scanResult.message}</p>
                      
                      {scanResult.peserta && (
                        <div className="mt-3 bg-white p-3 rounded-lg border border-gray-200 text-gray-800 space-y-1">
                          <div className="flex justify-between font-bold">
                            <span>{scanResult.peserta.nama}</span>
                            <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-[11px]">{scanResult.peserta.unit}</span>
                          </div>
                          <div className="text-gray-500 text-[11px] font-mono">Kode: {scanResult.peserta.kode_registrasi}</div>
                          
                          <div className="border-t border-gray-100 pt-1.5 mt-1.5 text-[11px]">
                            <span className="font-semibold text-gray-600 block mb-1">Lomba yang Diikuti:</span>
                            <div className="flex flex-wrap gap-1">
                              {scanResult.peserta.lomba_tepung_karet === 'Bersedia' && <span className="bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-medium">✓ Tepung Karet</span>}
                              {scanResult.peserta.lomba_estafet_air === 'Bersedia' && <span className="bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-medium">✓ Estafet Air</span>}
                              {scanResult.peserta.lomba_tepung_kerdus === 'Bersedia' && <span className="bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-medium">✓ Tepung Kerdus</span>}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Manual Input Fallback Form */}
              <form onSubmit={handleSubmitManual} className="border-t border-gray-100 pt-4 text-left">
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                  <Keyboard className="w-4 h-4 text-[#CE2029]" /> Input Kode Registrasi Manual
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={inputKode}
                    onChange={(e) => setInputKode(e.target.value)}
                    placeholder="Contoh: HUTRI-7A8K9M"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-xl outline-none focus:border-[#CE2029] text-xs sm:text-sm font-mono uppercase"
                  />
                  <button
                    type="submit"
                    className="bg-[#CE2029] hover:bg-red-700 text-white font-bold px-4 py-2 rounded-full text-xs uppercase tracking-wider shadow cursor-pointer"
                  >
                    Verifikasi
                  </button>
                </div>
              </form>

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

