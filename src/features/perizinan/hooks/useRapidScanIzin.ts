// src/features/perizinan/hooks/useRapidScanIzin.ts
import { useState, useEffect, useRef, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { pb } from "@/lib/pocketbase";
import { dapatkanDetailWis } from "@/utils/waktuIstiwa";
import { toLocalYMD } from "@/utils/dateHelpers";
import { playAudioFeedback } from "../utils/izinAudio";
import {
  type LastResultState,
  getErrorMessage,
  processCheckInIfActive,
  lookupMasterAndHistory,
  createIzinKeluar,
} from "../utils/rapidScanHelpers";
import type { PerizinanSantriKeperluanOptions } from "@/types/pocketbase-types";
import { DEFAULT_KEPERLUAN } from "../types";

export type { LastResultState };

const SOUND_STORAGE_KEY = "tibkam_pos_izin_sound";

export function useRapidScanIzin(isOpen: boolean, _onCloseModal?: () => void) {
  const queryClient = useQueryClient();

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

  const [selectedKeperluan, setSelectedKeperluan] =
    useState<PerizinanSantriKeperluanOptions>(DEFAULT_KEPERLUAN);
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

  const invalidatePerizinanQueries = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["perizinan-hari-ini"] });
    queryClient.invalidateQueries({ queryKey: ["laporan-perizinan-list"] });
  }, [queryClient]);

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

  const handleProcessScan = async (codeToProcess: string) => {
    const queryCode = codeToProcess.trim();
    if (!queryCode || isProcessing) return;

    setIsProcessing(true);

    try {
      const currentUserId = pb.authStore.record?.id || "";
      const localDateStr = toLocalYMD(new Date());

      const checkInAttempt = await processCheckInIfActive(queryCode, currentUserId);
      if (checkInAttempt.found) {
        setLastResult(checkInAttempt.result);
        if (enableSound) playAudioFeedback("success");
        invalidatePerizinanQueries();
        setBarcodeInput("");
        focusInput();
        return;
      }

      const pendingResult = await lookupMasterAndHistory(queryCode, localDateStr);
      setLastResult(pendingResult);
      setSelectedKeperluan(DEFAULT_KEPERLUAN);
      setKeterangan("");
      setKeteranganError("");
    } catch (err: unknown) {
      const errMsg = getErrorMessage(err, "ID PPS tidak terdaftar.");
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

  const handleConfirmKeluar = async () => {
    if (!lastResult.santri || isProcessing) return;

    if (selectedKeperluan === "lainnya" && keterangan.trim().length === 0) {
      setKeteranganError("Keterangan wajib diisi jika keperluan adalah Lain-lain.");
      if (enableSound) playAudioFeedback("error");
      keteranganInputRef.current?.focus();
      return;
    }

    setKeteranganError("");
    setIsProcessing(true);

    try {
      const currentUserId = pb.authStore.record?.id || "";
      const santri = lastResult.santri;
      const now = new Date();
      const localDateStr = toLocalYMD(now);
      const detailWis = dapatkanDetailWis(now);

      await createIzinKeluar({
        santri,
        keperluan: selectedKeperluan,
        keterangan,
        currentUserId,
        localDateStr,
        waktuKeluarWis: detailWis.stringLengkap,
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

      invalidatePerizinanQueries();
      setBarcodeInput("");
      focusInput();
    } catch (err: unknown) {
      setLastResult({
        status: "error",
        message: getErrorMessage(err, "Gagal mencatat izin keluar."),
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
