// src/features/laporan/perizinan/components/PerizinanLaporanStats.tsx
import React from "react";
import { CheckCircle2, Clock, FileCheck2, Percent } from "lucide-react";
import type { PerizinanLaporanStats as StatsData } from "../types";

interface PerizinanLaporanStatsProps {
  stats: StatsData;
  isLoading?: boolean;
}

export const PerizinanLaporanStats: React.FC<PerizinanLaporanStatsProps> = ({
  stats,
  isLoading = false,
}) => {
  const cards = [
    {
      title: "Total Perizinan",
      value: stats.total.toLocaleString("id-ID"),
      sub: "Seluruh data sesuai filter aktif",
      icon: FileCheck2,
      iconBox: "bg-indigo-500/10 border-indigo-500/20 text-indigo-400",
      dotColor: "bg-indigo-400",
    },
    {
      title: "Santri Di Luar",
      value: stats.keluar.toLocaleString("id-ID"),
      sub: "Status keluar (belum kembali)",
      icon: Clock,
      iconBox: "bg-amber-500/10 border-amber-500/20 text-amber-400",
      dotColor: "bg-amber-400",
    },
    {
      title: "Santri Kembali",
      value: stats.kembali.toLocaleString("id-ID"),
      sub: "Status kembali ke pondok",
      icon: CheckCircle2,
      iconBox: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
      dotColor: "bg-emerald-400",
    },
    {
      title: "Rasio Kembali",
      value: stats.persenKembali,
      sub:
        stats.total > 0
          ? "Proporsi santri yang sudah kembali"
          : "Belum ada data terfilter",
      icon: Percent,
      iconBox: "bg-purple-500/10 border-purple-500/20 text-purple-400",
      dotColor: "bg-purple-400",
    },
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={`skel-lap-izin-${idx}`}
            className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 animate-pulse flex flex-col justify-between"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <div className="h-3 w-28 rounded bg-zinc-800" />
                <div className="h-7 w-20 rounded bg-zinc-800" />
              </div>
              <div className="w-8 h-8 rounded-lg bg-zinc-800" />
            </div>
            <div className="mt-3 pt-2 border-t border-zinc-800 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-zinc-800" />
              <div className="h-3 w-32 rounded bg-zinc-800/60" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 select-none font-sans">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.title}
            className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 shadow-sm flex flex-col justify-between"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <p className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
                  {card.title}
                </p>
                <p
                  className="text-2xl font-bold text-white font-mono tabular-nums truncate"
                  title={card.value}
                >
                  {card.value}
                </p>
              </div>
              <div className={`p-2 rounded-lg border shrink-0 ${card.iconBox}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 pt-2 border-t border-zinc-800 flex items-center gap-2 text-[11px] text-zinc-400">
              <span className={`w-1.5 h-1.5 rounded-full ${card.dotColor} shrink-0`} />
              <span className="truncate">{card.sub}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
