// src/features/auth/components/BackendBootstrapGate.tsx
import { createContext, useContext, type ReactNode } from "react";
import { AlertCircle, Loader2, RefreshCw } from "lucide-react";
import { useBackendBootstrap } from "../hooks/useBackendBootstrap";

interface BackendBootstrapContextValue {
  needsSetup: boolean;
  markSetupComplete: () => void;
}

const BackendBootstrapContext = createContext<BackendBootstrapContextValue | null>(null);

export function useBackendBootstrapState(): BackendBootstrapContextValue {
  const ctx = useContext(BackendBootstrapContext);
  if (!ctx) {
    throw new Error("useBackendBootstrapState must be used inside BackendBootstrapGate");
  }
  return ctx;
}

interface BackendBootstrapGateProps {
  children: ReactNode | ((state: BackendBootstrapContextValue) => ReactNode);
}

export function BackendBootstrapGate({ children }: BackendBootstrapGateProps) {
  const { phase, needsSetup, errorMessage, elapsedSeconds, retry, markSetupComplete } =
    useBackendBootstrap();

  if (phase === "checking_health" || phase === "checking_setup") {
    const label =
      phase === "checking_health"
        ? "Menyiapkan database lokal..."
        : "Memeriksa status setup awal...";

    return (
      <div className="h-full w-full flex items-center justify-center bg-zinc-950 p-4 select-text">
        <div className="w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-xl p-6 text-center">
          <div className="flex justify-center mb-3">
            <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
          </div>
          <h2 className="text-sm font-semibold text-zinc-100">{label}</h2>
          <p className="text-xs text-zinc-400 mt-1.5">
            Mohon tunggu sementara layanan lokal dan migrasi data dipersiapkan.
          </p>
          {elapsedSeconds >= 5 && (
            <p className="text-[11px] text-zinc-500 font-mono mt-3">
              Waktu berjalan: {elapsedSeconds} detik
            </p>
          )}
        </div>
      </div>
    );
  }

  if (phase === "error") {
    return (
      <div className="h-full w-full flex items-center justify-center bg-zinc-950 p-4 select-text">
        <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-xl p-6">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-zinc-100">
                Gagal Menghubungkan ke Database Lokal
              </h2>
              <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed break-words">
                {errorMessage}
              </p>
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={retry}
              className="h-9 px-4 inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg border border-indigo-500/30 transition-colors focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Coba Lagi</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const contextValue: BackendBootstrapContextValue = {
    needsSetup,
    markSetupComplete,
  };

  return (
    <BackendBootstrapContext.Provider value={contextValue}>
      {typeof children === "function" ? children(contextValue) : children}
    </BackendBootstrapContext.Provider>
  );
}
