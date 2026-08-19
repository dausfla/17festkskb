export type StatusLomba = 'Bersedia' | 'Tidak Bersedia';
export type StatusCheckin = 'Belum' | 'Sudah';

export interface Peserta {
  id: number;
  kode_registrasi: string;
  nama: string;
  unit: string;
  lomba_tepung_karet: StatusLomba;
  lomba_estafet_air: StatusLomba;
  lomba_tepung_kerdus: StatusLomba;
  status_checkin: StatusCheckin;
  waktu_checkin?: string | null;
  created_at: string;
}

export interface StatSummary {
  total: number;
  sudahCheckin: number;
  belumCheckin: number;
  tepungKaret: number;
  estafetAir: number;
  tepungKerdus: number;
}
