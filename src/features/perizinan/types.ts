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
    value: "klinik",
    label: "Klinik",
    badgeColor: "bg-rose-500/10 text-rose-400 border-rose-500/20",
    hotkey: "1",
  },
  {
    value: "ngempit",
    label: "Ngempit",
    badgeColor: "bg-indigo-500/10 text-indigo-300 border-indigo-500/20",
    hotkey: "2",
  },
  {
    value: "toko_bangunan",
    label: "Toko Bangunan",
    badgeColor: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    hotkey: "3",
  },
  {
    value: "pijet",
    label: "Pijet",
    badgeColor: "bg-cyan-500/10 text-cyan-300 border-cyan-500/20",
    hotkey: "4",
  },
  {
    value: "keperluan_pondok",
    label: "Keperluan Pondok",
    badgeColor: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    hotkey: "5",
  },
  {
    value: "lainnya",
    label: "Lain-lain",
    badgeColor: "bg-zinc-800 text-zinc-300 border-zinc-700",
    hotkey: "6",
  },
];

export const DEFAULT_KEPERLUAN: PerizinanSantriKeperluanOptions =
  KEPERLUAN_ITEMS[0].value;