// src/features/perizinan/components/subtables/PerizinanRiwayatSubTable.tsx
import React, { useMemo } from "react";
import type { PerizinanExpanded } from "../../types";
import { KEPERLUAN_ITEMS } from "../../types";
import { parseNumericIdPps } from "@/utils/userHelpers";
import { User, CheckCircle2, Moon } from "lucide-react";

interface Props {
  items: PerizinanExpanded[];
  isLoading: boolean;
  page: number;
  perPage: number;
}

export const PerizinanRiwayatSubTable: React.FC<Props> = ({
  items,
  isLoading,
  page,
  perPage,
}) => {
  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => parseNumericIdPps(a.id_pps) - parseNumericIdPps(b.id_pps));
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

  return (
    <table className="w-full min-w-[1100px] text-xs text-left border-collapse table-fixed select-none font-sans">
      <thead>
        <tr className="h-10 bg-zinc-950 border-b border-zinc-800 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
          <th className="px-2.5 w-[45px] text-center">No</th>
          <th className="px-2.5 w-[160px]">Tgl Hijriyah</th>
          <th className="px-2.5 w-[100px]">ID PPS</th>
          <th className="px-2.5 w-[210px]">Nama Santri</th>
          <th className="px-2.5 w-[170px]">Keperluan</th>
          <th className="px-2.5 w-[110px] text-center">Keluar (WIS)</th>
          <th className="px-2.5 w-[110px] text-center">Kembali (WIS)</th>
          <th className="px-2.5 w-[110px]">Petugas Keluar</th>
          <th className="px-2.5 w-[110px]">Petugas Masuk</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-zinc-800/60 bg-zinc-900/40">
        {isLoading ? (
          Array.from({ length: perPage || 8 }).map((_, idx) => (
            <tr key={`skel-riw-${idx}`} className="h-10 animate-pulse">
              <td className="px-2.5 text-center"><div className="h-3.5 bg-zinc-800 rounded w-4 mx-auto" /></td>
              <td className="px-2.5"><div className="h-4 bg-zinc-800 rounded w-28" /></td>
              <td className="px-2.5"><div className="h-4 bg-zinc-800 rounded w-16" /></td>
              <td className="px-2.5"><div className="h-4 bg-zinc-800 rounded w-36" /></td>
              <td className="px-2.5"><div className="h-4 bg-zinc-800 rounded w-24" /></td>
              <td className="px-2.5 text-center"><div className="h-4 bg-zinc-800 rounded w-16 mx-auto" /></td>
              <td className="px-2.5 text-center"><div className="h-4 bg-zinc-800 rounded w-16 mx-auto" /></td>
              <td className="px-2.5"><div className="h-4 bg-zinc-800 rounded w-16" /></td>
              <td className="px-2.5"><div className="h-4 bg-zinc-800 rounded w-16" /></td>
            </tr>
          ))
        ) : sortedItems.length === 0 ? (
          <tr>
            <td colSpan={9} className="px-6 py-12 text-center text-zinc-500">
              <div className="flex flex-col items-center justify-center space-y-2">
                <CheckCircle2 className="w-8 h-8 opacity-30 stroke-1" />
                <p className="font-semibold text-zinc-400">Belum ada riwayat kepulangan santri.</p>
              </div>
            </td>
          </tr>
        ) : (
          sortedItems.map((item, idx) => {
            const rowNo = (page - 1) * perPage + idx + 1;
            const santri = item.expand?.santri;

            return (
              <tr key={item.id} className="h-10 hover:bg-zinc-800/40 transition-colors">
                <td className="px-2.5 text-center text-zinc-500 font-mono text-[11px]">{rowNo}</td>
                <td className="px-2.5 whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 text-amber-300 font-mono text-[11px] font-bold">
                    <Moon className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{item.tanggal_hijri}</span>
                  </div>
                </td>
                <td className="px-2.5 whitespace-nowrap">
                  <span className="inline-block px-1.5 py-0.5 rounded font-mono font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20">
                    {item.id_pps}
                  </span>
                </td>
                <td className="px-2.5 truncate" title={santri?.nama || item.id_pps}>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <User className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                    <span className="font-semibold text-zinc-200 truncate">{santri?.nama || "Santri"}</span>
                  </div>
                </td>
                <td className="px-2.5 truncate">{getKeperluanBadge(item.keperluan)}</td>
                <td className="px-2.5 text-center font-mono font-bold text-amber-400 whitespace-nowrap">
                  {item.waktu_keluar_wis || "-"}
                </td>
                <td className="px-2.5 text-center font-mono font-bold text-emerald-400 whitespace-nowrap">
                  {item.waktu_kembali_wis || "-"}
                </td>
                <td className="px-2.5 text-zinc-300 truncate font-mono text-[11px]">
                  {item.expand?.petugas_keluar?.username?.toUpperCase() || "SISTEM"}
                </td>
                <td className="px-2.5 text-zinc-300 truncate font-mono text-[11px]">
                  {item.expand?.petugas_kembali?.username?.toUpperCase() || "-"}
                </td>
              </tr>
            );
          })
        )}
      </tbody>
    </table>
  );
};