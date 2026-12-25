// 스마트폰 브릿지 서버(/api/dev-bridge) 상태.
// GitHub Pages 같은 정적 배포에는 이 서버가 없어 요청이 404로 돌아온다. 그때는 0.35초마다 다시 묻지 않고
// 화면에 "연동 서버 없음"을 보여 준다(로컬 서버 `npm run dev`에서만 스마트폰 연동이 동작한다).
export type BridgeState = "checking" | "ready" | "missing";

/** 서버 없음으로 본 뒤 다시 확인하는 간격(밀리초) */
export const BRIDGE_RETRY_MS = 30_000;

/** 연동 서버의 응답인지: 2xx이면서 JSON이어야 한다(정적 서버는 모르는 주소에 index.html을 200으로 돌려주기도 한다). */
export function isBridgeResponse(status: number, contentType: string | null): boolean {
  return status >= 200 && status < 300 && /json/i.test(contentType || "");
}

/** pull 응답의 HTTP 상태로 다음 상태를 정한다. status가 null이면 네트워크 오류(상태 유지). */
export function nextBridgeState(prev: BridgeState, status: number | null, contentType: string | null = "application/json"): BridgeState {
  if (status === null) return prev;
  if (status >= 200 && status < 300) return isBridgeResponse(status, contentType) ? "ready" : "missing";
  if (status === 404 || status === 405 || status === 501) return "missing";
  return prev;
}

/** 이번 주기에 pull을 보낼지: 서버 없음 상태면 BRIDGE_RETRY_MS가 지났을 때만 다시 묻는다. */
export function shouldPollBridge(state: BridgeState, lastTryAt: number, now: number): boolean {
  return state !== "missing" || now - lastTryAt >= BRIDGE_RETRY_MS;
}

/** 연결 상태 배지 문구 */
export function bridgeBadge(state: BridgeState, connected: boolean, deviceName?: string): string {
  if (connected) return `${deviceName || "스마트폰"} 연결됨`;
  if (state === "missing") return "연동 서버 없음";
  return "미연결 (QR 필요)";
}

export const BRIDGE_MISSING_NOTE =
  "이 주소(정적 배포)에는 스마트폰 연동 서버가 없습니다. 로컬 서버(npm run dev)로 연 주소에서 사용하세요.";
