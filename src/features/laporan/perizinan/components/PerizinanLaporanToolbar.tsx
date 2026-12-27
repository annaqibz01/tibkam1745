// src/features/laporan/perizinan/components/PerizinanLaporanToolbar.tsx
import React from "react";
import { AlertCircle, Filter, Layers, MapPin } from "lucide-react";
import {
  BaseToolbar,
  CustomDatePickerHijriyah,
  GlassDropdown,
  type DropdownOption,
} from "@/components/shared";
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
  hijriNotice?: string;
  statusFilter: PerizinanStatusFilter;
  onChangeStatusFilter: (val: PerizinanStatusFilter) => void;
  keperluanFilter: PerizinanKeperluanFilter;
  onChangeKeperluanFilter: (val: PerizinanKeperluanFilter) => void;
  domisiliFilter: string;
  onChangeDomisiliFilter: (val: string) => void;
  domisiliOptions: string[];
  searchQuery: string;
  onChangeSearchQuery: (val: string) => void;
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
  hijriNotice,
  statusFilter,
  onChangeStatusFilter,
  keperluanFilter,
  onChangeKeperluanFilter,
  domisiliFilter,
  onChangeDomisiliFilter,
  domisiliOptions,
  searchQuery,
  onChangeSearchQuery,
  onRefresh,
  isLoading,
}) => {
  const domisiliDropdownOptions: DropdownOption[] = [
    { value: "all", label: "Semua Domisili" },
    ...domisiliOptions.map((d) => ({ value: d, label: d })),
  ];

  return (
    <div className="space-y-2">
      <BaseToolbar
        search={searchQuery}
        onSearchChange={onChangeSearchQuery}
        placeholder="Cari ID PPS, nama santri, keterangan, atau petugas..."
        onRefresh={onRefresh}
        isLoading={isLoading}
        searchIconColorClass="text-zinc-500"
      >
        {/* Rentang Tanggal Hijriyah */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 shrink-0">
          <div className="w-full sm:w-[170px]" aria-label="Tanggal Mulai">
            <CustomDatePickerHijriyah
              value={startDate}
              onChange={onChangeStartDate}
              placeholder="Tanggal Mulai"
            />
          </div>
          <span className="text-zinc-500 text-[11px] font-medium px-0.5 select-none">
            s.d.
          </span>
          <div className="w-full sm:w-[170px]" aria-label="Tanggal Akhir">
            <CustomDatePickerHijriyah
              value={endDate}
              onChange={onChangeEndDate}
              placeholder="Tanggal Akhir"
            />
          </div>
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
      </BaseToolbar>

      {hijriNotice && (
        <div
          role="status"
          className="flex items-center gap-2 px-3 py-2 rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-300 text-xs font-sans"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{hijriNotice}</span>
        </div>
      )}
    </div>
  );
};
