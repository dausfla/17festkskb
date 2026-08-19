import React, { useState, useMemo } from 'react';
import { Flag, QrCode, LogOut, FileSpreadsheet, Search, Filter, RotateCcw, ChevronLeft, ChevronRight, CheckCircle2, Clock, Users, UserCheck, UserX, Trophy } from 'lucide-react';
import { Peserta } from '../types';

interface AdminDashboardProps {
  pesertaList: Peserta[];
  onOpenScanner: () => void;
  onLogout: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ pesertaList, onOpenScanner, onLogout }) => {
  const [search, setSearch] = useState('');
  const [checkinFilter, setCheckinFilter] = useState<'Semua' | 'Sudah' | 'Belum'>('Semua');
  const [lombaFilter, setLombaFilter] = useState<'Semua' | 'karet' | 'air' | 'kerdus'>('Semua');
  const [page, setPage] = useState(1);
  const limit = 8;

  // Compute statistics
  const stats = useMemo(() => {
    const total = pesertaList.length;
    const sudah = pesertaList.filter(p => p.status_checkin === 'Sudah').length;
    const belum = total - sudah;
    const karet = pesertaList.filter(p => p.lomba_tepung_karet === 'Bersedia').length;
    const air = pesertaList.filter(p => p.lomba_estafet_air === 'Bersedia').length;
    const kerdus = pesertaList.filter(p => p.lomba_tepung_kerdus === 'Bersedia').length;
    return { total, sudah, belum, karet, air, kerdus };
  }, [pesertaList]);

  // Filter list
  const filteredList = useMemo(() => {
    return pesertaList.filter(p => {
      // Search
      const query = search.toLowerCase();
      const matchSearch = !search || p.nama.toLowerCase().includes(query) || p.unit.toLowerCase().includes(query) || p.kode_registrasi.toLowerCase().includes(query);

      // Checkin filter
      const matchCheckin = checkinFilter === 'Semua' || p.status_checkin === checkinFilter;

      // Lomba filter
      let matchLomba = true;
      if (lombaFilter === 'karet') matchLomba = p.lomba_tepung_karet === 'Bersedia';
      else if (lombaFilter === 'air') matchLomba = p.lomba_estafet_air === 'Bersedia';
      else if (lombaFilter === 'kerdus') matchLomba = p.lomba_tepung_kerdus === 'Bersedia';

      return matchSearch && matchCheckin && matchLomba;
    });
  }, [pesertaList, search, checkinFilter, lombaFilter]);

  // Pagination
  const totalPages = Math.ceil(filteredList.length / limit) || 1;
  const paginatedList = useMemo(() => {
    const start = (page - 1) * limit;
    return filteredList.slice(start, start + limit);
  }, [filteredList, page, limit]);

  // Export to CSV
  const handleExportCsv = () => {
    let csvContent = "\uFEFFNo,Kode Registrasi,Nama Peserta,Unit,Lomba Tepung Karet,Lomba Estafet Air,Lomba Tepung Kerdus,Status Check-in,Waktu Check-in,Tanggal Pendaftaran\n";

    filteredList.forEach((p, idx) => {
      const waktuCheckin = p.waktu_checkin ? new Date(p.waktu_checkin).toLocaleString('id-ID') : '-';
      const created = new Date(p.created_at).toLocaleString('id-ID');
      csvContent += `"${idx + 1}","${p.kode_registrasi}","${p.nama}","${p.unit}","${p.lomba_tepung_karet}","${p.lomba_estafet_air}","${p.lomba_tepung_kerdus}","${p.status_checkin}","${waktuCheckin}","${created}"\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Peserta_17Fest_CasaNawasena_${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const resetFilters = () => {
    setSearch('');
    setCheckinFilter('Semua');
    setLombaFilter('Semua');
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#111827] flex flex-col justify-between">
      <div>
        {/* Navbar Admin Header */}
        <nav className="bg-[#CE2029] text-white py-3.5 px-4 sm:px-8 shadow-md flex items-center justify-between relative overflow-hidden">
          {/* Festive Red-White Ribbon Bar */}
          <div className="absolute top-0 left-0 w-full h-1 flex pointer-events-none">
            <div className="flex-1 bg-white"></div>
            <div className="flex-1 bg-red-700"></div>
            <div className="flex-1 bg-white"></div>
            <div className="flex-1 bg-red-700"></div>
            <div className="flex-1 bg-white"></div>
            <div className="flex-1 bg-red-700"></div>
          </div>

          <div className="flex items-center gap-3 font-bold text-base sm:text-lg tracking-tight">
            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center p-1 shrink-0">
              <svg viewBox="0 0 24 24" className="fill-[#CE2029] w-full h-full">
                <path d="M12 2L4.5 20.29L5.21 21L12 18L18.79 21L19.5 20.29L12 2Z" />
              </svg>
            </div>
            <span>PANITIA 17FEST 2026</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenScanner}
              className="bg-white text-[#CE2029] hover:bg-gray-100 font-bold px-3.5 py-1.5 rounded-full text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-sm transition cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5" /> Scan QR
            </button>
            <button
              onClick={onLogout}
              className="bg-red-800/40 hover:bg-red-800/70 text-white px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1 border border-white/20 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </nav>

        {/* Main Container */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-12">
          
          {/* Title Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <span className="bg-red-50 text-[#CE2029] text-[10px] font-bold px-2.5 py-1 rounded-sm uppercase tracking-wider border border-red-100 inline-block mb-1">
                Dashboard Control
              </span>
              <h1 className="text-2xl font-black text-gray-900">Data Peserta & Status Check-in</h1>
              <p className="text-gray-500 text-xs sm:text-sm">Sistem Pendaftaran & Live QR Scanner Casa Nawasena 17Fest 2026</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={onOpenScanner}
                className="bg-[#CE2029] hover:bg-red-700 text-white font-bold px-4 py-2.5 rounded-full shadow-md text-xs uppercase tracking-wider flex items-center gap-2 transition cursor-pointer"
              >
                <QrCode className="w-4 h-4" /> Kamera Scanner
              </button>
              <button
                onClick={handleExportCsv}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2.5 rounded-full shadow-md text-xs uppercase tracking-wider flex items-center gap-2 transition cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" /> Ekspor CSV
              </button>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
            <div className="bg-white p-4 rounded-xl border border-gray-200 border-l-4 border-l-[#CE2029] shadow-sm">
              <div className="flex items-center gap-1 text-gray-500 text-[11px] uppercase font-bold tracking-wider mb-1">
                <Users className="w-3.5 h-3.5 text-[#CE2029]" /> Total
              </div>
              <div className="text-2xl font-black text-[#CE2029]">{stats.total}</div>
              <div className="text-[10px] text-gray-400">Peserta Terdaftar</div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-200 border-l-4 border-l-emerald-500 shadow-sm">
              <div className="flex items-center gap-1 text-gray-500 text-[11px] uppercase font-bold tracking-wider mb-1">
                <UserCheck className="w-3.5 h-3.5 text-emerald-600" /> Hadir
              </div>
              <div className="text-2xl font-black text-emerald-600">{stats.sudah}</div>
              <div className="text-[10px] text-gray-400">Sudah Check-in</div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-200 border-l-4 border-l-amber-500 shadow-sm">
              <div className="flex items-center gap-1 text-gray-500 text-[11px] uppercase font-bold tracking-wider mb-1">
                <UserX className="w-3.5 h-3.5 text-amber-600" /> Belum
              </div>
              <div className="text-2xl font-black text-amber-600">{stats.belum}</div>
              <div className="text-[10px] text-gray-400">Belum Check-in</div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-200 border-l-4 border-l-sky-500 shadow-sm">
              <div className="flex items-center gap-1 text-gray-500 text-[11px] uppercase font-bold tracking-wider mb-1">
                <Trophy className="w-3.5 h-3.5 text-sky-600" /> Karet
              </div>
              <div className="text-2xl font-black text-sky-600">{stats.karet}</div>
              <div className="text-[10px] text-gray-400">Bersedia</div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-200 border-l-4 border-l-indigo-500 shadow-sm">
              <div className="flex items-center gap-1 text-gray-500 text-[11px] uppercase font-bold tracking-wider mb-1">
                <Trophy className="w-3.5 h-3.5 text-indigo-600" /> Air
              </div>
              <div className="text-2xl font-black text-indigo-600">{stats.air}</div>
              <div className="text-[10px] text-gray-400">Bersedia</div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-200 border-l-4 border-l-purple-500 shadow-sm">
              <div className="flex items-center gap-1 text-gray-500 text-[11px] uppercase font-bold tracking-wider mb-1">
                <Trophy className="w-3.5 h-3.5 text-purple-600" /> Kerdus
              </div>
              <div className="text-2xl font-black text-purple-600">{stats.kerdus}</div>
              <div className="text-[10px] text-gray-400">Bersedia</div>
            </div>
          </div>

          {/* Filter Card */}
          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              
              {/* Search Input */}
              <div className="md:col-span-1 relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Cari nama, unit, kode..."
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-xl outline-none focus:border-[#CE2029]"
                />
              </div>

              {/* Checkin Filter */}
              <div>
                <select
                  value={checkinFilter}
                  onChange={(e) => { setCheckinFilter(e.target.value as any); setPage(1); }}
                  className="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-xl outline-none focus:border-[#CE2029] bg-white text-gray-700"
                >
                  <option value="Semua">Semua Status Check-in</option>
                  <option value="Sudah">Sudah Check-in</option>
                  <option value="Belum">Belum Check-in</option>
                </select>
              </div>

              {/* Lomba Filter */}
              <div>
                <select
                  value={lombaFilter}
                  onChange={(e) => { setLombaFilter(e.target.value as any); setPage(1); }}
                  className="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-xl outline-none focus:border-[#CE2029] bg-white text-gray-700"
                >
                  <option value="Semua">Semua Pilihan Lomba</option>
                  <option value="karet">Lomba Tepung Karet (Bersedia)</option>
                  <option value="air">Lomba Estafet Air (Bersedia)</option>
                  <option value="kerdus">Lomba Tepung Kerdus (Bersedia)</option>
                </select>
              </div>

              {/* Reset Filter Button */}
              <div className="flex gap-2">
                <button
                  onClick={resetFilters}
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold px-3 py-2 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-1 border border-gray-300 transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset Filter
                </button>
              </div>

            </div>
          </div>

          {/* Table Card */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden mb-6">
            <div className="p-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-bold text-gray-800 text-xs sm:text-sm uppercase tracking-wider flex items-center gap-2">
                <Filter className="w-4 h-4 text-[#CE2029]" /> Daftar Peserta Terdaftar ({filteredList.length})
              </h3>
              <span className="text-xs text-gray-500 font-medium">Halaman {page} dari {totalPages}</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-gray-100 text-gray-600 font-semibold uppercase text-[11px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4">#</th>
                    <th className="py-3 px-4">Kode</th>
                    <th className="py-3 px-4">Nama Peserta</th>
                    <th className="py-3 px-4">Unit</th>
                    <th className="py-3 px-4">Tepung Karet</th>
                    <th className="py-3 px-4">Estafet Air</th>
                    <th className="py-3 px-4">Tepung Kerdus</th>
                    <th className="py-3 px-4">Kehadiran</th>
                    <th className="py-3 px-4">Waktu Daftar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginatedList.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="text-center py-8 text-gray-400">
                        Tidak ada peserta yang cocok dengan kriteria filter.
                      </td>
                    </tr>
                  ) : (
                    paginatedList.map((p, idx) => (
                      <tr key={p.id} className="hover:bg-red-50/40 transition">
                        <td className="py-3.5 px-4 text-gray-400">{(page - 1) * limit + idx + 1}</td>
                        <td className="py-3.5 px-4">
                          <span className="bg-red-50 border border-red-100 text-[#CE2029] font-mono font-extrabold px-2 py-1 rounded text-xs">
                            {p.kode_registrasi}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-gray-900">{p.nama}</td>
                        <td className="py-3.5 px-4">
                          <span className="bg-gray-100 text-gray-800 px-2 py-0.5 rounded text-xs font-semibold border border-gray-200">
                            {p.unit}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          {p.lomba_tepung_karet === 'Bersedia' ? (
                            <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-xs font-bold border border-emerald-200">✓ Ya</span>
                          ) : (
                            <span className="text-gray-400 text-xs">Tidak</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          {p.lomba_estafet_air === 'Bersedia' ? (
                            <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-xs font-bold border border-emerald-200">✓ Ya</span>
                          ) : (
                            <span className="text-gray-400 text-xs">Tidak</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          {p.lomba_tepung_kerdus === 'Bersedia' ? (
                            <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-xs font-bold border border-emerald-200">✓ Ya</span>
                          ) : (
                            <span className="text-gray-400 text-xs">Tidak</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          {p.status_checkin === 'Sudah' ? (
                            <div>
                              <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 text-xs font-extrabold px-2.5 py-1 rounded-full">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Sudah Check-in
                              </span>
                              {p.waktu_checkin && (
                                <div className="text-[10px] text-gray-400 mt-0.5">
                                  {new Date(p.waktu_checkin).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 text-xs font-extrabold px-2.5 py-1 rounded-full">
                              <Clock className="w-3 h-3 text-amber-600" /> Belum Scan
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-gray-400">
                          {new Date(p.created_at).toLocaleDateString('id-ID')}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="p-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
                <span className="text-xs text-gray-500">
                  Menampilkan {paginatedList.length} dari {filteredList.length} total hasil
                </span>
                <div className="flex items-center gap-1">
                  <button
                    disabled={page <= 1}
                    onClick={() => setPage(page - 1)}
                    className="p-1.5 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-bold px-3 text-gray-700">
                    {page} / {totalPages}
                  </span>
                  <button
                    disabled={page >= totalPages}
                    onClick={() => setPage(page + 1)}
                    className="p-1.5 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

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
