// src/features/laporan/perizinan/components/PerizinanLaporanHeader.tsx
import React from "react";
import { FileSpreadsheet, FileText, Loader2 } from "lucide-react";
import { PageHeader, StatusBadge } from "@/components/shared";

interface PerizinanLaporanHeaderProps {
  startDate: string;
  endDate: string;
  periodLabel?: string;
  totalItems: number;
  isLoading: boolean;
  isExporting: boolean;
  onExportExcel: () => void;
}

const getPeriodBadgeText = (
  startDate: string,
  endDate: string,
  periodLabel?: string
): string => {
  if (periodLabel) return periodLabel;
  if (startDate && endDate) return `${startDate} s.d. ${endDate}`;
  if (startDate) return `Mulai ${startDate}`;
  if (endDate) return `Sampai ${endDate}`;
  return "Semua Periode";
};

export const PerizinanLaporanHeader: React.FC<PerizinanLaporanHeaderProps> = ({
  startDate,
  endDate,
  periodLabel,
  totalItems,
  isLoading,
  isExporting,
  onExportExcel,
}) => {
  const isDisabled = isLoading || isExporting || totalItems === 0;

  return (
    <PageHeader
      badgeIcon={<FileText className="w-3.5 h-3.5" />}
      badgeLabel="Rekapitulasi Laporan"
      statusBadge={
        <StatusBadge variant={totalItems > 0 ? "success" : "neutral"} dot>
          {getPeriodBadgeText(startDate, endDate, periodLabel)}
        </StatusBadge>
      }
      title={
        <span className="font-sans font-bold text-white tracking-tight">
          Laporan Perizinan Santri
        </span>
      }
      description="Pusat rekapitulasi dan ekspor Excel data perizinan keluar-kembali santri Pondok Pesantren Sidogiri."
      actions={
        <button
          type="button"
          onClick={onExportExcel}
          disabled={isDisabled}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-sans text-xs font-semibold shadow-sm transition-colors focus:outline-none focus:ring-1 focus:ring-indigo-500 select-none disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isExporting ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Memproses Excel...</span>
            </>
          ) : (
            <>
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export Excel (.xlsx)</span>
            </>
          )}
        </button>
      }
    />
  );
};
