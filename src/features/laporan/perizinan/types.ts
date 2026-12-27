// src/features/laporan/perizinan/types.ts
import type {
  MasterResponse,
  PerizinanSantriKeperluanOptions,
  PerizinanSantriResponse,
  PerizinanSantriStatusOptions,
  UsersResponse,
} from "@/types/pocketbase-types";

export type PerizinanLaporanExpanded = PerizinanSantriResponse<{
  santri?: MasterResponse;
  petugas_keluar?: UsersResponse;
  petugas_kembali?: UsersResponse;
}>;

export type PerizinanStatusFilter = "all" | PerizinanSantriStatusOptions;
export type PerizinanKeperluanFilter = "all" | PerizinanSantriKeperluanOptions;

export interface PerizinanLaporanFilters {
  startDate: string;
  endDate: string;
  status: PerizinanStatusFilter;
  keperluan: PerizinanKeperluanFilter;
  domisili: string;
  searchQuery: string;
}

export interface PerizinanLaporanStats {
  total: number;
  keluar: number;
  kembali: number;
  persenKembali: string;
}

export const KEPERLUAN_LABELS: Record<PerizinanSantriKeperluanOptions, string> = {
  ngempit: "Ngempit (Belanja)",
  klinik: "Klinik / Berobat",
  toko_bangunan: "Toko Bangunan",
  atm_bank: "ATM / Bank",
  tugas: "Tugas Kantor",
  lainnya: "Keperluan Lain",
};

export const STATUS_LABELS: Record<PerizinanSantriStatusOptions, string> = {
  keluar: "Di Luar",
  kembali: "Kembali",
};

export const KEPERLUAN_OPTIONS: PerizinanSantriKeperluanOptions[] = [
  "ngempit",
  "klinik",
  "toko_bangunan",
  "atm_bank",
  "tugas",
  "lainnya",
];

export const getKeperluanLabel = (
  keperluan?: PerizinanSantriKeperluanOptions | string | null
): string => {
  if (!keperluan) return "-";
  if (keperluan in KEPERLUAN_LABELS) {
    return KEPERLUAN_LABELS[keperluan as PerizinanSantriKeperluanOptions];
  }
  return keperluan;
};

export const getStatusLabel = (
  status?: PerizinanSantriStatusOptions | string | null
): string => {
  if (!status) return "-";
  if (status in STATUS_LABELS) {
    return STATUS_LABELS[status as PerizinanSantriStatusOptions];
  }
  return status;
};

export const extractIsoDate = (dateStr?: string | null): string => {
  if (!dateStr) return "";
  const match = dateStr.match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : "";
};

export const formatTanggalMasehi = (dateStr?: string | null): string => {
  const ymd = extractIsoDate(dateStr);
  if (!ymd) return "-";
  const [year, month, day] = ymd.split("-").map(Number);
  const dateObj = new Date(year, month - 1, day);
  if (Number.isNaN(dateObj.getTime())) return "-";
  return dateObj.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const formatPetugasName = (user?: UsersResponse): string => {
  if (!user) return "-";
  return user.name || user.username || "-";
};
