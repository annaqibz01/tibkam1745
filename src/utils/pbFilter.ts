// src/utils/pbFilter.ts

/**
 * Escapes backslashes and double quotes for safe interpolation inside
 * double-quoted PocketBase filter string literals.
 */
export function escapePbFilterValue(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

/**
 * Builds an inclusive local-day range filter instead of substring matching.
 */
export function getLocalDayRangeFilter(field: string, ymd: string): string {
  const escaped = escapePbFilterValue(ymd);
  return `${field} >= "${escaped} 00:00:00" && ${field} <= "${escaped} 23:59:59"`;
}
