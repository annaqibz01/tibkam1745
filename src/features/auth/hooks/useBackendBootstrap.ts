// src/features/auth/hooks/useBackendBootstrap.ts
import { useState, useEffect, useCallback } from "react";
import { pb } from "@/lib/pocketbase";

export type BootstrapPhase = "checking_health" | "checking_setup" | "ready" | "error";

interface SetupStatusResponse { needsSetup?: unknown }

const HEALTH_DEADLINE_MS = 60_000;
const HEALTH_POLL_INTERVAL_MS = 1_000;
const REQUEST_TIMEOUT_MS = 2_500;
const LOG_DIR_HINT = "%LOCALAPPDATA%\\com.tibkam1745\\logs";

export function getNormalizedPbBaseUrl(): string {
  const raw = (pb.baseURL || "").trim();
  return !raw || raw === "/" ? "" : raw.replace(/\/+$/, "");
}

async function fetchWithTimeout(url: string, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { method: "GET", cache: "no-store", signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

export function useBackendBootstrap() {
  const [phase, setPhase] = useState<BootstrapPhase>("checking_health");
  const [needsSetup, setNeedsSetup] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [attempt, setAttempt] = useState<number>(0);

  const retry = useCallback(() => {
    setErrorMessage("");
    setElapsedSeconds(0);
    setPhase("checking_health");
    setAttempt((prev) => prev + 1);
  }, []);

  const markSetupComplete = useCallback(() => {
    setNeedsSetup(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const startTime = Date.now();
    const baseUrl = getNormalizedPbBaseUrl();
    const ticker = window.setInterval(() => {
      if (!cancelled) setElapsedSeconds(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    const bootstrap = async () => {
      setPhase("checking_health");
      let isHealthy = false;
      while (!cancelled && Date.now() - startTime < HEALTH_DEADLINE_MS) {
        try {
          const res = await fetchWithTimeout(`${baseUrl}/api/health`, REQUEST_TIMEOUT_MS);
          if (res.ok) {
            isHealthy = true;
            break;
          }
        } catch {
          // Database may still be starting or running migrations; keep polling.
        }
        const remaining = HEALTH_DEADLINE_MS - (Date.now() - startTime);
        if (remaining <= 0) break;
        await new Promise((resolve) =>
          window.setTimeout(resolve, Math.min(HEALTH_POLL_INTERVAL_MS, remaining)),
        );
      }

      if (cancelled) return;
      if (!isHealthy) {
        setErrorMessage(
          `Database lokal tidak merespons setelah 60 detik. Periksa apakah aplikasi sedang berjalan di jendela lain atau lihat log di ${LOG_DIR_HINT}.`,
        );
        setPhase("error");
        return;
      }

      setPhase("checking_setup");
      try {
        const res = await fetchWithTimeout(`${baseUrl}/api/setup/status`, REQUEST_TIMEOUT_MS * 2);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as SetupStatusResponse;
        if (typeof data.needsSetup !== "boolean") {
          throw new Error("Format respons status setup tidak valid");
        }
        if (cancelled) return;
        setNeedsSetup(data.needsSetup);
        setPhase("ready");
      } catch (err) {
        if (cancelled) return;
        const detail = err instanceof Error ? err.message : "Kesalahan jaringan";
        setErrorMessage(
          `Gagal memeriksa status setup awal (${detail}). Pastikan layanan database berjalan normal dan periksa log di ${LOG_DIR_HINT}.`,
        );
        setPhase("error");
      }
    };

    void bootstrap();
    return () => {
      cancelled = true;
      window.clearInterval(ticker);
    };
  }, [attempt]);

  return { phase, needsSetup, errorMessage, elapsedSeconds, retry, markSetupComplete };
}
