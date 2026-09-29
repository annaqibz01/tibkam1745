// src/features/rambut/hooks/useManagePengurusForm.ts
import { useState, useEffect, useRef, useMemo } from "react";
import { pb } from "@/lib/pocketbase";
import { useToast } from "@/context/ToastContext";
import { parsePocketBaseError } from "@/utils/errorHandler";
import type { MasterResponse, PengurusSantriResponse } from "@/types/pocketbase-types";

interface UseManagePengurusFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  existingJabatans?: string[];
}

export function useManagePengurusForm({
  isOpen,
  onClose,
  onSuccess,
  existingJabatans = [],
}: UseManagePengurusFormProps) {
  const { showSuccess, showError } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);

  const [idPpsInput, setIdPpsInput] = useState("");
  const [selectedJabatan, setSelectedJabatan] = useState("");

  const [isSearching, setIsSearching] = useState(false);
  const [santriPreview, setSantriPreview] = useState<MasterResponse | null>(null);
  const [existingPengurus, setExistingPengurus] = useState<PengurusSantriResponse | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [eligibilityError, setEligibilityError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const cleanJabatanList = useMemo(() => {
    const set = new Set<string>();
    existingJabatans.forEach((j) => {
      const trimmed = j.trim();
      if (trimmed) set.add(trimmed);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, "id-ID"));
  }, [existingJabatans]);

  useEffect(() => {
    if (isOpen) {
      setIdPpsInput("");
      setSelectedJabatan("");
      setSantriPreview(null);
      setExistingPengurus(null);
      setSearchError(null);
      setEligibilityError(null);
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [isOpen]);

  const handleSearchSantri = async () => {
    const cleanId = idPpsInput.trim();
    if (!cleanId || isSearching) return;

    setIsSearching(true);
    setSearchError(null);
    setEligibilityError(null);
    setSantriPreview(null);
    setExistingPengurus(null);

    try {
      const santri = await pb
        .collection("master")
        .getFirstListItem<MasterResponse>(`id_pps = "${cleanId}"`);
      setSantriPreview(santri);

      // Validasi 1: Status Domisili (Wajib Mukim PPS)
      const statusDomisili = (santri.status_domisili || "").toString().trim().toUpperCase();
      if (statusDomisili !== "PPS") {
        setEligibilityError(
          `Status domisili "${statusDomisili || "LPPS"}" (Bukan Mukim PPS). Tidak memenuhi syarat pengurus.`
        );
        return;
      }

      // Validasi 2: Tingkatan (Aliyah & Kuliah Syariah ditolak)
      const lowerTingkatan = (santri.tingkatan || "").toLowerCase();
      const isAliyahOrSyariah =
        lowerTingkatan.includes("aliyah") ||
        lowerTingkatan.includes("kuliah") ||
        lowerTingkatan.includes("syariah");

      if (isAliyahOrSyariah) {
        setEligibilityError(
          `Santri jenjang ${santri.tingkatan || "Aliyah/Kuliah Syariah"} sudah otomatis terdaftar Wajib Setor reguler.`
        );
        return;
      }

      try {
        const pengurus = await pb
          .collection("pengurus_santri")
          .getFirstListItem<PengurusSantriResponse>(`id_pps = "${cleanId}"`);
        setExistingPengurus(pengurus);

        if (pengurus.jabatan && cleanJabatanList.includes(pengurus.jabatan)) {
          setSelectedJabatan(pengurus.jabatan);
        }
      } catch {
        setExistingPengurus(null);
      }
    } catch {
      setSantriPreview(null);
      setExistingPengurus(null);
      setSearchError("ID PPS tidak terdaftar di database Master santri.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleIdChange = (val: string) => {
    setIdPpsInput(val);
    if (!val.trim() || santriPreview || searchError || eligibilityError) {
      setSantriPreview(null);
      setExistingPengurus(null);
      setSearchError(null);
      setEligibilityError(null);
      setSelectedJabatan("");
    }
  };

  const handleClearIdInput = () => {
    setIdPpsInput("");
    setSelectedJabatan("");
    setSantriPreview(null);
    setExistingPengurus(null);
    setSearchError(null);
    setEligibilityError(null);
    inputRef.current?.focus();
  };

  const handleSavePengurus = async () => {
    if (!santriPreview) {
      showError("Harap masukkan ID PPS yang valid terdaftar.", "Santri Tidak Ditemukan");
      return;
    }

    if (eligibilityError) {
      showError(eligibilityError, "Registrasi Ditolak");
      return;
    }

    if (!selectedJabatan.trim()) {
      showError("Harap pilih salah satu jabatan.", "Jabatan Wajib Dipilih");
      return;
    }

    setIsSubmitting(true);
    try {
      if (existingPengurus) {
        await pb.collection("pengurus_santri").update(existingPengurus.id, {
          jabatan: selectedJabatan.trim(),
          status_aktif: true,
        });
        showSuccess(
          `Jabatan ${santriPreview.nama} berhasil diperbarui menjadi "${selectedJabatan.trim()}".`,
          "Pengurus Diperbarui"
        );
      } else {
        await pb.collection("pengurus_santri").create({
          santri: santriPreview.id,
          id_pps: santriPreview.id_pps,
          jabatan: selectedJabatan.trim(),
          status_aktif: true,
        });
        showSuccess(
          `Berhasil mendaftarkan ${santriPreview.nama} sebagai "${selectedJabatan.trim()}".`,
          "Pengurus Ditambahkan"
        );
      }

      onSuccess?.();
      onClose();
    } catch (err: any) {
      showError(parsePocketBaseError(err) || "Gagal menyimpan pengurus.", "Terjadi Kesalahan");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormDisabled =
    isSubmitting || !santriPreview || !!eligibilityError || !selectedJabatan.trim();

  return {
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
  };
}