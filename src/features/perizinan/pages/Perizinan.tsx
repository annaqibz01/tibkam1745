// src/features/perizinan/pages/Perizinan.tsx
import React from "react";
import { usePerizinanPage } from "../hooks/usePerizinanPage";
import { PerizinanHeader } from "../components/PerizinanHeader";
import { PerizinanStats } from "../components/PerizinanStats";
import { PerizinanToolbar } from "../components/PerizinanToolbar";
import { PerizinanTable } from "../components/PerizinanTable";
import { RapidScanIzinModal } from "../components/RapidScanIzinModal";
import { MasterPagination } from "@/features/master";

export default function PerizinanPage() {
  const p = usePerizinanPage();

  return (
    <div className="bg-zinc-950 min-h-screen p-4 sm:p-5 lg:p-6 space-y-4 font-sans">
      {/* 1. Header Banner Bersih (Masehi, Hijriyah & Jam WIS Sidogiri) */}
      <PerizinanHeader />

      {/* 2. 4 Kartu Metrik Harian Termasuk Rata-rata Durasi */}
      <PerizinanStats stats={p.stats} isLoading={p.isLoading} />

      {/* 3. Toolbar: Filter Status (Semua, Di Luar, Kembali) & Tombol POS */}
      <PerizinanToolbar
        statusFilter={p.statusFilter}
        onStatusFilterChange={p.setStatusFilter}
        search={p.search}
        onSearchChange={p.setSearch}
        onRefresh={p.refetch}
        isLoading={p.isLoading}
        onOpenScanModal={() => p.setIsScanModalOpen(true)}
      />

      {/* 4. Tabel Sesi Hari Ini */}
      <PerizinanTable
        items={p.paginatedItems}
        isLoading={p.isLoading}
        page={p.page}
        perPage={p.PER_PAGE}
        statusFilter={p.statusFilter}
        onCheckIn={p.handleManualCheckIn}
        isProcessing={p.isCheckInPending}
      />

      {/* 5. Pagination */}
      {p.totalItems > 0 && (
        <MasterPagination
          page={p.page}
          totalPages={p.totalPages}
          totalItems={p.totalItems}
          perPage={p.PER_PAGE}
          onPageChange={p.setPage}
        />
      )}

      {/* 6. Modal POS Pemindai */}
      <RapidScanIzinModal
        isOpen={p.isScanModalOpen}
        onClose={() => p.setIsScanModalOpen(false)}
      />
    </div>
  );
}