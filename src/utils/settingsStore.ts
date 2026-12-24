// 앱 설정(VLM_AOI_SETTINGS_V2)에 값 일부만 덮어써 저장한다.
// 프롬프트처럼 검사와 무관하게 바뀌는 값이 새로고침 뒤에도 남게 하려는 용도.
export const SETTINGS_KEY = "VLM_AOI_SETTINGS_V2";

export function mergeSettings(raw: string | null, patch: Record<string, unknown>): string {
  let base: Record<string, unknown> = {};
  try {
    const parsed = raw ? JSON.parse(raw) : {};
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) base = parsed;
  } catch {
    // 깨진 저장값은 버리고 새로 쓴다
  }
  return JSON.stringify({ ...base, ...patch });
}

export function saveSettingsPatch(patch: Record<string, unknown>): void {
  try {
    localStorage.setItem(SETTINGS_KEY, mergeSettings(localStorage.getItem(SETTINGS_KEY), patch));
  } catch (e) {
    console.warn("설정 일부 저장 실패:", e);
  }
}
