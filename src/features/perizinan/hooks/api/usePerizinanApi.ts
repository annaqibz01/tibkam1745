// src/features/perizinan/hooks/api/usePerizinanApi.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { pb } from "@/lib/pocketbase";
import { toLocalYMD } from "@/utils/dateHelpers";
import { getLocalDayRangeFilter } from "@/utils/pbFilter";
import { dapatkanDetailWis } from "@/utils/waktuIstiwa";
import { parsePocketBaseError } from "@/utils/errorHandler";
import type { PerizinanExpanded } from "../../types";

export interface PerizinanStatsData {
  totalHariIni: number;
  diLuar: number;
  kembali: number;
  rataRataDurasi: string;
}

// 1. Hook Mengambil Seluruh Perizinan Sesi Hari Ini
export function usePerizinanHariIniList() {
  const todayYmd = toLocalYMD(new Date());

  return useQuery({
    queryKey: ["perizinan-hari-ini", todayYmd],
    queryFn: async () => {
      return await pb
        .collection("perizinan_santri")
        .getFullList<PerizinanExpanded>({
          filter: getLocalDayRangeFilter("tanggal_masehi", todayYmd),
          expand: "santri,petugas_keluar,petugas_kembali",
          sort: "-created",
          batch: 500,
        });
    },
    staleTime: 1000 * 5,
    refetchInterval: 5000,
  });
}

// 2. Helper Kalkulasi Metrik Stats Hari Ini (Termasuk Rata-rata Durasi)
export function calculateStatsHariIni(records: PerizinanExpanded[]): PerizinanStatsData {
  const totalHariIni = records.length;
  let diLuar = 0;
  let kembali = 0;
  let totalDurasiMenit = 0;
  let countKembali = 0;

  records.forEach((rec) => {
    if (rec.status === "keluar") {
      diLuar++;
    } else if (rec.status === "kembali") {
      kembali++;
      if (rec.created && rec.updated) {
        const start = new Date(rec.created).getTime();
        const end = new Date(rec.updated).getTime();
        const diffMenit = Math.max(0, Math.floor((end - start) / 60000));
        totalDurasiMenit += diffMenit;
        countKembali++;
      }
    }
  });

  // Format rata-rata durasi
  let rataRataDurasiStr = "-";
  if (countKembali > 0) {
    const avgMenit = Math.round(totalDurasiMenit / countKembali);
    if (avgMenit < 60) {
      rataRataDurasiStr = `${avgMenit} Menit`;
    } else {
      const jam = Math.floor(avgMenit / 60);
      const sisaMenit = avgMenit % 60;
      rataRataDurasiStr = sisaMenit > 0 ? `${jam} Jam ${sisaMenit} Menit` : `${jam} Jam`;
    }
  }

  return {
    totalHariIni,
    diLuar,
    kembali,
    rataRataDurasi: rataRataDurasiStr,
  };
}

// 3. Mutasi Manual Check-In (Santri Kembali)
export function useCheckInIzin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      perizinanId,
      petugasId,
    }: {
      perizinanId: string;
      petugasId: string;
    }) => {
      try {
        const detailWis = dapatkanDetailWis();
        return await pb.collection("perizinan_santri").update(perizinanId, {
          waktu_kembali_wis: detailWis.stringLengkap,
          status: "kembali",
          petugas_kembali: petugasId,
        });
      } catch (error) {
        throw new Error(parsePocketBaseError(error));
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["perizinan-hari-ini"] });
      queryClient.invalidateQueries({ queryKey: ["laporan-perizinan-list"] });
    },
  });
}