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
