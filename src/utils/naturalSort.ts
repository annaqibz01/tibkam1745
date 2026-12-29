// src/utils/naturalSort.ts

const idNaturalCollator = new Intl.Collator("id", {
  numeric: true,
  sensitivity: "base",
});

const FIVE_DIGIT_ID_RE = /^\d{5}$/;
const EIGHT_DIGIT_ID_RE = /^\d{8}$/;

export type SortDirection = "asc" | "desc";

export const isEmptySortValue = (
  value: string | null | undefined
): boolean => {
  if (value === null || value === undefined) return true;
  const trimmed = value.trim();
  return trimmed === "" || trimmed === "-";
};

export const compareNaturalId = (
  a: string | null | undefined,
  b: string | null | undefined,
  dir: SortDirection = "asc"
): number => {
  const emptyA = isEmptySortValue(a);
  const emptyB = isEmptySortValue(b);

  if (emptyA && emptyB) return 0;
  if (emptyA) return 1;
  if (emptyB) return -1;

  const cmp = idNaturalCollator.compare(a!.trim(), b!.trim());
  return dir === "desc" ? -cmp : cmp;
};

export const sortUniqueStringsId = (
  values: Iterable<string | null | undefined>
): string[] => {
  const unique = new Set<string>();
  for (const value of values) {
    if (isEmptySortValue(value)) continue;
    unique.add(value!.trim());
  }
  return Array.from(unique).sort((a, b) => compareNaturalId(a, b, "asc"));
};

const getIdPpsTier = (trimmed: string): 0 | 1 | 2 => {
  if (FIVE_DIGIT_ID_RE.test(trimmed)) return 0;
  if (EIGHT_DIGIT_ID_RE.test(trimmed)) return 1;
  return 2;
};

export const compareIdPps = (
  a: string | null | undefined,
  b: string | null | undefined,
  dir: SortDirection = "asc"
): number => {
  const emptyA = isEmptySortValue(a);
  const emptyB = isEmptySortValue(b);

  if (emptyA && emptyB) return 0;
  if (emptyA) return 1;
  if (emptyB) return -1;

  const trimmedA = a!.trim();
  const trimmedB = b!.trim();
  const tierA = getIdPpsTier(trimmedA);
  const tierB = getIdPpsTier(trimmedB);

  let cmp: number;
  if (tierA !== tierB) {
    cmp = tierA - tierB;
  } else if (tierA === 0 || tierA === 1) {
    cmp = Number(trimmedA) - Number(trimmedB);
  } else {
    cmp = idNaturalCollator.compare(trimmedA, trimmedB);
  }

  return dir === "desc" ? -cmp : cmp;
};
