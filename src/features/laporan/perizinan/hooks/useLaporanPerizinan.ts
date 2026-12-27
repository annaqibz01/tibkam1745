// src/features/laporan/perizinan/hooks/useLaporanPerizinan.ts
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { pb } from "@/lib/pocketbase";
import { useToast } from "@/context/ToastContext";
import { parsePocketBaseError } from "@/utils/errorHandler";
import { exportPerizinanToExcel } from "../utils/exportPerizinanExcel";
import {
  extractIsoDate,
  formatPetugasName,
  type PerizinanKeperluanFilter,
  type PerizinanLaporanExpanded,
  type PerizinanLaporanStats,
  type PerizinanStatusFilter,
} from "../types";

const PER_PAGE = 15;

export function useLaporanPerizinan() {
  const { showSuccess, showError } = useToast();

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [statusFilter, setStatusFilter] = useState<PerizinanStatusFilter>("all");
  const [keperluanFilter, setKeperluanFilter] =
    useState<PerizinanKeperluanFilter>("all");
  const [domisiliFilter, setDomisiliFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [isExporting, setIsExporting] = useState(false);

  const query = useQuery<PerizinanLaporanExpanded[], Error>({
    queryKey: ["laporan-perizinan-list"],
    queryFn: async () => {
      try {
        return await pb
          .collection("perizinan_santri")
          .getFullList<PerizinanLaporanExpanded>({
            expand: "santri,petugas_keluar,petugas_kembali",
            sort: "-created",
            batch: 500,
          });
      } catch (err) {
        throw new Error(parsePocketBaseError(err));
      }
    },
    staleTime: 1000 * 30,
  });

  useEffect(() => {
    if (query.isError && query.error) {
      showError(
        `Gagal memuat data laporan perizinan: ${query.error.message}`,
        "Gagal Memuat"
      );
    }
  }, [query.isError, query.error, showError]);

  const rawRecords = useMemo(() => query.data ?? [], [query.data]);

  const domisiliOptions = useMemo(() => {
    const set = new Set<string>();
    rawRecords.forEach((rec) => {
      const dom = rec.expand?.santri?.domisili?.trim();
      if (dom) set.add(dom);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, "id"));
  }, [rawRecords]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return rawRecords.filter((rec) => {
      const recDate = extractIsoDate(rec.tanggal_masehi);
      if (startDate && (!recDate || recDate < startDate)) return false;
      if (endDate && (!recDate || recDate > endDate)) return false;
      if (statusFilter !== "all" && rec.status !== statusFilter) return false;
      if (keperluanFilter !== "all" && rec.keperluan !== keperluanFilter) {
        return false;
      }

      const santri = rec.expand?.santri;
      const dom = santri?.domisili?.trim() ?? "";
      if (domisiliFilter !== "all" && dom !== domisiliFilter) return false;

      if (q) {
        const haystack = [
          rec.id_pps,
          santri?.nama,
          dom,
          rec.keterangan,
          rec.tanggal_hijri,
          formatPetugasName(rec.expand?.petugas_keluar),
          formatPetugasName(rec.expand?.petugas_kembali),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [
    rawRecords,
    startDate,
    endDate,
    statusFilter,
    keperluanFilter,
    domisiliFilter,
    searchQuery,
  ]);

  const stats: PerizinanLaporanStats = useMemo(() => {
    const total = filteredRecords.length;
    let keluar = 0;
    let kembali = 0;

    filteredRecords.forEach((rec) => {
      if (rec.status === "keluar") keluar++;
      if (rec.status === "kembali") kembali++;
    });

    const persenKembali =
      total > 0 ? `${((kembali / total) * 100).toFixed(1)}%` : "0.0%";

    return { total, keluar, kembali, persenKembali };
  }, [filteredRecords]);

  useEffect(() => {
    setPage(1);
  }, [
    startDate,
    endDate,
    statusFilter,
    keperluanFilter,
    domisiliFilter,
    searchQuery,
  ]);

  const totalItems = filteredRecords.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PER_PAGE));
  const safePage = Math.min(page, totalPages);

  const paginatedRecords = useMemo(() => {
    const startIdx = (safePage - 1) * PER_PAGE;
    return filteredRecords.slice(startIdx, startIdx + PER_PAGE);
  }, [filteredRecords, safePage]);

  const hasActiveFilters = Boolean(
    startDate ||
      endDate ||
      statusFilter !== "all" ||
      keperluanFilter !== "all" ||
      domisiliFilter !== "all" ||
      searchQuery.trim()
  );

  const handleResetFilters = () => {
    setStartDate("");
    setEndDate("");
    setStatusFilter("all");
    setKeperluanFilter("all");
    setDomisiliFilter("all");
    setSearchQuery("");
    setPage(1);
  };

  const handleExportExcel = async () => {
    if (isExporting || filteredRecords.length === 0) return;
    setIsExporting(true);

    try {
      await exportPerizinanToExcel({
        records: filteredRecords,
        stats,
        startDate,
        endDate,
      });
      showSuccess("File Excel laporan perizinan berhasil diunduh!", "Export Sukses");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan saat ekspor.";
      showError(`Gagal mengunduh Excel: ${msg}`, "Export Gagal");
    } finally {
      setIsExporting(false);
    }
  };

  return {
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    statusFilter,
    setStatusFilter,
    keperluanFilter,
    setKeperluanFilter,
    domisiliFilter,
    setDomisiliFilter,
    domisiliOptions,
    searchQuery,
    setSearchQuery,
    hasActiveFilters,
    handleResetFilters,
    page: safePage,
    setPage,
    perPage: PER_PAGE,
    totalItems,
    totalPages,
    stats,
    filteredRecords,
    paginatedRecords,
    isLoading: query.isLoading || query.isFetching,
    isError: query.isError,
    errorMessage: query.error?.message ?? "",
    isExporting,
    onRefresh: () => {
      void query.refetch();
    },
    handleExportExcel,
  };
}
