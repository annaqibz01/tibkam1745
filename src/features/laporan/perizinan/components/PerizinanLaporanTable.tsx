// src/features/laporan/perizinan/components/PerizinanLaporanTable.tsx
import React from "react";
import { AlertCircle, CheckCircle2, Clock, FileText } from "lucide-react";
import { EmptyState, StatusBadge } from "@/components/shared";
import {
  formatPetugasName,
  formatTanggalMasehi,
  getKeperluanLabel,
  getStatusLabel,
  type PerizinanLaporanExpanded,
} from "../types";

interface PerizinanLaporanTableProps {
  items: PerizinanLaporanExpanded[];
  isLoading: boolean;
  isError: boolean;
  errorMessage: string;
  page: number;
  perPage: number;
}

export const PerizinanLaporanTable: React.FC<PerizinanLaporanTableProps> = ({
  items,
  isLoading,
  isError,
  errorMessage,
  page,
  perPage,
}) => {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900 shadow-sm overflow-hidden font-sans">
      <div className="overflow-x-auto custom-scrollbar">
        <table className="w-full min-w-[1080px] text-xs text-left border-collapse">
          <thead>
            <tr className="bg-zinc-950 border-b border-zinc-800 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider sticky top-0 z-10 select-none">
              <th className="px-3 py-2.5 w-12 text-center">No</th>
              <th className="px-3 py-2.5 w-36">Tanggal</th>
              <th className="px-3 py-2.5 w-24">ID PPS</th>
              <th className="px-3 py-2.5 w-48">Nama Santri</th>
              <th className="px-3 py-2.5 w-32">Domisili</th>
              <th className="px-3 py-2.5 w-36">Keperluan</th>
              <th className="px-3 py-2.5 w-32 text-center">Keluar (WIS)</th>
              <th className="px-3 py-2.5 w-32 text-center">Kembali (WIS)</th>
              <th className="px-3 py-2.5 w-40">Petugas</th>
              <th className="px-3 py-2.5 w-28 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60 bg-zinc-900/40">
            {isLoading ? (
              Array.from({ length: 8 }).map((_, idx) => (
                <tr key={`skel-izin-${idx}`} className="animate-pulse">
                  {Array.from({ length: 10 }).map((__, colIdx) => (
                    <td key={colIdx} className="px-3 py-2">
                      <div className="h-4 bg-zinc-800 rounded w-16 mx-auto" />
                    </td>
                  ))}
                </tr>
              ))
            ) : isError ? (
              <tr>
                <td colSpan={10} className="px-4 py-10">
                  <EmptyState
                    icon={<AlertCircle className="w-6 h-6 text-rose-400" />}
                    title="Gagal Memuat Data Perizinan"
                    description={
                      errorMessage ||
                      "Terjadi gangguan saat mengambil data dari server PocketBase."
                    }
                  />
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-4 py-10">
                  <EmptyState
                    icon={<FileText className="w-6 h-6 text-zinc-500" />}
                    title="Tidak Ada Data Perizinan"
                    description="Tidak ada catatan perizinan yang cocok dengan filter aktif. Coba sesuaikan rentang tanggal atau reset filter."
                  />
                </td>
              </tr>
            ) : (
              items.map((row, index) => {
                const rowNo = (page - 1) * perPage + index + 1;
                const santri = row.expand?.santri;
                const isKembali = row.status === "kembali";
                const petugasKeluar = formatPetugasName(row.expand?.petugas_keluar);
                const petugasKembali = formatPetugasName(row.expand?.petugas_kembali);

                return (
                  <tr
                    key={row.id}
                    className="hover:bg-zinc-800/40 transition-colors"
                  >
                    <td className="px-3 py-2 text-center font-mono tabular-nums text-zinc-500">
                      {rowNo}
                    </td>
                    <td className="px-3 py-2">
                      <div className="font-mono tabular-nums text-zinc-200">
                        {formatTanggalMasehi(row.tanggal_masehi)}
                      </div>
                      <div className="text-[11px] text-zinc-400 truncate max-w-[140px]">
                        {row.tanggal_hijri || "-"}
                      </div>
                    </td>
                    <td className="px-3 py-2 font-mono tabular-nums text-zinc-300">
                      {row.id_pps || "-"}
                    </td>
                    <td className="px-3 py-2">
                      <div className="text-zinc-100 font-medium truncate max-w-[200px]">
                        {santri?.nama || "Santri"}
                      </div>
                      {row.keterangan?.trim() && (
                        <div className="text-[11px] text-zinc-400 truncate max-w-[200px]">
                          {row.keterangan}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2 text-zinc-300 truncate max-w-[140px]">
                      {santri?.domisili || santri?.status_domisili || "-"}
                    </td>
                    <td className="px-3 py-2 text-zinc-200">
                      {getKeperluanLabel(row.keperluan)}
                    </td>
                    <td className="px-3 py-2 text-center font-mono tabular-nums text-zinc-300">
                      {row.waktu_keluar_wis || "-"}
                    </td>
                    <td className="px-3 py-2 text-center font-mono tabular-nums text-zinc-300">
                      {row.waktu_kembali_wis || "-"}
                    </td>
                    <td className="px-3 py-2 text-[11px] text-zinc-400">
                      <div className="truncate max-w-[160px]" title={petugasKeluar}>
                        Keluar: <span className="text-zinc-200">{petugasKeluar}</span>
                      </div>
                      <div className="truncate max-w-[160px]" title={petugasKembali}>
                        Kembali: <span className="text-zinc-200">{petugasKembali}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2 text-center">
                      <StatusBadge
                        variant={isKembali ? "success" : "warning"}
                        icon={
                          isKembali ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : (
                            <Clock className="w-3 h-3" />
                          )
                        }
                      >
                        {getStatusLabel(row.status)}
                      </StatusBadge>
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
