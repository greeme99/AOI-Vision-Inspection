import type { DefectRecord, InspectionHistory } from "../types.ts";

export interface ParetoDataPoint {
  category: string;
  count: number;
  percentage: number;
  cumulativePercentage: number;
  cumulativeCount: number;
  isVitalFew: boolean; // 80% 이내 주요 결함
}

export interface ParetoResult {
  data: ParetoDataPoint[];
  /** 집계할 불량이 없어 화면 구조를 보여 주는 예시 값을 쓴 경우 */
  isExample: boolean;
}

const EXAMPLE_COUNTS: Record<string, number> = {
  "표면 스크래치": 12,
  "나사/체결 누락": 7,
  "틈새/유격 뒤틀림": 4,
  "사출 버/미성형": 2,
  "이물/오염 부착": 1,
};

/** 같은 검사 건인지 판단하는 열쇠: 검사 ID 또는 시리얼+바코드 */
const keysOf = (x: { id: string; serial?: string; barcode?: string }) => {
  const keys = [`id:${x.id}`];
  if (x.serial && x.barcode && x.barcode !== "NON-BARCODE") keys.push(`sn:${x.serial}|${x.barcode}`);
  return keys;
};

function categoryFromReason(reason: string): string {
  if (reason.includes("스크래치") || reason.includes("흠집")) return "표면 스크래치";
  if (reason.includes("나사") || reason.includes("체결")) return "나사/체결 누락";
  if (reason.includes("틈새") || reason.includes("유격")) return "틈새/유격 뒤틀림";
  if (reason.includes("크랙") || reason.includes("파손")) return "외관 크랙/파손";
  if (reason.includes("이물") || reason.includes("오염")) return "이물/오염 부착";
  return "기타 결함";
}

/**
 * 결함 유형별 파레토 집계.
 * 불량유형 DB에 등록된 건은 DB 기준으로 한 번만 세고, DB에 없는 NG 이력만 보완해서 센다.
 * (예전에는 DB 건과 같은 검사의 NG 이력을 한 번 더 세어 건수가 두 배가 됐다.)
 */
export function buildParetoData(defectList: DefectRecord[], historyList: InspectionHistory[]): ParetoResult {
  const counts: Record<string, number> = {};
  const registered = new Set<string>();

  defectList.forEach((d) => {
    const type = d.defectType || "기타 결함";
    counts[type] = (counts[type] || 0) + 1;
    keysOf(d).forEach((k) => registered.add(k));
  });

  historyList.forEach((h) => {
    if (h.result !== "NG") return;
    if (keysOf(h).some((k) => registered.has(k))) return;
    if (h.defectLabels && h.defectLabels.length > 0) {
      h.defectLabels.forEach((lbl) => {
        counts[lbl] = (counts[lbl] || 0) + 1;
      });
    } else if (h.reason) {
      const cat = categoryFromReason(h.reason);
      counts[cat] = (counts[cat] || 0) + 1;
    }
  });

  const isExample = Object.keys(counts).length === 0;
  const source = isExample ? EXAMPLE_COUNTS : counts;
  const totalCount = Object.values(source).reduce((sum, c) => sum + c, 0);
  const sorted = Object.entries(source).sort((a, b) => b[1] - a[1]);

  let runningSum = 0;
  const data = sorted.map(([category, count]) => {
    runningSum += count;
    const cumulativePercentage = Math.round((runningSum / totalCount) * 1000) / 10;
    const percentage = Math.round((count / totalCount) * 1000) / 10;
    return {
      category,
      count,
      percentage,
      cumulativePercentage,
      cumulativeCount: runningSum,
      isVitalFew: cumulativePercentage <= 82, // 80% 컷오프
    };
  });
  return { data, isExample };
}
