// src/features/perizinan/components/pos/PosIzinHeader.tsx
import React from "react";
import { Clock, Volume2, VolumeX } from "lucide-react";

interface PosIzinHeaderProps {
  wisTimeStr: string;
  enableSound: boolean;
  onToggleSound: () => void;
}

export const PosIzinHeader: React.FC<PosIzinHeaderProps> = ({
  wisTimeStr,
  enableSound,
  onToggleSound,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-zinc-950 border border-zinc-800">
      <div className="flex items-center gap-2">
        <span className="px-2.5 py-0.5 text-[10px] font-bold bg-indigo-600/20 text-indigo-300 rounded border border-indigo-500/30 tracking-wider">
          POS PERIZINAN
        </span>
        <span className="text-[11px] text-zinc-400 hidden sm:inline">
          Pindai kartu santri untuk izin keluar atau konfirmasi kembali
        </span>
      </div>

      <div className="flex items-center gap-2 ml-auto">
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 font-mono text-xs font-bold">
          <Clock className="w-3.5 h-3.5 text-amber-400" />
          <span>{wisTimeStr || "00:00:00 WIS"}</span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSound();
          }}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-colors font-sans text-xs font-medium ${
            enableSound
              ? "bg-indigo-600/20 border-indigo-500/40 text-indigo-300"
              : "bg-zinc-900 border-zinc-800 text-zinc-500"
          }`}
          title="Toggle Suara Beep (Shortcut: F1)"
        >
          {enableSound ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 text-zinc-500" />}
          <span className="text-[10px] text-zinc-400">F1</span>
        </button>
      </div>
    </div>
  );
};