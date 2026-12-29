// src/features/perizinan/hooks/usePerizinanPage.ts
import { useState, useMemo, useEffect } from "react";
import { useAuth } from "@/features/auth";
import { useToast } from "@/context/ToastContext";
import {
  usePerizinanHariIniList,
  calculateStatsHariIni,
  useCheckInIzin,
} from "./api/usePerizinanApi";
import { KEPERLUAN_ITEMS, type PerizinanExpanded } from "../types";
import type { PerizinanStatusFilter } from "../components/PerizinanToolbar";

const PER_PAGE = 15;

export function usePerizinanPage() {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();

  const [statusFilter, setStatusFilter] = useState<PerizinanStatusFilter>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [isScanModalOpen, setIsScanModalOpen] = useState(false);

  const { data: todayList = [], isLoading, refetch } = usePerizinanHariIniList();
  const checkInMutation = useCheckInIzin();

  useEffect(() => {
    setPage(1);
  }, [statusFilter, search]);

  const stats = useMemo(() => calculateStatsHariIni(todayList), [todayList]);

  const counts = useMemo(() => {
    return {
      all: todayList.length,
      keluar: todayList.filter((r) => r.status === "keluar").length,
      kembali: todayList.filter((r) => r.status === "kembali").length,
    };
  }, [todayList]);

  // Filter & Urutkan: Waktu Izin Keluar Paling Baru di Atas
  const filteredList = useMemo(() => {
    const list = todayList.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) {
        return false;
      }

      if (search.trim()) {
        const q = search.toLowerCase();
        const nama = item.expand?.santri?.nama?.toLowerCase() || "";
        const idPps = item.id_pps.toLowerCase();
        const keperluan = (item.keperluan || "").toLowerCase();
        const keperluanLabel = (
          KEPERLUAN_ITEMS.find((k) => k.value === item.keperluan)?.label || ""
        ).toLowerCase();
        const keterangan = (item.keterangan || "").toLowerCase();
        const kabupaten = (item.expand?.santri?.kabupaten || "").toLowerCase();
        const domisili = (item.expand?.santri?.domisili || "").toLowerCase();

        return (
          idPps.includes(q) ||
          nama.includes(q) ||
          keperluan.includes(q) ||
          keperluanLabel.includes(q) ||
          keterangan.includes(q) ||
          kabupaten.includes(q) ||
          domisili.includes(q)
        );
      }

      return true;
    });

    // Urutkan dari waktu izin keluar terbaru (descending)
    return list.sort((a, b) => new Date(b.created).getTime() - new Date(a.created).getTime());
  }, [todayList, statusFilter, search]);

  const totalItems = filteredList.length;
  const totalPages = Math.ceil(totalItems / PER_PAGE);
  const paginatedItems = useMemo(() => {
    const start = (page - 1) * PER_PAGE;
    return filteredList.slice(start, start + PER_PAGE);
  }, [filteredList, page]);

  const handleManualCheckIn = (item: PerizinanExpanded) => {
    if (!user?.id) return;
    checkInMutation.mutate(
      { perizinanId: item.id, petugasId: user.id },
      {
        onSuccess: () => {
          showSuccess(
            `Santri ${item.expand?.santri?.nama || item.id_pps} telah kembali ke asrama.`,
            "Konfirmasi Kembali"
          );
        },
        onError: (err) => showError(err.message, "Gagal Check-In"),
      }
    );
  };

  return {
    statusFilter,
    setStatusFilter,
    counts,
    search,
    setSearch,
    page,
    setPage,
    PER_PAGE,
    totalItems,
    totalPages,
    stats,
    isLoading,
    paginatedItems,
    isScanModalOpen,
    setIsScanModalOpen,
    handleManualCheckIn,
    isCheckInPending: checkInMutation.isPending,
    refetch,
  };
}