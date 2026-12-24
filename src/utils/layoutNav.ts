// 화면 골격(사이드바 · 서랍 · 판정 스테이션)의 열림 상태 규칙.
// 서랍은 한 번에 하나만 열고, 같은 항목을 다시 누르면 닫는다.
import type { PlaybookTarget } from "../guides/playbooks.ts";

export type DrawerId = "input" | "master" | "recipe";

export const DRAWER_TITLE: Record<DrawerId, string> = {
  input: "입력 소스",
  master: "기준 마스터",
  recipe: "감도·ROI 레시피",
};

export function toggleDrawer(current: DrawerId | null, next: DrawerId): DrawerId | null {
  return current === next ? null : next;
}

/** 플레이북 화면 경로가 가리키는 요소가 들어 있는 서랍 (없으면 서랍과 무관) */
export function drawerForTarget(target: PlaybookTarget): DrawerId | null {
  if (target === "demo-panel") return "input";
  if (target === "master") return "master";
  if (target === "preset") return "recipe";
  return null;
}

/** 사이드바 "입력 소스" 옆 보조 글자 */
export function inputShortLabel(s: { demoSampleId: string; isUsingPhoneStream: boolean; isCameraActive: boolean }): string {
  if (s.isUsingPhoneStream) return "스마트폰";
  if (s.demoSampleId) return "데모";
  if (s.isCameraActive) return "카메라";
  return "없음";
}

export type StationTab = "judge" | "trend" | "ai";

/** 플레이북 화면 경로가 가리키는 요소가 들어 있는 판정 스테이션 탭 */
export function tabForTarget(target: PlaybookTarget): StationTab | null {
  if (target === "verdict" || target === "log") return "judge";
  if (target === "vlm") return "ai";
  return null;
}
