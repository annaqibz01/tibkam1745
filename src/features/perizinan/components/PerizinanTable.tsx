// src/features/perizinan/components/PerizinanTable.tsx
import React, { useMemo } from "react";
import type { PerizinanExpanded } from "../types";
import { KEPERLUAN_ITEMS } from "../types";
import { StatusBadge, EmptyState } from "@/components/shared";
import { User, LogIn, Clock, DoorOpen, Building2, CheckCircle2 } from "lucide-react";
import type { PerizinanStatusFilter } from "./PerizinanToolbar";

interface Props {
  items: PerizinanExpanded[];
  isLoading: boolean;
  page: number;
  perPage: number;
  statusFilter: PerizinanStatusFilter;
  onCheckIn: (item: PerizinanExpanded) => void;
  isProcessing: boolean;
}

export const PerizinanTable: React.FC<Props> = ({
  items,
  isLoading,
  page,
  perPage,
  statusFilter,
  onCheckIn,
  isProcessing,
}) => {
  // Urutkan berdasarkan waktu keluar terbaru
  const sortedItems = useMemo(() => {
    return [...items].sort(
      (a, b) => new Date(b.created).getTime() - new Date(a.created).getTime()
    );
  }, [items]);

  const getKeperluanBadge = (keperluanStr?: string) => {
    const item = KEPERLUAN_ITEMS.find((k) => k.value === keperluanStr);
    if (!item) return <span className="text-zinc-400 font-mono text-[10px]">-</span>;
    return (
      <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${item.badgeColor}`}>
        {item.label}
      </span>
    );
  };

  const getEmptyMessage = () => {
    if (statusFilter === "keluar") {
      return {
        title: "Tidak Ada Santri di Luar",
        desc: "Semua santri yang memiliki izin hari ini telah kembali ke asrama.",
      };
    }
    if (statusFilter === "kembali") {
      return {
        title: "Belum Ada Santri Kembali",
        desc: "Belum ada santri berizin yang tercatat kembali pada sesi hari ini.",
      };
    }
    return {
      title: "Belum Ada Perizinan Hari Ini",
      desc: "Data akan terisi otomatis saat santri mulai memindai kartu di POS perizinan.",
    };
  };

  return (
    <div className="relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 shadow-sm min-h-[460px]">
      <div className="overflow-x-auto custom-scrollbar">
        <table className="w-full min-w-[1100px] text-xs text-left border-collapse table-fixed select-none font-sans">
          <thead>
            <tr className="h-10 bg-zinc-950 border-b border-zinc-800 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
              <th className="px-2.5 w-[45px] text-center">No</th>
              <th className="px-2.5 w-[95px]">ID PPS</th>
              <th className="px-2.5 w-[210px]">Nama Santri</th>
              <th className="px-2.5 w-[160px]">Keperluan</th>
              <th className="px-2.5 w-[110px]">Domisili</th>
              <th className="px-2.5 w-[150px]">Kota / Kab</th>
              <th className="px-2.5 w-[105px] text-center">Keluar (WIS)</th>
              <th className="px-2.5 w-[105px] text-center">Kembali (WIS)</th>
              <th className="px-2.5 w-[95px] text-center">Status</th>
              <th className="px-2.5 w-[95px] text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60 bg-zinc-900/40">
            {isLoading ? (
              Array.from({ length: perPage || 8 }).map((_, idx) => (
                <tr key={`skel-periz-${idx}`} className="h-10 animate-pulse">
                  <td className="px-2.5 text-center"><div className="h-3.5 bg-zinc-800 rounded w-4 mx-auto" /></td>
                  <td className="px-2.5"><div className="h-4 bg-zinc-800 rounded w-16" /></td>
                  <td className="px-2.5"><div className="h-4 bg-zinc-800 rounded w-36" /></td>
                  <td className="px-2.5"><div className="h-4 bg-zinc-800 rounded w-24" /></td>
                  <td className="px-2.5"><div className="h-4 bg-zinc-800 rounded w-16" /></td>
                  <td className="px-2.5"><div className="h-4 bg-zinc-800 rounded w-24" /></td>
                  <td className="px-2.5 text-center"><div className="h-4 bg-zinc-800 rounded w-16 mx-auto" /></td>
                  <td className="px-2.5 text-center"><div className="h-4 bg-zinc-800 rounded w-16 mx-auto" /></td>
                  <td className="px-2.5 text-center"><div className="h-4 bg-zinc-800 rounded w-14 mx-auto" /></td>
                  <td className="px-2.5 text-center"><div className="h-6 bg-zinc-800 rounded w-14 mx-auto" /></td>
                </tr>
              ))
            ) : sortedItems.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-6 py-14 text-center">
                  <EmptyState
                    icon={<DoorOpen className="w-8 h-8 text-zinc-500 stroke-1" />}
                    title={getEmptyMessage().title}
                    description={getEmptyMessage().desc}
                  />
                </td>
              </tr>
            ) : (
              sortedItems.map((item, idx) => {
                const rowNo = (page - 1) * perPage + idx + 1;
                const santri = item.expand?.santri;
                const isDiLuar = item.status === "keluar";

                return (
                  <tr key={item.id} className="h-10 hover:bg-zinc-800/40 transition-colors">
                    <td className="px-2.5 text-center text-zinc-500 font-mono text-[11px]">{rowNo}</td>

                    <td className="px-2.5 whitespace-nowrap">
                      <span className="inline-block px-1.5 py-0.5 rounded font-mono font-bold text-indigo-300 bg-indigo-500/10 border border-indigo-500/20">
                        {item.id_pps}
                      </span>
                    </td>

                    <td className="px-2.5 truncate" title={santri?.nama || item.id_pps}>
                      <div className="flex items-center gap-1.5 min-w-0">
                        <User className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                        <span className="font-semibold text-zinc-200 truncate">{santri?.nama || "Santri"}</span>
                      </div>
                    </td>

                    <td className="px-2.5 truncate">
                      <div className="flex flex-col">
                        {getKeperluanBadge(item.keperluan)}
                        {item.keterangan && (
                          <span className="text-[10px] text-zinc-400 truncate mt-0.5">{item.keterangan}</span>
                        )}
                      </div>
                    </td>

                    <td className="px-2.5 text-zinc-300 truncate font-sans">
                      <span className="truncate">{santri?.domisili || santri?.status_domisili || "-"}</span>
                    </td>

                    <td className="px-2.5 text-indigo-300 truncate font-sans" title={santri?.kabupaten || "-"}>
                      <div className="flex items-center gap-1 min-w-0">
                        <Building2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <span className="truncate">{santri?.kabupaten || "-"}</span>
                      </div>
                    </td>

                    <td className="px-2.5 text-center font-mono font-bold text-amber-300 whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-amber-400" />
                        <span>{item.waktu_keluar_wis || "-"}</span>
                      </div>
                    </td>

                    <td className="px-2.5 text-center font-mono font-bold text-emerald-400 whitespace-nowrap">
                      {item.waktu_kembali_wis ? (
                        <div className="flex items-center justify-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{item.waktu_kembali_wis}</span>
                        </div>
                      ) : (
                        <span className="text-zinc-600">-</span>
                      )}
                    </td>

                    <td className="px-2.5 text-center whitespace-nowrap">
                      {isDiLuar ? (
                        <StatusBadge variant="warning" dot>
                          Di Luar
                        </StatusBadge>
                      ) : (
                        <StatusBadge variant="success" dot>
                          Kembali
                        </StatusBadge>
                      )}
                    </td>

                    <td className="px-2.5 text-center whitespace-nowrap">
                      {isDiLuar ? (
                        <button
                          type="button"
                          disabled={isProcessing}
                          onClick={() => onCheckIn(item)}
                          className="h-6 px-2.5 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-semibold transition-colors active:scale-95 inline-flex items-center gap-1 shadow-sm"
                          title="Tandai Santri Telah Kembali"
                        >
                          <LogIn className="w-3 h-3" />
                          <span>Kembali</span>
                        </button>
                      ) : (
                        <span className="text-zinc-600 font-mono text-sm leading-none">-</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};