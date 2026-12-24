import type { InspectionHistory } from "../types.ts";

export interface InspectionStats {
  total: number;
  ok: number;
  ng: number;
}

/** 검사 이력에서 누적 통계를 다시 센다. 화면 숫자와 이력 목록이 어긋나지 않게 한다. */
export function statsFromHistory(history: InspectionHistory[]): InspectionStats {
  const ok = history.filter((h) => h.result === "OK").length;
  const ng = history.filter((h) => h.result === "NG").length;
  return { total: ok + ng, ok, ng };
}

/** 수율(%) = OK / 전체. 화면 표시와 같은 반올림(정수). */
export function yieldPercent(stats: InspectionStats): number {
  return stats.total > 0 ? Math.round((stats.ok / stats.total) * 100) : 0;
}
