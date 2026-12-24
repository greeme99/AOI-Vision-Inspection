// 상단 헤더에 보여 줄 짧은 상태 문구.
// 헤더는 "지금 무엇으로, 어떤 조건으로 검사 중인가"와 엔진 상태만 담고, 세부는 각 패널에 둔다.
import type { PresetName } from "./startupMaster.ts";

export function inputSourceLabel(s: { demoSampleId: string; isUsingPhoneStream: boolean; isCameraActive: boolean }): string {
  if (s.isUsingPhoneStream) return "스마트폰 입력";
  if (s.demoSampleId) return "데모 입력";
  if (s.isCameraActive) return "카메라 입력";
  return "입력 없음";
}

const PRESET_LABEL: Record<PresetName, string> = {
  precision: "정밀 검사",
  standard: "일반 검사",
  speed: "고속 검사",
  custom: "사용자 설정",
};

export function presetLabel(p: PresetName): string {
  return PRESET_LABEL[p] ?? "사용자 설정";
}

/** 엔진 준비 상태 칩: 준비 전이면 무엇을 기다리는지, 준비되면 FPS·처리 시간 */
export function engineStatus(s: { cvReady: boolean; dlReady: boolean; fps: number; latencyMs: number }): {
  tone: "ok" | "wait";
  text: string;
  detail: string;
} {
  const detail = `OpenCV.js ${s.cvReady ? "준비" : "적재 중"} · TF Engine ${s.dlReady ? "준비" : "대기"} · FPS ${s.fps} · Latency ${s.latencyMs}ms`;
  if (!s.cvReady) return { tone: "wait", text: "엔진 적재 중", detail };
  return { tone: "ok", text: `엔진 준비 · ${s.fps} FPS · ${s.latencyMs}ms`, detail };
}

/** 불량 DB에서 작업자 확인이 필요한(미분류) 건수 */
export function unclassifiedCount(list: Array<{ defectType: string }>, unclassified: string): number {
  return (list || []).filter((d) => d.defectType === unclassified).length;
}

/** 운영/설정 모드: 검사 중이면 운영 모드(감도·ROI 잠금), 아니면 설정 모드 */
export function modeLabel(isInspecting: boolean): string {
  return isInspecting ? "운영 중 · 설정 잠김" : "설정 모드";
}
