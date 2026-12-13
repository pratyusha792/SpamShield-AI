import clsx, { type ClassValue } from "clsx";
export const cn = (...i: ClassValue[]) => clsx(i);
export const fmtDate = (iso: string) => new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
export const riskColor = (r: string) => r === "High" ? "text-rose-300 bg-rose-500/15 border-rose-400/30" : r === "Medium" ? "text-amber-300 bg-amber-500/15 border-amber-400/30" : "text-emerald-300 bg-emerald-500/15 border-emerald-400/30";
export function toCSV(rows: Record<string, unknown>[]) {
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const keys = Object.keys(rows[0] ?? {});
  return [keys.join(","), ...rows.map((r) => keys.map((k) => esc(r[k])).join(","))].join("\n");
}
