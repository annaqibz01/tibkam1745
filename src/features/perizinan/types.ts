// src/features/perizinan/types.ts
import type {
  PerizinanSantriResponse,
  PerizinanSantriKeperluanOptions,
  MasterResponse,
  UsersResponse,
} from "@/types/pocketbase-types";

export type PerizinanTabType = "aktif" | "riwayat";

export type PerizinanExpanded = PerizinanSantriResponse<{
  santri?: MasterResponse;
  petugas_keluar?: UsersResponse;
  petugas_kembali?: UsersResponse;
}>;

export interface KeperluanOptionItem {
  value: PerizinanSantriKeperluanOptions;
  label: string;
  badgeColor: string;
  hotkey: string;
}

export const KEPERLUAN_ITEMS: KeperluanOptionItem[] = [
  {
    value: "ngempit",
    label: "Ngempit (Belanja)",
    badgeColor: "bg-indigo-500/10 text-indigo-300 border-indigo-500/20",
    hotkey: "1",
  },
  {
    value: "klinik",
    label: "Klinik / Berobat",
    badgeColor: "bg-rose-500/10 text-rose-400 border-rose-500/20",
    hotkey: "2",
  },
  {
    value: "toko_bangunan",
    label: "Toko Bangunan",
    badgeColor: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    hotkey: "3",
  },
  {
    value: "atm_bank",
    label: "ATM / Bank",
    badgeColor: "bg-indigo-500/10 text-indigo-300 border-indigo-500/20",
    hotkey: "4",
  },
  {
    value: "tugas",
    label: "Tugas Kantor",
    badgeColor: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    hotkey: "5",
  },
  {
    value: "lainnya",
    label: "Keperluan Lain",
    badgeColor: "bg-zinc-800 text-zinc-300 border-zinc-700",
    hotkey: "6",
  },
];