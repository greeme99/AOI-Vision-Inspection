// 새로고침 뒤 기준 양품(Master)을 자동으로 고른다.
// 전에는 목록만 복원되고 선택은 비어 있어, 목록에서 다시 누르기 전까지 판정이 시작되지 않았다.
// 마지막으로 고른 기준이 남아 있으면 그것을, 없고 기준이 하나뿐이면 그 하나를 고른다.
export function pickStartupMaster(saved: unknown, names: string[]): string {
  if (typeof saved === "string" && names.includes(saved)) return saved;
  return names.length === 1 ? names[0] : "";
}

export type PresetName = "precision" | "standard" | "speed" | "custom";
const PRESETS: PresetName[] = ["precision", "standard", "speed", "custom"];

/** 저장된 프리셋 이름. 모르는 값이면 화면 값으로 다시 추정하지 않고 "custom"으로 둔다 */
export function restorePreset(saved: unknown): PresetName | null {
  return typeof saved === "string" && (PRESETS as string[]).includes(saved) ? (saved as PresetName) : null;
}

export type PresetValues = {
  binaryThreshold: number;
  passThreshold: number;
  deepLearningEnabled: boolean;
  dlPassThreshold: number;
  vlmEnabled: boolean;
};

/** 프리셋별 값. 프리셋을 누르면 이름과 함께 이 값을 바로 저장해야 새로고침 뒤 이름과 값이 어긋나지 않는다 */
export const PRESET_VALUES: Record<Exclude<PresetName, "custom">, PresetValues> = {
  // 정밀 모드: 미세 결함/크랙/스크래치 탐지, 높은 유사도 기준, 딥러닝/VLM 풀가동
  precision: { binaryThreshold: 35, passThreshold: 97, deepLearningEnabled: true, dlPassThreshold: 92, vlmEnabled: true },
  // 일반 모드: 균형 잡힌 속도와 신뢰성
  standard: { binaryThreshold: 50, passThreshold: 95, deepLearningEnabled: false, dlPassThreshold: 90, vlmEnabled: true },
  // 고속 모드: 대량 고속 생산라인, 노이즈 필터링 완화, 딜레이 없는 초고속 실시간 OpenCV
  speed: { binaryThreshold: 65, passThreshold: 90, deepLearningEnabled: false, dlPassThreshold: 85, vlmEnabled: false },
};
