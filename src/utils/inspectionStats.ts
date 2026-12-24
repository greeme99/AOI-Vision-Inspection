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

export const OVERRIDE_PREFIX = "(작업자 수동 승인)";

/**
 * 양품 오탐 정정: NG 이력 한 건을 OK로 바꾸고 누적 통계를 옮긴다.
 * 이미 OK이거나 없는 이력이면 그대로 돌려준다(두 번 눌러도 한 번만 반영).
 */
export function applyFalsePositiveOverride(
  stats: InspectionStats,
  history: InspectionHistory[],
  id: string
): { stats: InspectionStats; history: InspectionHistory[] } {
  const target = history.find((h) => h.id === id);
  if (!target || target.result !== "NG") return { stats, history };
  return {
    stats: { ...stats, ok: stats.ok + 1, ng: Math.max(0, stats.ng - 1) },
    history: history.map((h) =>
      h.id === id ? { ...h, result: "OK" as const, reason: `${OVERRIDE_PREFIX} ${h.reason || ""}`.trim() } : h
    ),
  };
}
