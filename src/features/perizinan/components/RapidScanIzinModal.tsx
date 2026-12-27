// src/features/perizinan/components/RapidScanIzinModal.tsx
import React, { useEffect } from "react";
import { BaseModal } from "@/components/shared/BaseModal";
import { DoorOpen, QrCode, Loader2 } from "lucide-react";
import { useRapidScanIzin } from "../hooks/useRapidScanIzin";
import { PosIzinHeader } from "./pos/PosIzinHeader";
import { PosIzinResultCard } from "./pos/PosIzinResultCard";
import { KEPERLUAN_ITEMS } from "../types";

interface RapidScanIzinModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RapidScanIzinModal: React.FC<RapidScanIzinModalProps> = ({ isOpen, onClose }) => {
  const {
    enableSound,
    toggleSound,
    barcodeInput,
    setBarcodeInput,
    isProcessing,
    wisTimeStr,
    lastResult,
    selectedKeperluan,
    setSelectedKeperluan,
    keterangan,
    setKeterangan,
    keteranganError,
    inputRef,
    keteranganInputRef,
    focusInput,
    handleProcessScan,
    handleConfirmKeluar,
    handleCancelForm,
  } = useRapidScanIzin(isOpen, onClose);

  // 🛡️ SOLUSI ESC BUG: Tangkap tombol Escape di Capture Phase agar tidak menutup BaseModal
  useEffect(() => {
    if (!isOpen) return;

    const handleCaptureKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        // Jika data santri sedang tampil di form, batalkan form saja dan jangan biarkan BaseModal tertutup!
        if (lastResult.status === "pending_form") {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          handleCancelForm();
        }
      }
    };

    window.addEventListener("keydown", handleCaptureKeyDown, true);
    return () => window.removeEventListener("keydown", handleCaptureKeyDown, true);
  }, [isOpen, lastResult.status, handleCancelForm]);

  // Listener keyboard angka 1-6 dan Enter untuk submit
  useEffect(() => {
    if (!isOpen || lastResult.status !== "pending_form") return;

    const handleKeyGlobal = (e: KeyboardEvent) => {
      if (isProcessing) return;

      // Enter untuk submit izin keluar
      if (e.key === "Enter") {
        e.preventDefault();
        handleConfirmKeluar();
        return;
      }

      // Jangan cegat input angka jika kursor sedang mengetik di input keterangan
      if (document.activeElement === keteranganInputRef.current) return;

      // Shortcut pilihan keperluan 1 - 6
      const matched = KEPERLUAN_ITEMS.find((k) => k.hotkey === e.key);
      if (matched) {
        e.preventDefault();
        setSelectedKeperluan(matched.value);
      }
    };

    window.addEventListener("keydown", handleKeyGlobal);
    return () => window.removeEventListener("keydown", handleKeyGlobal);
  }, [isOpen, lastResult.status, isProcessing, setSelectedKeperluan, handleConfirmKeluar, keteranganInputRef]);

  const handleBarcodeKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleProcessScan(barcodeInput);
    }
  };

  const handleContainerClick = (e: React.MouseEvent) => {
    if (e.target === keteranganInputRef.current) return;
    focusInput();
  };

  const getInputBorderClass = () => {
    if (isProcessing) return "border-amber-500 focus:border-amber-400";
    if (lastResult.status === "error") return "border-rose-500/80 focus:border-rose-400";
    return "border-zinc-800 focus:border-indigo-500";
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title="POS Pemindai Perizinan Keluar - Masuk Santri"
      icon={<DoorOpen className="w-4 h-4 text-indigo-400" />}
      maxWidth="max-w-3xl"
    >
      <div
        className="space-y-3 pt-0.5 select-none overflow-hidden px-0.5 font-sans"
        onClick={handleContainerClick}
      >
        <PosIzinHeader
          wisTimeStr={wisTimeStr}
          enableSound={enableSound}
          onToggleSound={toggleSound}
        />

        {/* Input Barcode Scanner */}
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-indigo-400">
            {isProcessing ? (
              <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
            ) : (
              <QrCode className="w-4 h-4" />
            )}
          </div>
          <input
            ref={inputRef}
            type="text"
            value={barcodeInput}
            onChange={(e) => setBarcodeInput(e.target.value)}
            onKeyDown={handleBarcodeKeyDown}
            onFocus={(e) => e.target.select()}
            placeholder="SIAP SCAN KARTU SANTRI / KETIK ID PPS..."
            disabled={isProcessing || lastResult.status === "pending_form"}
            className={`w-full h-10 pl-9 pr-3 bg-zinc-950 border rounded-lg text-xs text-zinc-100 font-bold placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-colors ${getInputBorderClass()}`}
          />
        </div>

        {/* Result Card: Terkunci h-[300px] Anti-Lonjakan */}
        <PosIzinResultCard
          lastResult={lastResult}
          selectedKeperluan={selectedKeperluan}
          onSelectKeperluan={setSelectedKeperluan}
          keterangan={keterangan}
          onChangeKeterangan={setKeterangan}
          keteranganError={keteranganError}
          onConfirmKeluar={handleConfirmKeluar}
          onCancelForm={handleCancelForm}
          isProcessing={isProcessing}
          keteranganInputRef={keteranganInputRef}
        />
      </div>
    </BaseModal>
  );
};