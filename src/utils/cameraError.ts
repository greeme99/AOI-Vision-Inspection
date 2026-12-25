// 카메라 연결 실패 이유를 작업자가 알아볼 말로 바꾼다(getUserMedia의 DOMException 이름 기준).
export function cameraErrorMessage(err: unknown): string {
  const name = (err as { name?: string } | null)?.name || "";
  switch (name) {
    case "NotFoundError":
    case "OverconstrainedError":
    case "DevicesNotFoundError":
      return "연결된 카메라를 찾지 못했습니다. 카메라를 연결한 뒤 다시 누르거나, 카메라 없이 캔버스 아래 도크의 데모 샘플로 검사하세요.";
    case "NotAllowedError":
    case "PermissionDeniedError":
    case "SecurityError":
      return "카메라 사용 권한이 거부되었습니다. 주소창 왼쪽 아이콘에서 카메라를 허용한 뒤 다시 누르세요.";
    case "NotReadableError":
    case "TrackStartError":
    case "AbortError":
      return "다른 프로그램이 카메라를 쓰고 있어 열 수 없습니다. 화상회의 앱 등을 닫은 뒤 다시 누르세요.";
    default:
      return "카메라를 열지 못했습니다. 카메라 연결과 브라우저 권한을 확인하세요.";
  }
}

/** VLM 서버 호출 실패 사유: 정적 배포(서버 없음)의 404·405는 상태 코드 대신 "VLM 서버 없음"으로 남긴다 */
export function vlmHttpReason(status: number): string {
  return status === 404 || status === 405 ? "VLM 서버 없음" : `HTTP ${status}`;
}
