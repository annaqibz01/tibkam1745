// src/features/laporan/perizinan/utils/sheets/detailSheet.ts
import ExcelJS from "exceljs";
import {
  COLOR_PRIMARY,
  COLOR_ZEBRA_FILL,
  THIN_BORDER,
  applyA4PrintSetup,
  applyHeaderStyle,
  autoFitColumnWidths,
  parseIdPps,
} from "../../../core/utils/excelHelpers";
import {
  formatPetugasName,
  formatTanggalMasehi,
  getKeperluanLabel,
  getStatusLabel,
  type PerizinanLaporanExpanded,
} from "../../types";

export const buildPerizinanDetailSheet = (
  workbook: ExcelJS.Workbook,
  periodeLabel: string,
  tanggalExport: string,
  records: PerizinanLaporanExpanded[]
): void => {
  const ws = workbook.addWorksheet("Detail Perizinan", {
    views: [{ showGridLines: true, state: "frozen", ySplit: 4 }],
  });

  applyA4PrintSetup(ws, "landscape", 4, false);

  ws.addRow(["PONDOK PESANTREN SIDOGIRI — TIBKAM 1745"]).font = {
    name: "Segoe UI",
    size: 9,
    bold: true,
    color: { argb: "64748B" },
  };
  ws.addRow(["DETAIL DATA PERIZINAN SANTRI"]).font = {
    name: "Segoe UI",
    size: 13,
    bold: true,
    color: { argb: COLOR_PRIMARY },
  };
  ws.addRow([
    `Periode: ${periodeLabel}   |   Tanggal Export: ${tanggalExport}   |   Total Baris: ${records.length}`,
  ]).font = {
    name: "Segoe UI",
    size: 9,
    italic: true,
    color: { argb: "475569" },
  };

  const headerRow = ws.addRow([
    "No",
    "Tanggal Masehi",
    "Tanggal Hijri",
    "ID PPS",
    "Nama Santri",
    "Domisili",
    "Keperluan",
    "Keterangan",
    "Waktu Keluar (WIS)",
    "Waktu Kembali (WIS)",
    "Petugas Keluar",
    "Petugas Kembali",
    "Status",
  ]);
  applyHeaderStyle(headerRow, COLOR_PRIMARY);

  records.forEach((rec, index) => {
    const santri = rec.expand?.santri;
    const isKembali = rec.status === "kembali";

    const row = ws.addRow([
      index + 1,
      formatTanggalMasehi(rec.tanggal_masehi),
      rec.tanggal_hijri || "-",
      parseIdPps(rec.id_pps),
      santri?.nama || "-",
      santri?.domisili || santri?.status_domisili || "-",
      getKeperluanLabel(rec.keperluan),
      rec.keterangan?.trim() || "-",
      rec.waktu_keluar_wis || "-",
      rec.waktu_kembali_wis || "-",
      formatPetugasName(rec.expand?.petugas_keluar),
      formatPetugasName(rec.expand?.petugas_kembali),
      getStatusLabel(rec.status),
    ]);

    row.height = 19;
    row.eachCell((cell, colNum) => {
      cell.border = THIN_BORDER;
      cell.font = { name: "Segoe UI", size: 9, color: { argb: "1E293B" } };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: index % 2 === 1 ? COLOR_ZEBRA_FILL : "FFFFFF" },
      };

      const isCentered =
        colNum === 1 ||
        colNum === 2 ||
        colNum === 3 ||
        colNum === 4 ||
        colNum === 9 ||
        colNum === 10 ||
        colNum === 13;

      cell.alignment = {
        horizontal: isCentered ? "center" : "left",
        vertical: "middle",
        wrapText: colNum === 8,
      };
    });

    const statusCell = row.getCell(13);
    statusCell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: isKembali ? "DCFCE7" : "FEF3C7" },
    };
    statusCell.font = {
      name: "Segoe UI",
      size: 9,
      bold: true,
      color: { argb: isKembali ? "15803D" : "B45309" },
    };
  });

  autoFitColumnWidths(
    ws,
    { 1: 6, 2: 14, 3: 18, 4: 11, 5: 22, 6: 14, 7: 18, 8: 20, 9: 16, 10: 16, 11: 16, 12: 16, 13: 12 },
    { 1: 8, 5: 32, 8: 34 }
  );
};
