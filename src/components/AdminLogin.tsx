import React, { useState } from 'react';
import { ShieldCheck, Key, ArrowLeft, LogIn, AlertTriangle } from 'lucide-react';

interface AdminLoginProps {
  onLoginSuccess: () => void;
  onBackToForm: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onLoginSuccess, onBackToForm }) => {
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'admin17fest' || password === 'admin') {
      setErrorMsg('');
      onLoginSuccess();
    } else {
      setErrorMsg('Password yang Anda masukkan salah! (Default: admin17fest)');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#111827] flex flex-col justify-between">
      <div className="flex-1 flex flex-col justify-center items-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-gray-200 p-6 sm:p-8">
          
          <div className="text-center mb-6">
            <span className="inline-flex items-center gap-1 bg-red-50 text-[#CE2029] text-[10px] font-bold px-3 py-1 rounded-full mb-3 uppercase tracking-wider border border-red-100">
              <ShieldCheck className="w-3.5 h-3.5 text-[#CE2029]" /> PANEL ADMIN
            </span>
            <h2 className="text-2xl font-black text-gray-900">Akses Panitia</h2>
            <p className="text-gray-500 text-xs mt-1">Casa Nawasena 17Fest 2026</p>
          </div>

          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl mb-4 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#CE2029] shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">
                Password Panitia
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Key className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password admin"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 focus:border-[#CE2029] focus:ring-2 focus:ring-[#CE2029]/20 outline-none text-sm"
                  required
                  autoFocus
                />
              </div>
              <p className="text-xs text-gray-500 mt-1.5">
                Default password: <code className="bg-gray-100 text-[#CE2029] px-1.5 py-0.5 rounded font-mono font-bold">admin17fest</code>
              </p>
            </div>

            <button
              type="submit"
              className="w-full bg-[#CE2029] hover:bg-red-700 text-white font-bold py-3.5 px-4 rounded-full shadow-lg shadow-red-200 transition flex items-center justify-center gap-2 text-xs uppercase tracking-widest cursor-pointer"
            >
              <LogIn className="w-4 h-4" /> Masuk Dashboard
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-gray-100 text-center">
            <button
              onClick={onBackToForm}
              className="text-xs text-gray-500 hover:text-[#CE2029] font-medium transition inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Form Pendaftaran
            </button>
          </div>

        </div>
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
