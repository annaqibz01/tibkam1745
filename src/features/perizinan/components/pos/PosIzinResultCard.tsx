// src/features/perizinan/components/pos/PosIzinResultCard.tsx
import React, { useState, useEffect } from "react";
import {
  GraduationCap,
  MapPin,
  DoorOpen,
  LogIn,
  LogOut,
  XCircle,
  Loader2,
  Check,
  Clock,
  Timer,
  Building2,
  Tag,
  CheckCircle2,
  FileText,
  AlertTriangle,
} from "lucide-react";
import type { LastResultState } from "../../hooks/useRapidScanIzin";
import { KEPERLUAN_ITEMS } from "../../types";
import type { PerizinanSantriKeperluanOptions } from "@/types/pocketbase-types";

interface Props {
  lastResult: LastResultState;
  selectedKeperluan: PerizinanSantriKeperluanOptions;
  onSelectKeperluan: (k: PerizinanSantriKeperluanOptions) => void;
  keterangan: string;
  onChangeKeterangan: (v: string) => void;
  keteranganError?: string;
  onConfirmKeluar: () => void;
  onCancelForm: () => void;
  isProcessing: boolean;
  keteranganInputRef: React.RefObject<HTMLInputElement | null>;
}

export const PosIzinResultCard: React.FC<Props> = ({
  lastResult,
  selectedKeperluan,
  onSelectKeperluan,
  keterangan,
  onChangeKeterangan,
  keteranganError,
  onConfirmKeluar,
  onCancelForm,
  isProcessing,
  keteranganInputRef,
}) => {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [lastResult]);

  const santri = lastResult.santri || lastResult.activePerizinan?.expand?.santri;

  const activeKeperluanItem = KEPERLUAN_ITEMS.find(
    (k) => k.value === (lastResult.activePerizinan?.keperluan || selectedKeperluan)
  );

  const sudahPernahIzin = (lastResult.izinHariIniCount || 0) > 0;

  return (
    <div
      className={`p-3.5 rounded-xl border transition-colors flex flex-col justify-between text-left h-[285px] overflow-hidden font-sans select-none ${
        lastResult.status === "success_keluar"
          ? "bg-zinc-950/80 border-amber-500/30 text-zinc-100"
          : lastResult.status === "success_kembali"
          ? "bg-zinc-950/80 border-emerald-500/30 text-zinc-100"
          : lastResult.status === "pending_form"
          ? "bg-zinc-950/80 border-zinc-800 text-zinc-100"
          : lastResult.status === "error"
          ? "bg-rose-500/10 border-rose-500/40 text-rose-300"
          : "bg-zinc-950/40 border-zinc-800 text-zinc-500"
      }`}
    >
      {/* =========================================================================
          KONDISI AKTIF: FORM, SUKSES KELUAR, ATAU SUKSES KEMBALI
          ========================================================================= */}
      {(lastResult.status === "pending_form" ||
        lastResult.status === "success_keluar" ||
        lastResult.status === "success_kembali") && santri ? (
        <div className="h-full flex flex-col justify-between">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-stretch flex-1 min-h-0">
            {/* -------------------------------------------------------------
                KOLOM KIRI (md:col-span-7): PROFIL SANTRI & FOTO
                ------------------------------------------------------------- */}
            <div className="md:col-span-7 bg-zinc-900 border border-zinc-800 rounded-lg p-3 flex flex-col justify-between">
              {/* Header Kolom Kiri */}
              <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-mono text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-0.5 rounded font-bold">
                    {santri.id_pps}
                  </span>
                  {sudahPernahIzin && lastResult.status === "pending_form" && (
                    <span className="text-[10px] font-mono font-bold text-amber-300 bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded flex items-center gap-1 animate-pulse">
                      <AlertTriangle className="w-3 h-3 text-amber-400" />
                      <span>Izin ke-{(lastResult.izinHariIniCount || 0) + 1}</span>
                    </span>
                  )}
                </div>

                {lastResult.status === "success_kembali" ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 uppercase">
                    <LogIn className="w-3 h-3" /> Santri Kembali
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 uppercase">
                    <LogOut className="w-3 h-3" /> Santri Izin
                  </span>
                )}
              </div>

              {/* Data Foto & Identitas Santri */}
              <div className="flex items-center gap-3.5 my-auto py-1">
                <div className="w-20 h-28 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center overflow-hidden shrink-0 shadow-md">
                  {lastResult.fotoUrl && !imageError ? (
                    <img
                      src={lastResult.fotoUrl}
                      alt={santri.nama || "Foto"}
                      className="w-full h-full object-cover object-top"
                      onError={() => setImageError(true)}
                    />
                  ) : (
                    <span className="font-extrabold text-3xl text-zinc-500 uppercase select-none">
                      {santri.nama?.charAt(0) || "?"}
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <h3 className="text-sm font-bold text-white truncate" title={santri.nama}>
                    {santri.nama}
                  </h3>
                  <div className="text-xs space-y-0.5">
                    <p className="text-zinc-300 font-mono flex items-center gap-1.5 truncate">
                      <GraduationCap className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                      <span className="truncate">{santri.kelas || "-"} {santri.tingkatan || "-"}</span>
                    </p>
                    <p className="text-amber-300 font-mono flex items-center gap-1.5 truncate">
                      <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span className="truncate">Domisili: <strong className="text-amber-200">{santri.domisili || santri.status_domisili || "-"}</strong></span>
                    </p>
                    <p className="text-zinc-300 font-sans text-xs flex items-center gap-1.5 truncate" title={santri.kabupaten || "-"}>
                      <Building2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span className="truncate">Kota/Kab: <strong className="text-white font-semibold">{santri.kabupaten || "-"}</strong></span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Peringatan Khusus Jika Sudah Pernah Izin */}
              {sudahPernahIzin && lastResult.status === "pending_form" && (
                <div className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/25 px-2.5 py-1 rounded-md flex items-center gap-1.5 font-sans">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="truncate">
                    <strong>Peringatan:</strong> Sudah izin <b>{lastResult.izinHariIniCount}x</b> hari ini
                    {lastResult.izinTerakhirHariIni?.waktu_kembali_wis && (
                      <span className="text-zinc-400"> (kembali: {lastResult.izinTerakhirHariIni.waktu_kembali_wis})</span>
                    )}.
                  </span>
                </div>
              )}
            </div>

            {/* -------------------------------------------------------------
                KOLOM KANAN (md:col-span-5): FORM / HASIL PERIZINAN
                ------------------------------------------------------------- */}
            <div className="md:col-span-5 flex flex-col justify-start">
              {lastResult.status === "pending_form" ? (
                <div className="h-full flex flex-col justify-between">
                  <div className="space-y-2">
                    <div>
                      <label className="text-xs font-semibold text-zinc-300 block mb-1.5">
                        Keperluan <span className="text-zinc-500 font-normal font-mono text-[11px]">(Angka 1 - 6):</span>
                      </label>
                      <div className="grid grid-cols-2 gap-1.5">
                        {KEPERLUAN_ITEMS.map((item) => {
                          const isSelected = selectedKeperluan === item.value;
                          return (
                            <button
                              key={item.value}
                              type="button"
                              tabIndex={-1}
                              onClick={() => onSelectKeperluan(item.value)}
                              className={`h-8 px-2.5 rounded-lg border text-xs transition-colors flex items-center justify-between ${
                                isSelected
                                  ? "bg-indigo-600 border-indigo-500 text-white font-semibold shadow-sm"
                                  : "bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800 hover:text-white hover:border-zinc-700"
                              }`}
                            >
                              <span className="truncate">{item.label}</span>
                              <span
                                className={`w-3.5 h-3.5 rounded text-[9px] font-mono flex items-center justify-center shrink-0 ml-1 ${
                                  isSelected
                                    ? "bg-indigo-700 text-white border border-indigo-400/40"
                                    : "bg-zinc-800 text-zinc-400 border border-zinc-700"
                                }`}
                              >
                                {item.hotkey}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-zinc-300 block mb-1">
                        {selectedKeperluan === "lainnya" ? (
                          <>Keterangan <span className="text-rose-400">*</span> <span className="text-amber-400/90 font-normal text-[11px]">(Wajib untuk Lain-lain):</span></>
                        ) : (
                          <>Catatan <span className="text-zinc-500 font-normal text-[11px]">(Opsional):</span></>
                        )}
                      </label>
                      <input
                        ref={keteranganInputRef as React.RefObject<HTMLInputElement>}
                        type="text"
                        value={keterangan}
                        onChange={(e) => onChangeKeterangan(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") { e.preventDefault(); onConfirmKeluar(); }
                        }}
                        aria-invalid={Boolean(keteranganError)}
                        placeholder={selectedKeperluan === "lainnya" ? "Wajib diisi untuk keperluan Lain-lain..." : "Opsional..."}
                        className={`w-full h-8 px-2.5 bg-zinc-900 border rounded-lg text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none transition-colors ${keteranganError ? "border-rose-500 focus:border-rose-400" : "border-zinc-800 focus:border-indigo-500"}`}
                      />
                      {keteranganError && <p className="text-[11px] text-rose-400 mt-1">{keteranganError}</p>}
                    </div>
                  </div>

                  {/* Tombol Aksi Bawah */}
                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-800">
                    <button
                      type="button"
                      onClick={onCancelForm}
                      className="h-8 px-3 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800 text-xs font-medium transition-colors"
                    >
                      Batal (Esc)
                    </button>
                    <button
                      type="button"
                      onClick={onConfirmKeluar}
                      disabled={isProcessing}
                      className="h-8 px-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all disabled:opacity-50"
                    >
                      {isProcessing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                      <span>Catat Izin (Enter)</span>
                    </button>
                  </div>
                </div>
              ) : lastResult.status === "success_keluar" ? (
                /* TAMPILAN SETELAH ENTER: RATA ATAS (justify-start) */
                <div className="flex flex-col justify-start space-y-2.5 animate-in fade-in duration-150">
                  <div className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                    <span className="text-xs font-semibold">
                      {sudahPernahIzin
                        ? `Izin ke-${(lastResult.izinHariIniCount || 0) + 1} Berhasil Dicatat`
                        : "Izin Keluar Berhasil Dicatat"}
                    </span>
                  </div>

                  <div className="space-y-2.5 bg-zinc-900/60 p-3 rounded-lg border border-zinc-800 text-xs font-mono">
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-400 font-sans">Keperluan:</span>
                      <span className="font-bold text-white bg-zinc-800 px-2 py-0.5 rounded border border-zinc-700 flex items-center gap-1">
                        <Tag className="w-3 h-3 text-indigo-400" />
                        <span className="uppercase">{activeKeperluanItem?.label || selectedKeperluan}</span>
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-zinc-800/80">
                      <span className="text-zinc-400 font-sans">Jam Keluar:</span>
                      <span className="font-bold text-amber-300 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-amber-400" />
                        <span>{lastResult.waktuKeluar || "-"}</span>
                      </span>
                    </div>

                    {keterangan.trim() && (
                      <div className="pt-1.5 border-t border-zinc-800/80 flex items-start gap-1.5 text-zinc-300 font-sans">
                        <FileText className="w-3.5 h-3.5 text-zinc-500 shrink-0 mt-0.5" />
                        <span className="text-[11px] truncate leading-relaxed">{keterangan.trim()}</span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                /* TAMPILAN SANTRI KEMBALI: RATA ATAS (justify-start) */
                <div className="flex flex-col justify-start space-y-2.5 animate-in fade-in duration-150">
                  <div className="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="text-xs font-semibold">Santri Telah Kembali</span>
                  </div>

                  <div className="space-y-2.5 bg-zinc-900/60 p-3 rounded-lg border border-zinc-800 text-xs font-mono">
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-400 font-sans">Keperluan:</span>
                      <span className="font-bold text-white uppercase">{activeKeperluanItem?.label || lastResult.activePerizinan?.keperluan}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1.5 border-t border-zinc-800">
                      <div>
                        <span className="text-[10px] text-zinc-500 block font-sans">Keluar:</span>
                        <span className="text-amber-300 font-bold">{lastResult.waktuKeluar || "-"}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-zinc-500 block font-sans">Kembali:</span>
                        <span className="text-emerald-300 font-bold">{lastResult.waktuKembali || "-"}</span>
                      </div>
                    </div>

                    {lastResult.durasiDiLuar && (
                      <div className="pt-1.5 border-t border-zinc-800 flex items-center justify-between text-zinc-300 font-sans">
                        <span className="text-zinc-400 flex items-center gap-1 text-[11px]">
                          <Timer className="w-3.5 h-3.5 text-emerald-400" />
                          Durasi:
                        </span>
                        <span className="font-bold text-emerald-400 font-mono">{lastResult.durasiDiLuar}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : lastResult.status === "error" ? (
        <div className="h-full flex flex-col items-center justify-center space-y-3 p-4 text-center">
          <div className="p-3 bg-rose-500/10 rounded-full border border-rose-500/20 text-rose-400">
            <XCircle className="w-8 h-8" />
          </div>
          <p className="text-xs font-mono font-bold text-white bg-rose-950/40 p-3 rounded-lg border border-rose-500/30 leading-relaxed max-w-md">
            {lastResult.message}
          </p>
        </div>
      ) : (
        <div className="h-full flex flex-col items-center justify-center space-y-2 text-center text-zinc-500 py-6">
          <DoorOpen className="w-10 h-10 stroke-1 text-zinc-600" />
          <p className="text-xs font-semibold text-zinc-300">Siap memindai kartu santri</p>
          <p className="text-[11px] text-zinc-500">Pindai barcode untuk izin keluar, atau pindai lagi saat santri kembali.</p>
        </div>
      )}
    </div>
  );
};