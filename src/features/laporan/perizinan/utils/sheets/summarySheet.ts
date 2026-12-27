// src/features/laporan/perizinan/utils/sheets/summarySheet.ts
import ExcelJS from "exceljs";
import {
  COLOR_PRIMARY,
  COLOR_SECONDARY,
  COLOR_ZEBRA_FILL,
  THIN_BORDER,
  applyA4PrintSetup,
  applyHeaderStyle,
} from "../../../core/utils/excelHelpers";
import {
  KEPERLUAN_OPTIONS,
  getKeperluanLabel,
  type PerizinanLaporanExpanded,
  type PerizinanLaporanStats,
} from "../../types";

const renderKpiCard = (
  ws: ExcelJS.Worksheet,
  startCol: string,
  endCol: string,
  startRow: number,
  title: string,
  value: string | number,
  subtext: string,
  bgHex: string,
  textHex: string,
  borderHex: string
) => {
  const rowVal = startRow + 1;
  const rowSub = startRow + 2;

  ws.mergeCells(`${startCol}${startRow}:${endCol}${startRow}`);
  ws.mergeCells(`${startCol}${rowVal}:${endCol}${rowVal}`);
  ws.mergeCells(`${startCol}${rowSub}:${endCol}${rowSub}`);

  const cTitle = ws.getCell(`${startCol}${startRow}`);
  cTitle.value = title.toUpperCase();
  cTitle.font = { name: "Segoe UI", size: 8.5, bold: true, color: { argb: textHex } };
  cTitle.alignment = { horizontal: "center", vertical: "middle" };

  const cVal = ws.getCell(`${startCol}${rowVal}`);
  cVal.value = value;
  cVal.font = { name: "Segoe UI", size: 17, bold: true, color: { argb: textHex } };
  cVal.alignment = { horizontal: "center", vertical: "middle" };
  if (typeof value === "number") {
    cVal.numFmt = "#,##0";
  }

  const cSub = ws.getCell(`${startCol}${rowSub}`);
  cSub.value = subtext;
  cSub.font = { name: "Segoe UI", size: 8.5, italic: true, color: { argb: textHex } };
  cSub.alignment = { horizontal: "center", vertical: "middle" };

  const startColIdx = startCol.charCodeAt(0) - 64;
  const endColIdx = endCol.charCodeAt(0) - 64;
  const borderSide = { style: "thin" as const, color: { argb: borderHex } };

  for (let r = startRow; r <= rowSub; r++) {
    for (let c = startColIdx; c <= endColIdx; c++) {
      const cell = ws.getCell(r, c);
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: bgHex } };
      cell.border = {
        top: r === startRow ? borderSide : undefined,
        bottom: r === rowSub ? borderSide : undefined,
        left: c === startColIdx ? borderSide : undefined,
        right: c === endColIdx ? borderSide : undefined,
      };
    }
  }
};

