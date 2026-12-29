// src/features/perizinan/utils/rapidScanHelpers.ts
import { ClientResponseError } from "pocketbase";
import { pb } from "@/lib/pocketbase";
import { parsePocketBaseError } from "@/utils/errorHandler";
import { escapePbFilterValue, getLocalDayRangeFilter } from "@/utils/pbFilter";
import { dapatkanDetailWis } from "@/utils/waktuIstiwa";
import type {
  MasterResponse,
  KalenderHijriyahResponse,
  PerizinanSantriKeperluanOptions,
} from "@/types/pocketbase-types";
import type { PerizinanExpanded } from "../types";

export const SCAN_COOLDOWN_SECONDS = 60;

export interface LastResultState {
  status: "idle" | "success_keluar" | "success_kembali" | "pending_form" | "error";
  message: string;
  santri?: MasterResponse;
  activePerizinan?: PerizinanExpanded;
  fotoUrl?: string;
  waktuKeluar?: string;
  waktuKembali?: string;
  durasiDiLuar?: string;
  izinHariIniCount?: number;
  izinTerakhirHariIni?: {
    keperluan: string;
    waktu_kembali_wis?: string;
  };
}

export function hitungDurasi(startTimeStr: string): string {
  const start = new Date(startTimeStr).getTime();
  const now = Date.now();
  const diffMinutes = Math.max(0, Math.floor((now - start) / 60000));

  if (diffMinutes < 60) {
    return `${diffMinutes} Menit`;
  }
  const jam = Math.floor(diffMinutes / 60);
  const sisaMenit = diffMinutes % 60;
  return sisaMenit > 0 ? `${jam} Jam ${sisaMenit} Menit` : `${jam} Jam`;
}

export function getErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) {
    if (err instanceof ClientResponseError) {
      return parsePocketBaseError(err) || err.message;
    }
    return err.message;
  }
  return parsePocketBaseError(err) || fallback;
}

function isNotFoundError(err: unknown): boolean {
  return err instanceof ClientResponseError && err.status === 404;
}

export type CheckInAttemptResult =
  | { found: false }
  | { found: true; result: LastResultState };

export async function processCheckInIfActive(
  queryCode: string,
  currentUserId: string
): Promise<CheckInAttemptResult> {
  const escapedCode = escapePbFilterValue(queryCode);
  let activeRecord: PerizinanExpanded;

  try {
    activeRecord = await pb
      .collection("perizinan_santri")
      .getFirstListItem<PerizinanExpanded>(
        `id_pps = "${escapedCode}" && status = "keluar"`,
        { expand: "santri" }
      );
  } catch (err: unknown) {
    if (isNotFoundError(err)) {
      return { found: false };
    }
    throw new Error(
      `Gagal memeriksa status izin aktif: ${getErrorMessage(err, "Koneksi ke server bermasalah.")}`
    );
  }

  const santri = activeRecord.expand?.santri;
  const santriNama = santri?.nama?.toUpperCase() || queryCode;

  const waktuDibuatMs = new Date(activeRecord.created).getTime();
  const selisihDetik = Math.max(0, Math.floor((Date.now() - waktuDibuatMs) / 1000));

  if (selisihDetik < SCAN_COOLDOWN_SECONDS) {
    const sisaDetik = SCAN_COOLDOWN_SECONDS - selisihDetik;
    throw new Error(
      `SANTRI ${santriNama} BARU SAJA SCAN KELUAR (${selisihDetik} dtk lalu)! Harap tunggu ${sisaDetik} detik lagi.`
    );
  }

  const detailWis = dapatkanDetailWis();
  try {
    await pb.collection("perizinan_santri").update(activeRecord.id, {
      waktu_kembali_wis: detailWis.stringLengkap,
      status: "kembali",
      petugas_kembali: currentUserId,
    });
  } catch (err: unknown) {
    throw new Error(
      `Gagal mencatat kepulangan ${santriNama}: ${getErrorMessage(err, "Silakan coba lagi.")}`
    );
  }

  const fotoUrl = santri?.foto ? pb.files.getURL(santri, santri.foto) : undefined;
  const durasi = hitungDurasi(activeRecord.created);

  return {
    found: true,
    result: {
      status: "success_kembali",
      message: `SANTRI ${santriNama} TELAH KEMBALI KE ASRAMA!`,
      activePerizinan: activeRecord,
      santri,
      fotoUrl,
      waktuKeluar: activeRecord.waktu_keluar_wis,
      waktuKembali: detailWis.stringLengkap,
      durasiDiLuar: durasi,
    },
  };
}

export async function lookupMasterAndHistory(
  queryCode: string,
  localDateStr: string
): Promise<LastResultState> {
  const escapedCode = escapePbFilterValue(queryCode);
  const santriMaster = await pb
    .collection("master")
    .getFirstListItem<MasterResponse>(`id_pps = "${escapedCode}"`);

  if (!santriMaster.status_aktif) {
    throw new Error(`Santri ${santriMaster.nama} tercatat NON-AKTIF di master data.`);
  }

  let izinHariIniCount = 0;
  let izinTerakhirHariIni: LastResultState["izinTerakhirHariIni"] = undefined;

  try {
    const dateRange = getLocalDayRangeFilter("tanggal_masehi", localDateStr);
    const riwayatHariIni = await pb
      .collection("perizinan_santri")
      .getList<PerizinanExpanded>(1, 1, {
        filter: `id_pps = "${escapedCode}" && ${dateRange} && status = "kembali"`,
        sort: "-created",
      });

    izinHariIniCount = riwayatHariIni.totalItems;
    if (riwayatHariIni.items.length > 0) {
      izinTerakhirHariIni = {
        keperluan: riwayatHariIni.items[0].keperluan,
        waktu_kembali_wis: riwayatHariIni.items[0].waktu_kembali_wis,
      };
    }
  } catch {
    // History check is informational; keep defaults if unavailable.
  }

  const fotoUrl = santriMaster.foto
    ? pb.files.getURL(santriMaster, santriMaster.foto)
    : undefined;

  return {
    status: "pending_form",
    message: "Pilih keperluan lalu tekan ENTER untuk mencatat izin.",
    santri: santriMaster,
    fotoUrl,
    izinHariIniCount,
    izinTerakhirHariIni,
  };
}

export async function createIzinKeluar(params: {
  santri: MasterResponse;
  keperluan: PerizinanSantriKeperluanOptions;
  keterangan: string;
  currentUserId: string;
  localDateStr: string;
  waktuKeluarWis: string;
}): Promise<void> {
  let stringHijri = "-";
  try {
    const hijriFilter = getLocalDayRangeFilter("tanggal_masehi", params.localDateStr);
    const hijriRec = await pb
      .collection("kalender_hijriyah")
      .getFirstListItem<KalenderHijriyahResponse>(hijriFilter);
    stringHijri = hijriRec.string_hijri || "-";
  } catch {
    stringHijri = "-";
  }

  await pb.collection("perizinan_santri").create({
    santri: params.santri.id,
    id_pps: params.santri.id_pps,
    keperluan: params.keperluan,
    keterangan: params.keterangan.trim(),
    tanggal_hijri: stringHijri,
    tanggal_masehi: params.localDateStr,
    waktu_keluar_wis: params.waktuKeluarWis,
    status: "keluar",
    petugas_keluar: params.currentUserId,
  });
}
