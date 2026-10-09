// src/features/perizinan/components/PerizinanHeader.tsx
import React, { useMemo } from "react";
import { DoorOpen, Clock, CalendarDays, Moon } from "lucide-react";
import { PageHeader } from "@/components/shared";
import { useWaktuIstiwa } from "@/hooks/useWaktuIstiwa";
import { useTodayHijri } from "@/features/kalender";

export const PerizinanHeader: React.FC = () => {
  const waktuWis = useWaktuIstiwa();
  const { data: todayHijri } = useTodayHijri();

  const formattedGregorian = useMemo(() => {
    return new Date().toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }, []);

  // Tanggal Masehi & Tanggal Hijriyah
  const dateBadges = (
    <div className="flex flex-wrap items-center gap-2 text-xs font-sans">
      <div className="flex items-center gap-1.5 text-zinc-300 bg-zinc-950/80 px-2.5 py-1 rounded-md border border-zinc-800 font-mono text-xs">
        <CalendarDays className="w-3.5 h-3.5 text-zinc-400" />
        <span>{formattedGregorian}</span>
      </div>

      <div className="flex items-center gap-1.5 text-amber-300 bg-amber-500/10 px-2.5 py-1 rounded-md border border-amber-500/20 font-mono text-xs">
        <Moon className="w-3.5 h-3.5 text-amber-400" />
        <span>{todayHijri?.string_hijri || "Memuat..."}</span>
      </div>
    </div>
  );

  // Widget Jam Istiwa' Sidogiri Live
  const clockWidget = (
    <div className="rounded-lg border border-zinc-800 bg-zinc-950/90 px-4 py-2 shadow-sm select-none flex items-center gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-md bg-zinc-900 border border-zinc-800 text-indigo-400 shrink-0">
        <Clock className="w-4 h-4" />
      </div>

      <div className="space-y-0.5">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-zinc-400">
            Waktu Istiwa'
          </span>
          <span className="text-[9px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-1 rounded border border-emerald-500/20">
            SIDOGIRI
          </span>
        </div>
        <p className="font-mono text-xl sm:text-2xl font-bold tracking-tight text-white flex items-baseline gap-1">
          <span>
            {waktuWis.jam}:{waktuWis.menit}:{waktuWis.detik}
          </span>
          <span className="text-[11px] font-semibold text-zinc-500">WIS</span>
        </p>
      </div>
    </div>
  );

  return (
    <PageHeader
      badgeIcon={<DoorOpen className="w-3.5 h-3.5 text-indigo-400" />}
      badgeLabel="Layanan Perizinan"
      statusBadge={dateBadges}
      title="Perizinan Santri"
      description="Pencatatan dan pemantauan perizinan santri keluar lingkungan pondok pesantren."
      widget={clockWidget}
    />
  );
};