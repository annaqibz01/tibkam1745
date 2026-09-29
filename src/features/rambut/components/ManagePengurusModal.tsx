// src/features/rambut/components/ManagePengurusModal.tsx
import React from "react";
import { BaseModal } from "@/components/shared/BaseModal";
import { useManagePengurusForm } from "../hooks/useManagePengurusForm";
import { SantriVerificationCard } from "./pengurus/SantriVerificationCard";
import { JabatanDropdown } from "./pengurus/JabatanDropdown";
import { UserCheck, Loader2, Save, Plus, X } from "lucide-react";

interface ManagePengurusModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  existingJabatans?: string[];
}

export const ManagePengurusModal: React.FC<ManagePengurusModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  existingJabatans = [],
}) => {
  const {
    inputRef,
    idPpsInput,
    handleIdChange,
    handleClearIdInput,
    handleSearchSantri,
    selectedJabatan,
    setSelectedJabatan,
    cleanJabatanList,
    isSearching,
    santriPreview,
    existingPengurus,
    searchError,
    eligibilityError,
    isSubmitting,
    isFormDisabled,
    handleSavePengurus,
  } = useManagePengurusForm({ isOpen, onClose, onSuccess, existingJabatans });

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title="Tambah Pengurus / Petugas"
      icon={<UserCheck className="w-4 h-4 text-indigo-400" />}
      maxWidth="max-w-lg"
    >
      <div className="space-y-3 px-1 py-1 font-sans select-none text-xs">
        {/* Info Banner */}
        <div className="p-2.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-400 text-xs leading-relaxed">
          Hanya untuk santri <strong>non-Aliyah / non-Kuliah Syariah</strong> yang bertugas sebagai pengurus mukim PPS agar masuk dalam kuota perapian rambut.
        </div>

        {/* 1. Input ID PPS (Enter untuk mencari, tombol X untuk menghapus) */}
        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5">
            ID PPS Santri <span className="text-rose-400">*</span>
          </label>
          <div className="relative flex items-center">
            <input
              ref={inputRef}
              type="text"
              value={idPpsInput}
              onChange={(e) => handleIdChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleSearchSantri();
                }
              }}
              placeholder="Ketik ID PPS lalu tekan Enter..."
              className="w-full h-9 pl-3 pr-8 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-100 text-xs font-mono placeholder:font-sans focus:outline-none focus:ring-1 focus:border-indigo-500 focus:ring-indigo-500 transition-colors"
            />
            <div className="absolute right-2 flex items-center">
              {isSearching ? (
                <Loader2 className="w-3.5 h-3.5 text-indigo-400 animate-spin" />
              ) : (
                idPpsInput && (
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={handleClearIdInput}
                    className="p-1 rounded-md text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800 transition-colors focus:outline-none"
                    title="Hapus ID PPS"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )
              )}
            </div>
          </div>
        </div>

        {/* 2. Slot Verifikasi Santri (Ukuran Tetap Anti-Lonjak) */}
        <SantriVerificationCard
          isSearching={isSearching}
          searchError={searchError}
          eligibilityError={eligibilityError}
          santriPreview={santriPreview}
          existingPengurus={existingPengurus}
        />

        {/* 3. Dropdown Jabatan dengan Portal Melayang Bebas */}
        <JabatanDropdown
          selectedJabatan={selectedJabatan}
          onSelectJabatan={setSelectedJabatan}
          options={cleanJabatanList}
          disabled={!santriPreview || !!eligibilityError}
        />

        {/* 4. Footer Tombol Aksi Manual */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-3.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white text-xs font-medium transition-colors"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleSavePengurus}
            disabled={isFormDisabled}
            className="inline-flex items-center gap-2 h-9 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg text-xs font-semibold shadow-sm transition-colors"
          >
            {isSubmitting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : existingPengurus ? (
              <Save className="w-3.5 h-3.5" />
            ) : (
              <Plus className="w-3.5 h-3.5" />
            )}
            <span>{existingPengurus ? "Perbarui Jabatan" : "Tambah Pengurus"}</span>
          </button>
        </div>
      </div>
    </BaseModal>
  );
};