export const buildPerizinanSummarySheet = (
  workbook: ExcelJS.Workbook,
  periodeLabel: string,
  tanggalExport: string,
  stats: PerizinanLaporanStats,
  records: PerizinanLaporanExpanded[]
): void => {
  const ws = workbook.addWorksheet("Rekapitulasi", {
    views: [{ showGridLines: true }],
  });

  applyA4PrintSetup(ws, "landscape", 1, true);

  ws.getColumn(1).width = 28;
  ws.getColumn(2).width = 14;
  ws.getColumn(3).width = 14;
  ws.getColumn(4).width = 14;
  ws.getColumn(5).width = 14;
  ws.getColumn(6).width = 16;
  ws.getColumn(7).width = 16;
  ws.getColumn(8).width = 14;

  // Kop Judul
  ws.addRow(["PONDOK PESANTREN SIDOGIRI — TIBKAM 1745"]).font = {
    name: "Segoe UI",
    size: 9,
    bold: true,
    color: { argb: "64748B" },
  };
  ws.addRow(["LAPORAN REKAPITULASI PERIZINAN SANTRI"]).font = {
    name: "Segoe UI",
    size: 15,
    bold: true,
    color: { argb: COLOR_PRIMARY },
  };
  ws.addRow([`Periode: ${periodeLabel}   |   Tanggal Export: ${tanggalExport}`]).font = {
    name: "Segoe UI",
    size: 9.5,
    italic: true,
    color: { argb: "475569" },
  };
  ws.addRow([]);

  // KPI Cards
  const pctKeluar =
    stats.total > 0 ? `${((stats.keluar / stats.total) * 100).toFixed(1)}%` : "0.0%";

  renderKpiCard(
    ws,
    "A",
    "B",
    5,
    "TOTAL PERIZINAN",
    stats.total,
    "Seluruh Data Terfilter",
    "F1F5F9",
    "1E293B",
    "94A3B8"
  );
  renderKpiCard(
    ws,
    "C",
    "D",
    5,
    "SANTRI DI LUAR",
    stats.keluar,
    `${pctKeluar} Belum Kembali`,
    "FEF3C7",
    "B45309",
    "FDE047"
  );
  renderKpiCard(
    ws,
    "E",
    "F",
    5,
    "SANTRI KEMBALI",
    stats.kembali,
    `${stats.persenKembali} Sudah Tiba`,
    "DCFCE7",
    "15803D",
    "86EFAC"
  );
  renderKpiCard(
    ws,
    "G",
    "H",
    5,
    "RASIO KEMBALI",
    stats.persenKembali,
    "Persentase Kepatuhan",
    "EEF2FF",
    "4338CA",
    "A5B4FC"
  );

  ws.getRow(5).height = 15;
  ws.getRow(6).height = 26;
  ws.getRow(7).height = 15;
  ws.addRow([]);

  // Section 1: Ringkasan Status
  const statusTitleRow = ws.addRow(["A. RINGKASAN BERDASARKAN STATUS"]);
  statusTitleRow.font = {
    name: "Segoe UI",
    size: 10.5,
    bold: true,
    color: { argb: COLOR_PRIMARY },
  };
  const statusHeader = ws.addRow(["Status", "Jumlah", "Persentase"]);
  applyHeaderStyle(statusHeader, COLOR_PRIMARY);

  const statusRows = [
    { label: "Di Luar (Belum Kembali)", count: stats.keluar, pct: pctKeluar },
    { label: "Kembali (Sudah Tiba)", count: stats.kembali, pct: stats.persenKembali },
    { label: "Total Perizinan", count: stats.total, pct: stats.total > 0 ? "100.0%" : "0.0%" },
  ];

  statusRows.forEach((item, idx) => {
    const r = ws.addRow([item.label, item.count, item.pct]);
    const isTotal = idx === statusRows.length - 1;
    r.eachCell((cell, colNum) => {
      cell.border = THIN_BORDER;
      cell.font = {
        name: "Segoe UI",
        size: 9.5,
        bold: isTotal,
        color: { argb: isTotal ? "0F172A" : "334155" },
      };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: isTotal ? "E2E8F0" : idx % 2 === 1 ? COLOR_ZEBRA_FILL : "FFFFFF" },
      };
      cell.alignment = {
        horizontal: colNum === 1 ? "left" : "center",
        vertical: "middle",
      };
    });
    r.getCell(2).numFmt = "#,##0";
  });

  ws.addRow([]);

  // Section 2: Breakdown Keperluan
  const kepTitleRow = ws.addRow(["B. REKAPITULASI BERDASARKAN KEPERLUAN"]);
  kepTitleRow.font = {
    name: "Segoe UI",
    size: 10.5,
    bold: true,
    color: { argb: COLOR_SECONDARY },
  };
  const kepHeader = ws.addRow([
    "Keperluan",
    "Di Luar",
    "Kembali",
    "Total",
    "Persentase",
  ]);
  applyHeaderStyle(kepHeader, COLOR_SECONDARY);

  KEPERLUAN_OPTIONS.forEach((opt, idx) => {
    const subset = records.filter((r) => r.keperluan === opt);
    const keluarCount = subset.filter((r) => r.status === "keluar").length;
    const kembaliCount = subset.filter((r) => r.status === "kembali").length;
    const totalCount = subset.length;
    const pct =
      stats.total > 0 ? `${((totalCount / stats.total) * 100).toFixed(1)}%` : "0.0%";

    const row = ws.addRow([
      getKeperluanLabel(opt),
      keluarCount,
      kembaliCount,
      totalCount,
      pct,
    ]);
    row.eachCell((cell, colNum) => {
      cell.border = THIN_BORDER;
      cell.font = { name: "Segoe UI", size: 9.5, color: { argb: "334155" } };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: idx % 2 === 1 ? COLOR_ZEBRA_FILL : "FFFFFF" },
      };
      cell.alignment = {
        horizontal: colNum === 1 ? "left" : "center",
        vertical: "middle",
      };
    });
    row.getCell(2).numFmt = "#,##0";
    row.getCell(3).numFmt = "#,##0";
    row.getCell(4).numFmt = "#,##0";
  });
};
