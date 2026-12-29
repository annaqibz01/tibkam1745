// src/features/master/hooks/useMaster.ts
import { useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { pb } from "@/lib/pocketbase";
import type { MasterResponse, MasterRecord } from "@/types/pocketbase-types";
import {
  compareIdPps,
  compareNaturalId,
  sortUniqueStringsId,
} from "@/utils/naturalSort";

export interface UseMasterParams {
  page: number;
  perPage: number;
  search: string;
  statusFilter: "all" | "aktif" | "nonaktif";
  tingkatanFilter?: string;
  kelasFilter?: string;
  statusDomisiliFilter?: string;
  domisiliFilter?: string;
}

export interface UseMasterFilterOptionsParams {
  statusFilter?: "all" | "aktif" | "nonaktif";
  tingkatanFilter?: string;
  kelasFilter?: string;
  statusDomisiliFilter?: string;
  domisiliFilter?: string;
}

const MASTER_TABLE_FIELDS = [
  "id",
  "id_pps",
  "nama",
  "desa",
  "kecamatan",
  "kabupaten",
  "provinsi",
  "tingkatan",
  "kelas",
  "status_domisili",
  "domisili",
  "nama_ayah",
  "nama_ibu",
  "nama_wali",
  "kontak_wali",
  "status_aktif",
  "alasan_update_status",
  "keterangan_update_domisi",
].join(",");

const MASTER_QUERY_KEY = ["master"] as const;

type FilterField =
  | "status"
  | "tingkatan"
  | "kelas"
  | "status_domisili"
  | "domisili";

const matchesMasterFilters = (
  r: MasterResponse,
  filters: {
    statusFilter: "all" | "aktif" | "nonaktif";
    tingkatanFilter: string;
    kelasFilter: string;
    statusDomisiliFilter: string;
    domisiliFilter: string;
  },
  skipField?: FilterField
): boolean => {
  if (skipField !== "status") {
    if (filters.statusFilter === "aktif" && !r.status_aktif) return false;
    if (filters.statusFilter === "nonaktif" && r.status_aktif) return false;
  }
  if (skipField !== "tingkatan" && filters.tingkatanFilter !== "all") {
    if (
      !r.tingkatan
        ?.toLowerCase()
        .includes(filters.tingkatanFilter.toLowerCase())
    ) {
      return false;
    }
  }
  if (skipField !== "kelas" && filters.kelasFilter !== "all") {
    if (!r.kelas?.toLowerCase().includes(filters.kelasFilter.toLowerCase())) {
      return false;
    }
  }
  if (
    skipField !== "status_domisili" &&
    filters.statusDomisiliFilter !== "all"
  ) {
    if (r.status_domisili?.trim() !== filters.statusDomisiliFilter) {
      return false;
    }
  }
  if (skipField !== "domisili" && filters.domisiliFilter !== "all") {
    if (
      !r.domisili?.toLowerCase().includes(filters.domisiliFilter.toLowerCase())
    ) {
      return false;
    }
  }
  return true;
};

function useMasterAllRecords() {
  return useQuery<MasterResponse[]>({
    queryKey: MASTER_QUERY_KEY,
    queryFn: async () => {
      return pb.collection("master").getFullList<MasterResponse>({
        fields: MASTER_TABLE_FIELDS,
        batch: 500,
      });
    },
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * Menghasilkan opsi filter yang saling menyaring secara dinamis (Cascading)
 * dari cache tunggal Master.
 */
export function useMasterFilterOptions(params?: UseMasterFilterOptionsParams) {
  const statusFilter = params?.statusFilter || "all";
  const tingkatanFilter = params?.tingkatanFilter || "all";
  const kelasFilter = params?.kelasFilter || "all";
  const statusDomisiliFilter = params?.statusDomisiliFilter || "all";
  const domisiliFilter = params?.domisiliFilter || "all";

  const query = useMasterAllRecords();

  const data = useMemo(() => {
    const records = query.data ?? [];
    const activeFilters = {
      statusFilter,
      tingkatanFilter,
      kelasFilter,
      statusDomisiliFilter,
      domisiliFilter,
    };

    const tingkatanValues: string[] = [];
    const kelasValues: string[] = [];
    const statusDomisiliValues: string[] = [];
    const domisiliValues: string[] = [];

    for (const r of records) {
      if (
        matchesMasterFilters(r, activeFilters, "tingkatan") &&
        r.tingkatan?.trim()
      ) {
        tingkatanValues.push(r.tingkatan.trim());
      }
      if (matchesMasterFilters(r, activeFilters, "kelas") && r.kelas?.trim()) {
        kelasValues.push(r.kelas.trim());
      }
      if (
        matchesMasterFilters(r, activeFilters, "status_domisili") &&
        r.status_domisili?.trim()
      ) {
        statusDomisiliValues.push(r.status_domisili.trim());
      }
      if (
        matchesMasterFilters(r, activeFilters, "domisili") &&
        r.domisili?.trim()
      ) {
        const cleanDom = r.domisili.trim();
        const upperDom = cleanDom.toUpperCase();
        if (upperDom !== "PPS" && upperDom !== "LPPS") {
          domisiliValues.push(cleanDom);
        }
      }
    }

    return {
      tingkatanOptions: sortUniqueStringsId(tingkatanValues),
      kelasOptions: sortUniqueStringsId(kelasValues),
      statusDomisiliOptions: sortUniqueStringsId(statusDomisiliValues),
      domisiliOptions: sortUniqueStringsId(domisiliValues),
    };
  }, [
    query.data,
    statusFilter,
    tingkatanFilter,
    kelasFilter,
    statusDomisiliFilter,
    domisiliFilter,
  ]);

  return {
    ...query,
    data,
  };
}

export function useMaster() {
  const queryClient = useQueryClient();

  const useMasterList = (params: UseMasterParams) => {
    const {
      page,
      perPage,
      search,
      statusFilter,
      tingkatanFilter = "all",
      kelasFilter = "all",
      statusDomisiliFilter = "all",
      domisiliFilter = "all",
    } = params;

    const query = useMasterAllRecords();

    const data = useMemo(() => {
      const records = query.data ?? [];
      const q = search.trim().toLowerCase();
      const activeFilters = {
        statusFilter,
        tingkatanFilter,
        kelasFilter,
        statusDomisiliFilter,
        domisiliFilter,
      };

      const filtered = records.filter((r) => {
        if (!matchesMasterFilters(r, activeFilters)) return false;
        if (!q) return true;
        const nama = (r.nama || "").toLowerCase();
        const idPps = (r.id_pps || "").toLowerCase();
        return nama.includes(q) || idPps.includes(q);
      });

      const sorted = [...filtered].sort((a, b) => {
        const idCmp = compareIdPps(a.id_pps, b.id_pps, "asc");
        if (idCmp !== 0) return idCmp;
        const nameCmp = compareNaturalId(a.nama, b.nama, "asc");
        if (nameCmp !== 0) return nameCmp;
        return a.id.localeCompare(b.id);
      });

      const totalItems = sorted.length;
      const totalPages = Math.ceil(totalItems / perPage);
      const safePage = totalPages > 0 ? Math.min(Math.max(1, page), totalPages) : 1;
      const start = (safePage - 1) * perPage;

      return {
        items: sorted.slice(start, start + perPage),
        page: safePage,
        perPage,
        totalItems,
        totalPages,
      };
    }, [
      query.data,
      page,
      perPage,
      search,
      statusFilter,
      tingkatanFilter,
      kelasFilter,
      statusDomisiliFilter,
      domisiliFilter,
    ]);

    return {
      ...query,
      data,
    };
  };

  const useCreateMaster = () => {
    return useMutation({
      mutationFn: (data: Omit<MasterRecord, "id" | "created" | "updated">) =>
        pb.collection("master").create(data),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: MASTER_QUERY_KEY });
      },
    });
  };

  const useUpdateMaster = () => {
    return useMutation({
      mutationFn: ({
        id,
        ...data
      }: { id: string } & Partial<
        Omit<MasterRecord, "id" | "created" | "updated">
      >) => pb.collection("master").update(id, data),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: MASTER_QUERY_KEY });
      },
    });
  };

  return {
    useMasterList,
    useCreateMaster,
    useUpdateMaster,
  };
}
