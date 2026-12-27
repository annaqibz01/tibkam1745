// src/features/laporan/perizinan/utils/hijriMonthRange.ts
import { pb } from "@/lib/pocketbase";
import { fetchHijriByDate } from "@/features/kalender/hooks/useKalenderHijriyah";
import type { KalenderHijriyahResponse } from "@/types/pocketbase-types";

export interface HijriMonthRange {
  startDate: string;
  endDate: string;
  label: string;
  tahunHijri: number;
  bulanHijriAngka: number;
  bulanHijriNama: string;
}

const BARE_YMD_REGEX = /^(\d{4}-\d{2}-\d{2})$/;

/**
 * Formats a Date into local YYYY-MM-DD without UTC offset shifting.
 */
export function formatLocalDateYmd(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Extracts a local YYYY-MM-DD string from a bare date or ISO/PocketBase timestamp.
 * Bare YYYY-MM-DD strings are returned directly to avoid timezone drift.
 */
export function extractLocalDateYmd(value?: string | null): string {
  if (!value) return "";
  const trimmed = value.trim();
  if (!trimmed) return "";

  const bareMatch = BARE_YMD_REGEX.exec(trimmed);
  if (bareMatch) return bareMatch[1];

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    const fallbackMatch = /^(\d{4}-\d{2}-\d{2})/.exec(trimmed);
    return fallbackMatch ? fallbackMatch[1] : "";
  }

  return formatLocalDateYmd(parsed);
}

/**
 * Derives the start/end local dates and Indonesian display label for the
 * Hijri month containing `todayRecord` strictly from `kalender_hijriyah` records.
 * Returns null if required data is missing.
 */
export function resolveHijriMonthRangeFromRecords(
  todayRecord: KalenderHijriyahResponse | null,
  monthRecords: KalenderHijriyahResponse[]
): HijriMonthRange | null {
  if (
    !todayRecord ||
    typeof todayRecord.tahun_hijri !== "number" ||
    typeof todayRecord.bulan_hijri_angka !== "number"
  ) {
    return null;
  }

  const tahunHijri = todayRecord.tahun_hijri;
  const bulanHijriAngka = todayRecord.bulan_hijri_angka;

  const matchingRecords = monthRecords.filter(
    (rec) =>
      rec.tahun_hijri === tahunHijri && rec.bulan_hijri_angka === bulanHijriAngka
  );

  if (matchingRecords.length === 0) return null;

  const sorted = [...matchingRecords].sort((a, b) => {
    const dayA = typeof a.tanggal_hijri === "number" ? a.tanggal_hijri : Number.POSITIVE_INFINITY;
    const dayB = typeof b.tanggal_hijri === "number" ? b.tanggal_hijri : Number.POSITIVE_INFINITY;
    if (dayA !== dayB) return dayA - dayB;
    return extractLocalDateYmd(a.tanggal_masehi).localeCompare(
      extractLocalDateYmd(b.tanggal_masehi)
    );
  });

  const startDate = extractLocalDateYmd(sorted[0].tanggal_masehi);
  const endDate = extractLocalDateYmd(sorted[sorted.length - 1].tanggal_masehi);
  if (!startDate || !endDate) return null;

  const bulanHijriNama =
    todayRecord.bulan_hijri_nama || sorted[0].bulan_hijri_nama || "";
  const label = bulanHijriNama
    ? `${bulanHijriNama} ${tahunHijri} H`
    : `${bulanHijriAngka}/${tahunHijri} H`;

  return {
    startDate,
    endDate,
    label,
    tahunHijri,
    bulanHijriAngka,
    bulanHijriNama,
  };
}

/**
 * Queries `kalender_hijriyah` for today's local date and resolves the full
 * Hijri month boundary. Never uses Umm al-Qura or fabricated approximations.
 */
export async function fetchCurrentHijriMonthRange(
  referenceDate: Date = new Date()
): Promise<HijriMonthRange | null> {
  const todayRecord = await fetchHijriByDate(referenceDate);
  if (
    !todayRecord ||
    typeof todayRecord.tahun_hijri !== "number" ||
    typeof todayRecord.bulan_hijri_angka !== "number"
  ) {
    return null;
  }

  try {
    const monthRecords = await pb
      .collection("kalender_hijriyah")
      .getFullList<KalenderHijriyahResponse>({
        filter: `tahun_hijri = ${todayRecord.tahun_hijri} && bulan_hijri_angka = ${todayRecord.bulan_hijri_angka}`,
        sort: "tanggal_hijri",
      });
    return resolveHijriMonthRangeFromRecords(todayRecord, monthRecords);
  } catch {
    return null;
  }
}
