import React, { useState } from 'react';
import { Send, AlertCircle, ShieldCheck } from 'lucide-react';
import { Peserta, StatusLomba } from '../types';

interface RegistrationFormProps {
  onRegisterSuccess: (peserta: Peserta) => void;
  onOpenAdmin: () => void;
}

export const RegistrationForm: React.FC<RegistrationFormProps> = ({ onRegisterSuccess, onOpenAdmin }) => {
  const [nama, setNama] = useState('');
  const [unit, setUnit] = useState('');
  const [lombaKaret, setLombaKaret] = useState<StatusLomba | ''>('');
  const [lombaAir, setLombaAir] = useState<StatusLomba | ''>('');
  const [lombaKerdus, setLombaKerdus] = useState<StatusLomba | ''>('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!nama.trim() || !unit.trim() || !lombaKaret || !lombaAir || !lombaKerdus) {
      setErrorMessage('Mohon isi semua data formulir pendaftaran dengan lengkap!');
      return;
    }

    setErrorMessage('');

    // Generate unique registration code: HUTRI-XXXXXX
    const randomCode = 'HUTRI-' + Math.random().toString(36).substring(2, 8).toUpperCase();

    const newPeserta: Peserta = {
      id: Date.now(),
      kode_registrasi: randomCode,
      nama: nama.trim(),
      unit: unit.trim(),
      lomba_tepung_karet: lombaKaret,
      lomba_estafet_air: lombaAir,
      lomba_tepung_kerdus: lombaKerdus,
      status_checkin: 'Belum',
      created_at: new Date().toISOString()
    };

    onRegisterSuccess(newPeserta);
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
                Casa Nawasena 17Fest 2026
              </h1>
              <p className="text-xs text-white/90 font-medium">Kenal Sebelum Kenal Banget Vol. II</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenAdmin}
            className="text-xs font-semibold bg-white text-[#CE2029] px-3.5 py-1.5 rounded-full inline-flex items-center gap-1.5 hover:bg-gray-100 transition uppercase tracking-wider shadow-sm cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" /> ADMIN LOGIN
          </button>
        </header>

        {/* Main Content Area */}
        <main className="max-w-6xl mx-auto px-4 py-8">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden flex flex-col lg:flex-row">
            
            {/* Left Side: Copywriting & Info */}
            <div className="w-full lg:w-5/12 p-6 sm:p-8 bg-white border-b lg:border-b-0 lg:border-r border-gray-200 flex flex-col justify-between">
              <div>
                <span className="bg-red-50 text-[#CE2029] text-[10px] font-bold px-2.5 py-1 rounded-sm uppercase tracking-wider border border-red-100 inline-block mb-3">
                  Pendaftaran Peserta
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 leading-tight">
                  Halo, Casanian! 👋
                </h2>
                <p className="text-gray-600 mt-3 text-sm leading-relaxed">
                  Yuk, ikut memeriahkan perayaan kemerdekaan Indonesia sekaligus membangun pertemanan baru antar tenant Casa Nawasena melalui berbagai aktivitas seru.
                </p>

                {/* Benefits List */}
                <div className="space-y-4 my-6">
                  <div className="flex gap-3 items-start">
                    <div className="text-xl p-1.5 bg-red-50 rounded-lg shrink-0">📸</div>
                    <div>
                      <p className="font-bold text-sm text-gray-800">Photobooth GRATIS</p>
                      <p className="text-xs text-gray-500 italic">Abadikan momen bersama teman baru.</p>
                    </div>
                  </div>
                  <div className="flex gap-3 items-start">
                    <div className="text-xl p-1.5 bg-red-50 rounded-lg shrink-0">🎁</div>
                    <div>
                      <p className="font-bold text-sm text-gray-800">Hadiah Menarik</p>
                      <p className="text-xs text-gray-500 italic">Untuk para pemenang lomba terhebat.</p>
                    </div>
                  </div>
                  <div className="flex gap-3 items-start">
                    <div className="text-xl p-1.5 bg-red-50 rounded-lg shrink-0">🧘</div>
                    <div>
                      <p className="font-bold text-sm text-gray-800">Gratis 1 Tiket Yoga Class</p>
                      <p className="text-xs text-gray-500 italic">Khusus peserta rangkaian kegiatan 17Fest.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Event Meta Box */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mt-4">
                <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-yellow-800 uppercase tracking-wide">
                  <div>
                    <p className="opacity-70 mb-0.5 text-[10px]">Periode Pendaftaran</p>
                    <p className="font-bold text-yellow-900">7 - 15 Agt 2026</p>
                  </div>
                  <div>
                    <p className="opacity-70 mb-0.5 text-[10px]">Hari Acara</p>
                    <p className="font-bold text-yellow-900">25 Agt 2026</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Side: Registration Form */}
            <div className="w-full lg:w-7/12 p-6 sm:p-8 bg-white flex flex-col justify-center">
              <div className="max-w-md mx-auto w-full">
                
                {errorMessage && (
                  <div className="bg-red-50 border border-red-200 text-red-800 p-3.5 rounded-xl mb-5 flex items-center gap-2.5 text-xs sm:text-sm">
                    <AlertCircle className="w-4 h-4 text-[#CE2029] shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label htmlFor="nama" className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-1">
                      1. Nama Kamu <span className="text-[#CE2029]">*</span>
                    </label>
                    <input
                      type="text"
                      id="nama"
                      value={nama}
                      onChange={(e) => setNama(e.target.value)}
                      placeholder="Masukkan nama lengkap..."
                      className="w-full border-b-2 border-gray-200 focus:border-[#CE2029] py-2 px-0 outline-none transition-colors text-sm font-medium text-gray-900"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="unit" className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-1">
                      2. Unit Casa <span className="text-[#CE2029]">*</span>
                    </label>
                    <input
                      type="text"
                      id="unit"
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      placeholder="Contoh: Unit A-12 / Tower 2"
                      className="w-full border-b-2 border-gray-200 focus:border-[#CE2029] py-2 px-0 outline-none transition-colors text-sm font-medium text-gray-900"
                      required
                    />
                  </div>

                  <div className="space-y-3 pt-2">
                    <p className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">
                      3. Pilihan Lomba <span className="text-[#CE2029]">*</span>
                    </p>

                    {/* Lomba 1: Tepung Karet */}
                    <div className="bg-gray-50 p-3.5 rounded-xl flex items-center justify-between border border-gray-100 gap-2">
                      <span className="text-xs font-semibold text-gray-700">Lomba Tepung Karet</span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setLombaKaret('Bersedia')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 border ${
                            lombaKaret === 'Bersedia'
                              ? 'bg-[#CE2029] text-white border-[#CE2029] shadow-sm'
                              : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-100'
                          }`}
                        >
                          ✓ Bersedia
                        </button>
                        <button
                          type="button"
                          onClick={() => setLombaKaret('Tidak Bersedia')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 border ${
                            lombaKaret === 'Tidak Bersedia'
                              ? 'bg-gray-800 text-white border-gray-800 shadow-sm'
                              : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-100'
                          }`}
                        >
                          ✕ Tidak
                        </button>
                      </div>
                    </div>

                    {/* Lomba 2: Estafet Air */}
                    <div className="bg-gray-50 p-3.5 rounded-xl flex items-center justify-between border border-gray-100 gap-2">
                      <span className="text-xs font-semibold text-gray-700">Lomba Estafet Air</span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setLombaAir('Bersedia')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 border ${
                            lombaAir === 'Bersedia'
                              ? 'bg-[#CE2029] text-white border-[#CE2029] shadow-sm'
                              : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-100'
                          }`}
                        >
                          ✓ Bersedia
                        </button>
                        <button
                          type="button"
                          onClick={() => setLombaAir('Tidak Bersedia')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 border ${
                            lombaAir === 'Tidak Bersedia'
                              ? 'bg-gray-800 text-white border-gray-800 shadow-sm'
                              : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-100'
                          }`}
                        >
                          ✕ Tidak
                        </button>
                      </div>
                    </div>

                    {/* Lomba 3: Tepung Kerdus */}
                    <div className="bg-gray-50 p-3.5 rounded-xl flex items-center justify-between border border-gray-100 gap-2">
                      <span className="text-xs font-semibold text-gray-700">Lomba Tepung Kerdus</span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setLombaKerdus('Bersedia')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 border ${
                            lombaKerdus === 'Bersedia'
                              ? 'bg-[#CE2029] text-white border-[#CE2029] shadow-sm'
                              : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-100'
                          }`}
                        >
                          ✓ Bersedia
                        </button>
                        <button
                          type="button"
                          onClick={() => setLombaKerdus('Tidak Bersedia')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 border ${
                            lombaKerdus === 'Tidak Bersedia'
                              ? 'bg-gray-800 text-white border-gray-800 shadow-sm'
                              : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-100'
                          }`}
                        >
                          ✕ Tidak
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-[#CE2029] text-white py-3.5 rounded-full font-bold text-xs sm:text-sm shadow-lg shadow-red-200 hover:bg-red-700 transition-all uppercase tracking-widest mt-4 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4" /> Daftar Sekarang
                  </button>
                </form>

              </div>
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

