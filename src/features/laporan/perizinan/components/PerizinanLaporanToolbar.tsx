// src/features/laporan/perizinan/components/PerizinanLaporanToolbar.tsx
import React from "react";
import { CalendarDays, Filter, Layers, MapPin, RotateCcw } from "lucide-react";
import { BaseToolbar, GlassDropdown, type DropdownOption } from "@/components/shared";
import {
  KEPERLUAN_OPTIONS,
  getKeperluanLabel,
  type PerizinanKeperluanFilter,
  type PerizinanStatusFilter,
} from "../types";

interface PerizinanLaporanToolbarProps {
  startDate: string;
  onChangeStartDate: (val: string) => void;
  endDate: string;
  onChangeEndDate: (val: string) => void;
  statusFilter: PerizinanStatusFilter;
  onChangeStatusFilter: (val: PerizinanStatusFilter) => void;
  keperluanFilter: PerizinanKeperluanFilter;
  onChangeKeperluanFilter: (val: PerizinanKeperluanFilter) => void;
  domisiliFilter: string;
  onChangeDomisiliFilter: (val: string) => void;
  domisiliOptions: string[];
  searchQuery: string;
  onChangeSearchQuery: (val: string) => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  onRefresh: () => void;
  isLoading: boolean;
}

const statusOptions: DropdownOption[] = [
  { value: "all", label: "Semua Status" },
  { value: "keluar", label: "Di Luar" },
  { value: "kembali", label: "Kembali" },
];

const keperluanDropdownOptions: DropdownOption[] = [
  { value: "all", label: "Semua Keperluan" },
  ...KEPERLUAN_OPTIONS.map((opt) => ({
    value: opt,
    label: getKeperluanLabel(opt),
  })),
];

export const PerizinanLaporanToolbar: React.FC<PerizinanLaporanToolbarProps> = ({
  startDate,
  onChangeStartDate,
  endDate,
  onChangeEndDate,
  statusFilter,
  onChangeStatusFilter,
  keperluanFilter,
  onChangeKeperluanFilter,
  domisiliFilter,
  onChangeDomisiliFilter,
  domisiliOptions,
  searchQuery,
  onChangeSearchQuery,
  hasActiveFilters,
  onResetFilters,
  onRefresh,
  isLoading,
}) => {
  const domisiliDropdownOptions: DropdownOption[] = [
    { value: "all", label: "Semua Domisili" },
    ...domisiliOptions.map((d) => ({ value: d, label: d })),
  ];

  return (
    <BaseToolbar
      search={searchQuery}
      onSearchChange={onChangeSearchQuery}
      placeholder="Cari ID PPS, nama santri, keterangan, atau petugas..."
      onRefresh={onRefresh}
      isLoading={isLoading}
      searchIconColorClass="text-zinc-500"
    >
      {/* Rentang Tanggal Masehi */}
      <div className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg border border-zinc-800 bg-zinc-950/80 text-xs text-zinc-300">
        <CalendarDays className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
        <input
          type="date"
          aria-label="Tanggal mulai"
          value={startDate}
          onChange={(e) => onChangeStartDate(e.target.value)}
          className="bg-transparent text-xs font-mono tabular-nums text-zinc-200 focus:outline-none [color-scheme:dark]"
        />
        <span className="text-zinc-500 text-[11px]">s.d.</span>
        <input
          type="date"
          aria-label="Tanggal akhir"
          value={endDate}
          onChange={(e) => onChangeEndDate(e.target.value)}
          className="bg-transparent text-xs font-mono tabular-nums text-zinc-200 focus:outline-none [color-scheme:dark]"
        />
      </div>

      {/* Filter Status */}
      <GlassDropdown
        value={statusFilter}
        onChange={(val) => onChangeStatusFilter(val as PerizinanStatusFilter)}
        options={statusOptions}
        defaultLabel="Semua Status"
        icon={<Filter className="w-3.5 h-3.5 text-zinc-400" />}
        activeColorClass="border-zinc-700 bg-zinc-800 text-white"
        minWidthClass="min-w-[140px]"
      />

      {/* Filter Keperluan */}
      <GlassDropdown
        value={keperluanFilter}
        onChange={(val) => onChangeKeperluanFilter(val as PerizinanKeperluanFilter)}
        options={keperluanDropdownOptions}
        defaultLabel="Semua Keperluan"
        icon={<Layers className="w-3.5 h-3.5 text-zinc-400" />}
        activeColorClass="border-zinc-700 bg-zinc-800 text-white"
        minWidthClass="min-w-[165px]"
      />

      {/* Filter Domisili */}
      <GlassDropdown
        value={domisiliFilter}
        onChange={onChangeDomisiliFilter}
        options={domisiliDropdownOptions}
        defaultLabel="Semua Domisili"
        icon={<MapPin className="w-3.5 h-3.5 text-zinc-400" />}
        activeColorClass="border-zinc-700 bg-zinc-800 text-white"
        minWidthClass="min-w-[150px]"
      />

      {/* Reset Filter */}
      {hasActiveFilters && (
        <button
          type="button"
          onClick={onResetFilters}
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium transition-colors focus:outline-none focus:ring-1 focus:ring-indigo-500 select-none"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Filter</span>
        </button>
      )}
    </BaseToolbar>
  );
};
