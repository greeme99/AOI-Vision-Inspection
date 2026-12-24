/** VLM(Gemini) 이중 검사 결과. 서버나 키가 없어 부르지 못하면 unavailable */
export type VlmOutcome =
  | {
      status: "ok";
      result: "OK" | "NG";
      reason: string;
      confidence?: number;
      defects?: Array<{ x: number; y: number; w: number; h: number; label: string }>;
    }
  | { status: "unavailable"; reason: string };

export interface Verdict {
  finalOK: boolean;
  aiReason: string;
  aiConfidence?: number;
  /** VLM 없이 CV(OpenCV) 판정만으로 결론 낸 경우 */
  cvOnly: boolean;
}

/**
 * 최종 판정. CV가 1차 판정이고 VLM은 이중 검사다.
 * - VLM이 NG라고 하면 NG (보수적으로 불합격 쪽을 따른다)
 * - VLM을 부르지 못했으면 CV 판정을 그대로 쓰고, 사유에 "VLM 미연결"을 남긴다.
 *   (예전에는 VLM 연결 실패를 NG로 처리해, 서버가 없는 GitHub Pages에서는 모든 검사가 NG였다.)
 */
export function resolveVerdict(cvOK: boolean, vlm: VlmOutcome | null): Verdict {
  if (!vlm) return { finalOK: cvOK, aiReason: "", cvOnly: true };
  if (vlm.status === "unavailable") {
    return { finalOK: cvOK, aiReason: `VLM 미연결 · CV 단독 판정 (${vlm.reason})`, cvOnly: true };
  }
  return {
    finalOK: cvOK && vlm.result !== "NG",
    aiReason: vlm.reason,
    aiConfidence: vlm.confidence,
    cvOnly: false,
  };
}

/**
 * CV(OpenCV) 1차 판정.
 * 전체 유사도가 기준 이상이어도 국부 결함 영역(이진화 후 면적 30px 초과 덩어리)이 하나라도 있으면 NG다.
 * (예전에는 유사도만 봐서, 납 브릿지처럼 작은 결함은 유사도 99%대로 OK가 됐다.)
 */
export function cvVerdict(similarity: number, passThreshold: number, defectBlobCount: number): boolean {
  return similarity >= passThreshold && defectBlobCount === 0;
}
