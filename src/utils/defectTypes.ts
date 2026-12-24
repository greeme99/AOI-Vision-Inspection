// 불량 피드백 창의 결함 유형 목록과 자동 추천.
// PCB 실장(SMT) 유형 이름은 시나리오 데이터셋(test-dataset, TEST_SCENARIO.md)과 같게 맞춰 파레토에서 한 항목으로 모인다.
export const UNCLASSIFIED_DEFECT = "미분류 (확인 필요)";

export const COMMON_DEFECT_TYPES = [
  "납 브릿지 (Solder Bridge)",
  "부품 미삽 (Missing Component)",
  "부품 오삽/틀어짐 (Misaligned Part)",
  "표면 스크래치 (Surface Scratch)",
  "하우징 크랙 (Crack)",
  "이물질 오염 (Contamination)",
  "나사/체결 누락",
  "틈새/유격 뒤틀림",
  "사출 버/미성형",
  UNCLASSIFIED_DEFECT,
];

const RULES: Array<[RegExp, string]> = [
  [/브릿지|브리지|쇼트|bridge/i, "납 브릿지 (Solder Bridge)"],
  [/미삽|미실장|missing/i, "부품 미삽 (Missing Component)"],
  [/오삽|틀어짐|비틀림|회전|misalign|tilt/i, "부품 오삽/틀어짐 (Misaligned Part)"],
  [/스크래치|흠집|긁힘|scratch/i, "표면 스크래치 (Surface Scratch)"],
  [/크랙|파손|균열|crack/i, "하우징 크랙 (Crack)"],
  [/이물|오염|플럭스|contamin/i, "이물질 오염 (Contamination)"],
  [/나사|체결/, "나사/체결 누락"],
  [/틈새|유격/, "틈새/유격 뒤틀림"],
];

/**
 * AI 진단 문구로 결함 유형을 추천한다. 단서가 없으면 "미분류"로 둔다.
 * (예전에는 단서가 없어도 "표면 스크래치"로 골라 두고 15초 뒤 자동 저장해, 브릿지·미삽이 스크래치로 쌓였다.)
 */
export function suggestDefectType(reason: string | undefined): string {
  const text = reason || "";
  for (const [re, type] of RULES) if (re.test(text)) return type;
  return UNCLASSIFIED_DEFECT;
}
