// src/features/laporan/perizinan/pages/LaporanPerizinanPage.tsx
import React from "react";
import { MasterPagination } from "@/features/master";
import { useLaporanPerizinan } from "../hooks/useLaporanPerizinan";
import { PerizinanLaporanHeader } from "../components/PerizinanLaporanHeader";
import { PerizinanLaporanStats } from "../components/PerizinanLaporanStats";
import { PerizinanLaporanToolbar } from "../components/PerizinanLaporanToolbar";
import { PerizinanLaporanTable } from "../components/PerizinanLaporanTable";

export const LaporanPerizinanPage: React.FC = () => {
  const {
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
    page,
    setPage,
    perPage,
    totalItems,
    totalPages,
    stats,
    paginatedRecords,
    isLoading,
    isError,
    errorMessage,
    isExporting,
    onRefresh,
    handleExportExcel,
  } = useLaporanPerizinan();

  return (
    <div className="bg-zinc-950 min-h-screen p-4 sm:p-5 lg:p-6 space-y-4 font-sans">
      <PerizinanLaporanHeader
        startDate={startDate}
        endDate={endDate}
        totalItems={totalItems}
        isLoading={isLoading}
        isExporting={isExporting}
        onExportExcel={handleExportExcel}
      />

      <PerizinanLaporanStats stats={stats} isLoading={isLoading} />

      <PerizinanLaporanToolbar
        startDate={startDate}
        onChangeStartDate={setStartDate}
        endDate={endDate}
        onChangeEndDate={setEndDate}
        statusFilter={statusFilter}
        onChangeStatusFilter={setStatusFilter}
        keperluanFilter={keperluanFilter}
        onChangeKeperluanFilter={setKeperluanFilter}
        domisiliFilter={domisiliFilter}
        onChangeDomisiliFilter={setDomisiliFilter}
        domisiliOptions={domisiliOptions}
        searchQuery={searchQuery}
        onChangeSearchQuery={setSearchQuery}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
        onRefresh={onRefresh}
        isLoading={isLoading}
      />

      <PerizinanLaporanTable
        items={paginatedRecords}
        isLoading={isLoading}
        isError={isError}
        errorMessage={errorMessage}
        page={page}
        perPage={perPage}
      />

      {totalItems > 0 && (
        <MasterPagination
          page={page}
          totalPages={totalPages}
          totalItems={totalItems}
          perPage={perPage}
          onPageChange={setPage}
        />
      )}
    </div>
  );
};
