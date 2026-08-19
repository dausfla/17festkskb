import React, { useState, useEffect } from 'react';
import { RegistrationForm } from './components/RegistrationForm';
import { DigitalTicket } from './components/DigitalTicket';
import { AdminLogin } from './components/AdminLogin';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminScanner } from './components/AdminScanner';
import { Peserta } from './types';

const initialPesertaList: Peserta[] = [
  {
    id: 1,
    kode_registrasi: 'HUTRI-A1B2C3',
    nama: 'Budi Santoso',
    unit: 'Unit 102',
    lomba_tepung_karet: 'Bersedia',
    lomba_estafet_air: 'Bersedia',
    lomba_tepung_kerdus: 'Tidak Bersedia',
    status_checkin: 'Sudah',
    waktu_checkin: '2026-08-25T08:30:00.000Z',
    created_at: '2026-08-08T10:15:00.000Z'
  },
  {
    id: 2,
    kode_registrasi: 'HUTRI-X9Y8Z7',
    nama: 'Siti Rahma',
    unit: 'Unit 305',
    lomba_tepung_karet: 'Bersedia',
    lomba_estafet_air: 'Tidak Bersedia',
    lomba_tepung_kerdus: 'Bersedia',
    status_checkin: 'Belum',
    waktu_checkin: null,
    created_at: '2026-08-09T14:22:00.000Z'
  },
  {
    id: 3,
    kode_registrasi: 'HUTRI-C4D5E6',
    nama: 'Agus Setiawan',
    unit: 'Unit 201',
    lomba_tepung_karet: 'Tidak Bersedia',
    lomba_estafet_air: 'Bersedia',
    lomba_tepung_kerdus: 'Bersedia',
    status_checkin: 'Belum',
    waktu_checkin: null,
    created_at: '2026-08-10T09:05:00.000Z'
  }
];

export default function App() {
  const [view, setView] = useState<'form' | 'ticket' | 'admin-login' | 'admin-dashboard' | 'admin-scanner'>('form');
  const [pesertaList, setPesertaList] = useState<Peserta[]>(() => {
    const saved = localStorage.getItem('casa17fest_peserta');
    return saved ? JSON.parse(saved) : initialPesertaList;
  });
  const [activePeserta, setActivePeserta] = useState<Peserta | null>(null);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  useEffect(() => {
    localStorage.setItem('casa17fest_peserta', JSON.stringify(pesertaList));
  }, [pesertaList]);

  const handleRegisterSuccess = (newPeserta: Peserta) => {
    setPesertaList(prev => [newPeserta, ...prev]);
    setActivePeserta(newPeserta);
    setView('ticket');
  };

  const handleCheckinSuccess = (kode: string) => {
    setPesertaList(prev => prev.map(p => {
      if (p.kode_registrasi.toUpperCase() === kode.toUpperCase()) {
        return {
          ...p,
          status_checkin: 'Sudah',
          waktu_checkin: new Date().toISOString()
        };
      }
      return p;
    }));
  };

  return (
    <div className="relative min-h-screen">
      {/* Main View Switcher */}
      {view === 'form' && (
        <RegistrationForm
          onRegisterSuccess={handleRegisterSuccess}
          onOpenAdmin={() => setView(isAdminLoggedIn ? 'admin-dashboard' : 'admin-login')}
        />
      )}

      {view === 'ticket' && activePeserta && (
        <DigitalTicket
          peserta={activePeserta}
          onBack={() => setView('form')}
        />
      )}

      {view === 'admin-login' && (
        <AdminLogin
          onLoginSuccess={() => {
            setIsAdminLoggedIn(true);
            setView('admin-dashboard');
          }}
          onBackToForm={() => setView('form')}
        />
      )}

      {view === 'admin-dashboard' && (
        <AdminDashboard
          pesertaList={pesertaList}
          onOpenScanner={() => setView('admin-scanner')}
          onLogout={() => {
            setIsAdminLoggedIn(false);
            setView('form');
          }}
        />
      )}

      {view === 'admin-scanner' && (
        <AdminScanner
          pesertaList={pesertaList}
          onCheckinSuccess={handleCheckinSuccess}
          onBackToDashboard={() => setView('admin-dashboard')}
        />
      )}
    </div>
  );
}
