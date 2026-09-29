// src/features/rambut/components/RambutModals.tsx
import React from "react";
import { BaseModal } from "@/components/shared/BaseModal";
import { CreatePeriodeModal } from "./CreatePeriodeModal";
import { ManagePeriodeModal } from "./ManagePeriodeModal";
import { ExecuteSetorModal } from "./ExecuteSetorModal";
import { ManagePengurusModal } from "./ManagePengurusModal";
import { DispensasiModal } from "./DispensasiModal";
import { RapidScanPosModal } from "./RapidScanPosModal";
import { ImportPengurusModal } from "./ImportPengurusModal";
import { RefreshCw, Loader2, Trash2, User, Wand2, Sparkles } from "lucide-react";
import type { useRambutPage } from "../hooks/useRambutPage";

type RambutModalsProps = ReturnType<typeof useRambutPage>;

export const RambutModals: React.FC<RambutModalsProps> = (p) => {
  const hasQueue = p.stats.total > 0;
  const currentPeriodeNama = p.selectedPeriode?.nama_periode || p.activePeriode?.nama_periode || "Periode Aktif";

  return (
    <>
      <CreatePeriodeModal
        isOpen={p.activeModal === "CREATE_PERIODE"}
        onClose={() => p.setActiveModal(null)}
        onSubmit={p.handleCreatePeriode}
        isPending={p.isCreatePending}
        existingPeriodes={p.periodeList}
      />
      <ManagePeriodeModal
        isOpen={p.activeModal === "MANAGE_PERIODE"}
        onClose={() => p.setActiveModal(null)}
        periodeList={p.periodeList}
        isLoading={p.isPeriodeListLoading}
        selectedPeriodeId={p.currentPeriodeId}
        onSelectPeriode={(periode) => {
          p.setSelectedPeriode(periode);
          p.setActiveModal(null);
          p.setPage(1);
        }}
        onUpdateStatus={p.handleUpdateStatusPeriode}
        isUpdatingStatus={p.isUpdateStatusPending}
        onDeletePeriode={p.handleDeletePeriode}
        isDeletingPeriode={p.isDeletePeriodePending}
        onOpenCreateModal={() => p.setActiveModal("CREATE_PERIODE")}
      />
      <ExecuteSetorModal
        isOpen={!!p.selectedExecuteItem}
        onClose={() => p.setSelectedExecuteItem(null)}
        item={p.selectedExecuteItem}
        onConfirm={p.handleConfirmSetor}
        isPending={p.isExecutePending}
      />
      <DispensasiModal
        isOpen={!!p.selectedDispensasiItem}
        onClose={() => p.setSelectedDispensasiItem(null)}
        item={p.selectedDispensasiItem}
        onConfirm={p.handleConfirmDispensasi}
        isPending={p.isDispensasiPending}
      />
      <ManagePengurusModal
        isOpen={p.activeModal === "MANAGE_PENGURUS"}
        onClose={() => p.setActiveModal(null)}
        onSuccess={p.refetchAll}
        existingJabatans={p.jabatanOptions}
      />
      <RapidScanPosModal
        isOpen={p.activeModal === "POS"}
        onClose={() => p.setActiveModal(null)}
        periodeId={p.currentPeriodeId}
      />
      <ImportPengurusModal
        isOpen={p.activeModal === "IMPORT_PENGURUS"}
        onClose={() => p.setActiveModal(null)}
        onSuccessImport={p.refetchAll}
      />

      {/* Konfirmasi Hapus Pengurus */}
      <BaseModal
        isOpen={!!p.selectedDeletePengurus}
        onClose={() => !p.isDeletingPengurus && p.setSelectedDeletePengurus(null)}
        title="Konfirmasi Hapus Pengurus"
        icon={<Trash2 className="w-4 h-4 text-rose-400" />}
        maxWidth="max-w-md"
      >
        {p.selectedDeletePengurus && (
          <div className="space-y-4 px-1 pt-1 select-none font-sans">
            <div className="p-3 rounded-lg bg-zinc-950/70 border border-rose-500/30 space-y-2.5">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                <span className="text-[10px] text-zinc-400 uppercase">ID PPS Pengurus</span>
                <span className="text-xs font-bold text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
                  {p.selectedDeletePengurus.id_pps}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-md bg-rose-500/10 text-rose-400 border border-rose-500/20 shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-white truncate">
                    {p.selectedDeletePengurus.expand?.santri?.nama || "Pengurus / Petugas"}
                  </p>
                  <p className="text-xs text-purple-300">{p.selectedDeletePengurus.jabatan || "Petugas Cukur"}</p>
                </div>
              </div>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed bg-rose-950/30 p-3 rounded-lg border border-rose-500/20">
              Apakah Anda yakin ingin menghapus data petugas/pengurus ini dari sistem?
            </p>
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => p.setSelectedDeletePengurus(null)}
                disabled={p.isDeletingPengurus}
                className="h-9 px-3.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white text-xs font-medium transition-colors disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={p.handleConfirmDeletePengurus}
                disabled={p.isDeletingPengurus}
                className="inline-flex items-center gap-2 h-9 px-4 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors disabled:opacity-50"
              >
                {p.isDeletingPengurus ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                <span>Ya, Hapus Pengurus</span>
              </button>
            </div>
          </div>
        )}
      </BaseModal>

      {/* Generate / Smart Sync */}
      <BaseModal
        isOpen={p.activeModal === "CONFIRM_GENERATE"}
        onClose={() => !p.isGeneratePending && p.setActiveModal(null)}
        title={hasQueue ? "Smart Sync Rekonsiliasi Antrean" : "Generate Antrean Periode"}
        icon={hasQueue ? <RefreshCw className="w-4 h-4 text-purple-400" /> : <Wand2 className="w-4 h-4 text-amber-400" />}
        maxWidth="max-w-md"
      >
        <div className="space-y-4 px-1 pt-1 text-center font-sans select-none">
          <div className={`w-12 h-12 rounded-lg flex items-center justify-center mx-auto ${
            hasQueue ? "bg-purple-500/10 border border-purple-500/20 text-purple-400" : "bg-amber-500/10 border border-amber-500/20 text-amber-400"
          }`}>
            {hasQueue ? <RefreshCw className="w-6 h-6" /> : <Wand2 className="w-6 h-6 text-amber-300" />}
          </div>
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-white">
              {hasQueue ? `Sync Antrean "${currentPeriodeNama}"?` : `Generate Antrean "${currentPeriodeNama}"?`}
            </h4>
            <p className="text-xs text-zinc-300 leading-relaxed bg-zinc-950/60 p-3 rounded-lg border border-zinc-800 text-left">
              {hasQueue ? (
                <>
                  Sistem akan melakukan rekonsiliasi data:
                  <br /><br />
                  • <strong className="text-emerald-400">Data Baru:</strong> Otomatis ditambahkan.<br />
                  • <strong className="text-red-400">Petugas di copot:</strong> Otomatis dihapus.<br />
                  • <strong className="text-indigo-300">Data Lama:</strong> <u className="underline">Tetap utuh</u>.
                </>
              ) : (
                <>
                  Sistem akan memindai seluruh santri aktif yang berdomisili pps (Aliyah, Kuliah Syariah) dan Pengurus/Petugas untuk membuat daftar antrean awal periode <strong>{currentPeriodeNama}</strong>.
                </>
              )}
            </p>
          </div>
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-800">
            <button
              type="button"
              disabled={p.isGeneratePending}
              onClick={() => p.setActiveModal(null)}
              className="h-9 px-3.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white text-xs font-medium transition-colors disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={p.handleConfirmGenerateQueue}
              disabled={p.isGeneratePending}
              className={`inline-flex items-center gap-1.5 h-9 px-4 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors disabled:opacity-50 ${
                hasQueue ? "bg-purple-600 hover:bg-purple-500" : "bg-amber-600 hover:bg-amber-500"
              }`}
            >
              {p.isGeneratePending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : hasQueue ? <RefreshCw className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5 text-amber-200" />}
              <span>{hasQueue ? "Jalankan Smart Sync" : "Proses Generate"}</span>
            </button>
          </div>
        </div>
      </BaseModal>
    </>
  );
};