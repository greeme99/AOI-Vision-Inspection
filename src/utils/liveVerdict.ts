// 인스펙션 계기판 "현재 판정" 표시.
// 전에는 OK 20프레임이 쌓이기 전이면 모두 "FAIL (NG)"로 보여, 샘플을 바꾼 직후나
// 양품이 쌓이는 동안에도 NG처럼 보였다. 지금 프레임의 판정과 쌓인 프레임 수를 함께 본다.
export const OK_FRAMES_TO_PASS = 20;

export type LiveVerdictTone = "idle" | "pending" | "ok" | "ng";

export function liveVerdict(
  isInspecting: boolean,
  lastFrameOk: boolean | null,
  okFrames: number,
  required: number = OK_FRAMES_TO_PASS,
): { label: string; tone: LiveVerdictTone } {
  if (!isInspecting) return { label: "STATIC", tone: "idle" };
  if (lastFrameOk === null) return { label: "판정 대기", tone: "pending" };
  if (okFrames >= required) return { label: "PASS (OK)", tone: "ok" };
  if (lastFrameOk) return { label: `판정 중 ${okFrames}/${required}`, tone: "pending" };
  return { label: "FAIL (NG)", tone: "ng" };
}
