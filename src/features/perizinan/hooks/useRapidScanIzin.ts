// src/features/perizinan/hooks/useRapidScanIzin.ts
import { useState, useEffect, useRef, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { pb } from "@/lib/pocketbase";
import { useToast } from "@/context/ToastContext";
import { parsePocketBaseError } from "@/utils/errorHandler";
import { dapatkanDetailWis } from "@/utils/waktuIstiwa";
import { toLocalYMD } from "@/utils/dateHelpers";
import { playAudioFeedback } from "../utils/izinAudio";
import type { 
  MasterResponse, 
  KalenderHijriyahResponse,
  PerizinanSantriKeperluanOptions 
} from "@/types/pocketbase-types";
import { DEFAULT_KEPERLUAN, type PerizinanExpanded } from "../types";

const SCAN_COOLDOWN_SECONDS = 60;
const SOUND_STORAGE_KEY = "tibkam_pos_izin_sound";

export interface LastResultState {
  status: "idle" | "success_keluar" | "success_kembali" | "pending_form" | "error";
  message: string;
  santri?: MasterResponse;
  activePerizinan?: PerizinanExpanded;
  fotoUrl?: string;
  waktuKeluar?: string;
  waktuKembali?: string;
  durasiDiLuar?: string;
  // ⚠️ Informasi peringatan izin berulang
  izinHariIniCount?: number;
  izinTerakhirHariIni?: {
    keperluan: string;
    waktu_kembali_wis?: string;
  };
}

function hitungDurasi(startTimeStr: string): string {
  const start = new Date(startTimeStr).getTime();
  const now = Date.now();
  const diffMinutes = Math.max(0, Math.floor((now - start) / 60000));

  if (diffMinutes < 60) {
    return `${diffMinutes} Menit`;
  }
  const jam = Math.floor(diffMinutes / 60);
  const sisaMenit = diffMinutes % 60;
  return sisaMenit > 0 ? `${jam} Jam ${sisaMenit} Menit` : `${jam} Jam`;
}

export function useRapidScanIzin(isOpen: boolean, _onCloseModal?: () => void) {
  const queryClient = useQueryClient();
  const { showError } = useToast();

  const [enableSound, setEnableSound] = useState(() => {
    return localStorage.getItem(SOUND_STORAGE_KEY) !== "false";
  });
  const [barcodeInput, setBarcodeInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [wisTimeStr, setWisTimeStr] = useState("");

  const [lastResult, setLastResult] = useState<LastResultState>({
    status: "idle",
    message: "",
  });

  const [selectedKeperluan, setSelectedKeperluan] = useState<PerizinanSantriKeperluanOptions>(DEFAULT_KEPERLUAN);
  const [keterangan, setKeterangan] = useState("");
  const [keteranganError, setKeteranganError] = useState("");

  const inputRef = useRef<HTMLInputElement>(null);
  const keteranganInputRef = useRef<HTMLInputElement>(null);

  const toggleSound = () => {
    setEnableSound((prev) => {
      const next = !prev;
      localStorage.setItem(SOUND_STORAGE_KEY, String(next));
      return next;
    });
  };

  useEffect(() => {
    const updateWis = () => setWisTimeStr(dapatkanDetailWis().stringLengkap);
    updateWis();
    const interval = setInterval(updateWis, 1000);
    return () => clearInterval(interval);
  }, []);

  const focusInput = useCallback(() => {
    setTimeout(() => {
      if (inputRef.current && !isProcessing && lastResult.status !== "pending_form") {
        inputRef.current.focus();
        inputRef.current.select();
      }
    }, 50);
  }, [isProcessing, lastResult.status]);

  useEffect(() => {
    if (isOpen) {
      focusInput();
    } else {
      setLastResult({ status: "idle", message: "" });
      setBarcodeInput("");
      setSelectedKeperluan(DEFAULT_KEPERLUAN);
      setKeterangan("");
      setKeteranganError("");
    }
  }, [isOpen, focusInput]);

  useEffect(() => {
    if (!isOpen) return;

    const handleShortcuts = (e: KeyboardEvent) => {
      if (e.key === "F1") {
        e.preventDefault();
        toggleSound();
      }
    };

    window.addEventListener("keydown", handleShortcuts);
    return () => window.removeEventListener("keydown", handleShortcuts);
  }, [isOpen]);

  // Alur pemrosesan barcode
  const handleProcessScan = async (codeToProcess: string) => {
    const queryCode = codeToProcess.trim();
    if (!queryCode || isProcessing) return;

    setIsProcessing(true);

    try {
      const currentUser = pb.authStore.record || pb.authStore.model;
      const currentUserId = currentUser?.id || "";
      const localDateStr = toLocalYMD(new Date());

      // 1. CEK: Apakah santri saat ini sedang berada di luar?
      try {
        const activeRecord = await pb
          .collection("perizinan_santri")
          .getFirstListItem<PerizinanExpanded>(
            `id_pps = "${queryCode}" && status = "keluar"`,
            { expand: "santri" }
          );

        const santri = activeRecord.expand?.santri;
        const santriNama = santri?.nama?.toUpperCase() || queryCode;

        // Proteksi Cooldown 60 Detik
        const waktuDibuatMs = new Date(activeRecord.created).getTime();
        const selisihDetik = Math.max(0, Math.floor((Date.now() - waktuDibuatMs) / 1000));

        if (selisihDetik < SCAN_COOLDOWN_SECONDS) {
          const sisaDetik = SCAN_COOLDOWN_SECONDS - selisihDetik;
          throw new Error(
            `SANTRI ${santriNama} BARU SAJA SCAN KELUAR (${selisihDetik} dtk lalu)! Harap tunggu ${sisaDetik} detik lagi.`
          );
        }

        // Eksekusi status kembali
        const detailWis = dapatkanDetailWis();
        await pb.collection("perizinan_santri").update(activeRecord.id, {
          waktu_kembali_wis: detailWis.stringLengkap,
          status: "kembali",
          petugas_kembali: currentUserId,
        });

        const fotoUrl = santri?.foto ? pb.getFileUrl(santri, santri.foto) : undefined;
        const durasi = hitungDurasi(activeRecord.created);

        setLastResult({
          status: "success_kembali",
          message: `SANTRI ${santriNama} TELAH KEMBALI KE ASRAMA!`,
          activePerizinan: activeRecord,
          santri,
          fotoUrl,
          waktuKeluar: activeRecord.waktu_keluar_wis,
          waktuKembali: detailWis.stringLengkap,
          durasiDiLuar: durasi,
        });

        if (enableSound) playAudioFeedback("success");

        queryClient.invalidateQueries({ queryKey: ["perizinan-hari-ini"] });
        setBarcodeInput("");
        focusInput();
        return;
      } catch (err: any) {
        if (err.message && err.message.includes("BARU SAJA SCAN KELUAR")) {
          throw err;
        }
      }

      // 2. Santri di pondok -> Verifikasi Santri Master
      const santriMaster = await pb
        .collection("master")
        .getFirstListItem<MasterResponse>(`id_pps = "${queryCode}"`);

      if (!santriMaster.status_aktif) {
        throw new Error(`Santri ${santriMaster.nama} tercatat NON-AKTIF di master data.`);
      }

      // 🔍 3. CEK RIWAYAT: Apakah santri sudah pernah izin & kembali hari ini?
      let izinHariIniCount = 0;
      let izinTerakhirHariIni = undefined;

      try {
        const riwayatHariIni = await pb
          .collection("perizinan_santri")
          .getList<PerizinanExpanded>(1, 1, {
            filter: `id_pps = "${queryCode}" && tanggal_masehi ~ "${localDateStr}" && status = "kembali"`,
            sort: "-created",
          });

        izinHariIniCount = riwayatHariIni.totalItems;
        if (riwayatHariIni.items.length > 0) {
          izinTerakhirHariIni = {
            keperluan: riwayatHariIni.items[0].keperluan,
            waktu_kembali_wis: riwayatHariIni.items[0].waktu_kembali_wis,
          };
        }
      } catch {
        // Abaikan jika tidak ada riwayat
      }

      const fotoUrl = santriMaster.foto
        ? pb.getFileUrl(santriMaster, santriMaster.foto)
        : undefined;

      setLastResult({
        status: "pending_form",
        message: "Pilih keperluan lalu tekan ENTER untuk mencatat izin.",
        santri: santriMaster,
        fotoUrl,
        izinHariIniCount,
        izinTerakhirHariIni,
      });

      setSelectedKeperluan(DEFAULT_KEPERLUAN);
      setKeterangan("");
      setKeteranganError("");
    } catch (err: any) {
      const errMsg = parsePocketBaseError(err) || err.message || "ID PPS tidak terdaftar.";
      setLastResult({ status: "error", message: errMsg });
      if (enableSound) playAudioFeedback("error");
      setBarcodeInput("");
      focusInput();
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSelectKeperluan = useCallback((next: PerizinanSantriKeperluanOptions) => {
    setSelectedKeperluan(next);
    if (next !== "lainnya") {
      setKeteranganError("");
    }
  }, []);

  const handleChangeKeterangan = useCallback((value: string) => {
    setKeterangan(value);
    if (value.trim().length > 0) {
      setKeteranganError("");
    }
  }, []);

  // Konfirmasi Izin Keluar
  const handleConfirmKeluar = async () => {
    if (!lastResult.santri || isProcessing) return;

    if (selectedKeperluan === "lainnya" && keterangan.trim().length === 0) {
      const msg = "Keterangan wajib diisi jika keperluan adalah Lain-lain.";
      setKeteranganError(msg);
      showError(msg);
      if (enableSound) playAudioFeedback("error");
      keteranganInputRef.current?.focus();
      return;
    }

    setKeteranganError("");
    setIsProcessing(true);

    try {
      const currentUser = pb.authStore.record || pb.authStore.model;
      const currentUserId = currentUser?.id || "";
      const santri = lastResult.santri;
      const now = new Date();
      const localDateStr = toLocalYMD(now);
      const detailWis = dapatkanDetailWis(now);

      let stringHijri = "-";
      try {
        const hijriRec = await pb
          .collection("kalender_hijriyah")
          .getFirstListItem<KalenderHijriyahResponse>(
            `tanggal_masehi >= "${localDateStr} 00:00:00" && tanggal_masehi <= "${localDateStr} 23:59:59"`
          );
        stringHijri = hijriRec.string_hijri || "-";
      } catch {
        stringHijri = "-";
      }

      await pb.collection("perizinan_santri").create({
        santri: santri.id,
        id_pps: santri.id_pps,
        keperluan: selectedKeperluan,
        keterangan: keterangan.trim(),
        tanggal_hijri: stringHijri,
        tanggal_masehi: localDateStr,
        waktu_keluar_wis: detailWis.stringLengkap,
        status: "keluar",
        petugas_keluar: currentUserId,
      });

      if (enableSound) playAudioFeedback("checkout");

      setLastResult({
        status: "success_keluar",
        message: `IZIN KELUAR TERCATAT: ${santri.nama?.toUpperCase()}`,
        santri,
        fotoUrl: lastResult.fotoUrl,
        waktuKeluar: detailWis.stringLengkap,
        izinHariIniCount: lastResult.izinHariIniCount,
      });

      queryClient.invalidateQueries({ queryKey: ["perizinan-hari-ini"] });

      setBarcodeInput("");
      focusInput();
    } catch (err: any) {
      setLastResult({
        status: "error",
        message: parsePocketBaseError(err) || "Gagal mencatat izin keluar.",
      });
      if (enableSound) playAudioFeedback("error");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancelForm = () => {
    setLastResult({ status: "idle", message: "" });
    setKeteranganError("");
    setBarcodeInput("");
    focusInput();
  };

  return {
    enableSound,
    toggleSound,
    barcodeInput,
    setBarcodeInput,
    isProcessing,
    wisTimeStr,
    lastResult,
    selectedKeperluan,
    setSelectedKeperluan: handleSelectKeperluan,
    keterangan,
    setKeterangan: handleChangeKeterangan,
    keteranganError,
    inputRef,
    keteranganInputRef,
    focusInput,
    handleProcessScan,
    handleConfirmKeluar,
    handleCancelForm,
  };
}