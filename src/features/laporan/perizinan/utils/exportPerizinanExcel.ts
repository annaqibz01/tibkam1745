// src/features/laporan/perizinan/utils/exportPerizinanExcel.ts
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { formatDateHijri, sanitizeFileName } from "../../core/utils/excelHelpers";
import { buildPerizinanSummarySheet } from "./sheets/summarySheet";
import { buildPerizinanDetailSheet } from "./sheets/detailSheet";
import type { PerizinanLaporanExpanded, PerizinanLaporanStats } from "../types";

export interface ExportPerizinanParams {
  records: PerizinanLaporanExpanded[];
  stats: PerizinanLaporanStats;
  startDate?: string;
  endDate?: string;
  periodLabel?: string;
}

const buildPeriodeLabel = (
  startDate?: string,
  endDate?: string,
  periodLabel?: string
): string => {
  if (periodLabel && startDate && endDate) {
    return `${periodLabel} (${startDate} s.d. ${endDate})`;
  }
  if (periodLabel) return periodLabel;
  if (startDate && endDate) return `${startDate} s.d. ${endDate}`;
  if (startDate) return `Mulai ${startDate}`;
  if (endDate) return `Sampai ${endDate}`;
  return "Semua Periode";
};

const buildFileSuffix = (startDate?: string, endDate?: string): string => {
  if (startDate && endDate) return `${startDate}_sd_${endDate}`;
  if (startDate) return `mulai_${startDate}`;
  if (endDate) return `sd_${endDate}`;
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};

export const exportPerizinanToExcel = async ({
  records,
  stats,
  startDate,
  endDate,
  periodLabel,
}: ExportPerizinanParams): Promise<void> => {
  if (records.length === 0) {
    throw new Error("Tidak ada data perizinan untuk diekspor.");
  }

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Pondok Pesantren Sidogiri - TIBKAM 1745";
  workbook.created = new Date();

  const periodeLabel = buildPeriodeLabel(startDate, endDate, periodLabel);
  const todayMasehi = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const todayHijri = await formatDateHijri(new Date().toISOString());
  const tanggalExport =
    todayHijri !== "-" ? `${todayHijri} (${todayMasehi})` : todayMasehi;

  buildPerizinanSummarySheet(workbook, periodeLabel, tanggalExport, stats, records);
  buildPerizinanDetailSheet(workbook, periodeLabel, tanggalExport, records);

  const buffer = await workbook.xlsx.writeBuffer();
  const suffix = sanitizeFileName(buildFileSuffix(startDate, endDate));
  saveAs(new Blob([buffer]), `Laporan_Perizinan_${suffix}.xlsx`);
};
