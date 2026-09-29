// src/features/rambut/components/pengurus/SantriVerificationCard.tsx
import React from "react";
import type { MasterResponse, PengurusSantriResponse } from "@/types/pocketbase-types";
import {
  User,
  MapPin,
  GraduationCap,
  AlertCircle,
  CheckCircle2,
  CreditCard,
  ShieldBan,
  Loader2,
} from "lucide-react";

interface SantriVerificationCardProps {
  isSearching: boolean;
  searchError: string | null;
  eligibilityError: string | null;
  santriPreview: MasterResponse | null;
  existingPengurus: PengurusSantriResponse | null;
}

export const SantriVerificationCard: React.FC<SantriVerificationCardProps> = ({
  isSearching,
  searchError,
  eligibilityError,
  santriPreview,
  existingPengurus,
}) => {
  return (
    <div
      className={`h-[106px] w-full rounded-lg border p-2.5 flex flex-col justify-between overflow-hidden transition-colors ${
        eligibilityError
          ? "bg-rose-950/20 border-rose-500/40"
          : "bg-zinc-950/70 border-zinc-800/80"
      }`}
    >
      {isSearching ? (
        <div className="h-full flex flex-col items-center justify-center space-y-1.5 text-zinc-500 animate-pulse">
          <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
          <span className="text-[11px] font-medium">Memeriksa database master santri...</span>
        </div>
      ) : searchError ? (
        <div className="h-full flex flex-col items-center justify-center space-y-1 text-center p-2">
          <AlertCircle className="w-5 h-5 text-rose-400" />
          <p className="text-xs font-semibold text-rose-300">{searchError}</p>
          <p className="text-[10px] text-zinc-500">Pastikan ID PPS yang dimasukkan benar dan terdaftar.</p>
        </div>
      ) : santriPreview ? (
        <div className="h-full flex flex-col justify-between animate-in fade-in duration-150">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-1">
            <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
              Santri Terverifikasi
            </span>
            {eligibilityError ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-300 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/30">
                <ShieldBan className="w-3 h-3 text-rose-400" />
                Tidak Memenuhi Syarat
              </span>
            ) : existingPengurus ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                <CheckCircle2 className="w-3 h-3 text-amber-400" />
                Sudah Terdaftar
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                Valid (Baru)
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`p-1.5 rounded-md border shrink-0 ${
                eligibilityError
                  ? "bg-rose-500/10 text-rose-400 border-rose-500/20"
                  : "bg-indigo-500/10 text-indigo-400 border-indigo-500/20"
              }`}
            >
              <User className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white truncate">{santriPreview.nama}</p>
              <div className="flex items-center gap-2 text-[11px] text-zinc-400 font-mono">
                <span>ID: <strong className="text-indigo-300">{santriPreview.id_pps}</strong></span>
                <span>•</span>
                <span className="truncate flex items-center gap-1">
                  <GraduationCap className="w-3 h-3 text-zinc-500 shrink-0" />
                  {santriPreview.tingkatan || "-"} {santriPreview.kelas || "-"}
                </span>
              </div>
            </div>
          </div>

          {eligibilityError ? (
            <div className="flex items-center gap-1.5 text-[10.5px] font-medium text-rose-300 border-t border-rose-500/20 pt-1">
              <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <span className="truncate">{eligibilityError}</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-[11px] text-zinc-400 border-t border-zinc-800/80 pt-1">
              <MapPin className="w-3 h-3 text-indigo-400 shrink-0" />
              <span className="truncate">Domisili: <strong className="text-zinc-200">{santriPreview.domisili || santriPreview.status_domisili || "-"}</strong></span>
              {existingPengurus && (
                <span className="ml-auto text-[10px] text-amber-300 truncate max-w-[170px]" title={existingPengurus.jabatan}>
                  (Jabatan: {existingPengurus.jabatan})
                </span>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="h-full flex flex-col items-center justify-center space-y-1 text-center text-zinc-500">
          <CreditCard className="w-5 h-5 text-zinc-600 stroke-1" />
          <p className="text-xs font-medium text-zinc-400">Tekan Enter untuk Mencari Santri</p>
          <p className="text-[10px] text-zinc-600">Identitas santri otomatis diverifikasi di sini</p>
        </div>
      )}
    </div>
  );
};