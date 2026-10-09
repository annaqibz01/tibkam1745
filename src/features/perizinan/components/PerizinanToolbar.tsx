// src/features/perizinan/components/PerizinanToolbar.tsx
import React from "react";
import { ScanBarcode } from "lucide-react";
import { BaseToolbar } from "@/components/shared/BaseToolbar";

export type PerizinanStatusFilter = "all" | "keluar" | "kembali";

interface Props {
  statusFilter: PerizinanStatusFilter;
  onStatusFilterChange: (status: PerizinanStatusFilter) => void;
  search: string;
  onSearchChange: (v: string) => void;
  onRefresh: () => void;
  isLoading: boolean;
  onOpenScanModal: () => void;
}

export const PerizinanToolbar: React.FC<Props> = ({
  statusFilter,
  onStatusFilterChange,
  search,
  onSearchChange,
  onRefresh,
  isLoading,
  onOpenScanModal,
}) => {
  const filterOptions = [
    { id: "all", label: "Semua" },
    { id: "keluar", label: "Santri di Luar" },
    { id: "kembali", label: "Santri Kembali" },
  ] as const;

  return (
    <div className="space-y-3 w-full select-none font-sans">
      {/* BARIS 1: FILTER STATUS PILLS & TOMBOL POS SCAN */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800 w-full">
        {/* Pills Filter Status (Tanpa Angka Jumlah) */}
        <div className="flex items-center gap-0.5 h-9 bg-zinc-900 border border-zinc-800 p-0.5 rounded-lg">
          {filterOptions.map((opt) => {
            const isActive = statusFilter === opt.id;

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onStatusFilterChange(opt.id)}
                className={`relative h-full px-3 rounded-md text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-zinc-800 text-white font-semibold shadow-sm"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Tombol POS Scan */}
        <div className="flex items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenScanModal}
            className="h-9 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-sm transition-colors flex items-center gap-1.5 active:scale-[0.98]"
          >
            <ScanBarcode className="w-4 h-4 text-white" />
            <span>POS Scan Perizinan</span>
          </button>
        </div>
      </div>

      {/* BARIS 2: SEARCH INPUT & TOMBOL REFRESH */}
      <BaseToolbar
        search={search}
        onSearchChange={onSearchChange}
        placeholder="Cari santri hari ini berdasarkan ID PPS, Nama, Keperluan, atau Kota/Kab..."
        onRefresh={onRefresh}
        isLoading={isLoading}
        searchIconColorClass="text-indigo-400"
      />
    </div>
  );
};