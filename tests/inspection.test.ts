// E2E 점검(docs/E2E_시나리오북.md)에서 운영 화면으로 재현한 결함의 회귀 테스트
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SCENARIO_DEFECT_KNOWLEDGE_SEED, SCENARIO_INSPECTION_HISTORY_SEED } from "../src/data/testDataset.ts";
import { statsFromHistory, yieldPercent } from "../src/utils/inspectionStats.ts";
import { buildParetoData } from "../src/utils/pareto.ts";
import { resolveVerdict, cvVerdict } from "../src/utils/verdict.ts";
import { markAllLearned } from "../src/utils/defectLearner.ts";
import type { DefectRecord, InspectionHistory } from "../src/types.ts";

test("V1 시나리오 데이터셋 통계는 이력에서 센다: 20건 중 OK 10 · NG 10 · 수율 50%", () => {
  const stats = statsFromHistory(SCENARIO_INSPECTION_HISTORY_SEED);
  assert.deepEqual(stats, { total: 20, ok: 10, ng: 10 });
  assert.equal(yieldPercent(stats), 50);
});

test("V3 파레토는 DB 등록 건과 같은 검사의 NG 이력을 한 번만 센다(총 10건)", () => {
  const { data, isExample } = buildParetoData(SCENARIO_DEFECT_KNOWLEDGE_SEED, SCENARIO_INSPECTION_HISTORY_SEED);
  assert.equal(isExample, false);
  const total = data.reduce((n, d) => n + d.count, 0);
  assert.equal(total, 10);
  assert.deepEqual(
    data.map((d) => [d.category, d.count, d.percentage, d.cumulativePercentage]),
    [
      ["납 브릿지 (Solder Bridge)", 3, 30, 30],
      ["부품 미삽 (Missing Component)", 2, 20, 50],
      ["표면 스크래치 (Surface Scratch)", 2, 20, 70],
      ["부품 오삽/틀어짐 (Misaligned Part)", 1, 10, 80],
      ["하우징 크랙 (Crack)", 1, 10, 90],
      ["이물질 오염 (Contamination)", 1, 10, 100],
    ]
  );
  assert.deepEqual(
    data.filter((d) => d.isVitalFew).map((d) => d.category),
    ["납 브릿지 (Solder Bridge)", "부품 미삽 (Missing Component)", "표면 스크래치 (Surface Scratch)", "부품 오삽/틀어짐 (Misaligned Part)"]
  );
});

test("파레토: 실제 검사 흐름(같은 검사 ID)도 한 번만 세고, DB에 없는 NG 이력은 보완해서 센다", () => {
  const defect = { ...SCENARIO_DEFECT_KNOWLEDGE_SEED[0], id: "AOI-1", serial: "#0001", barcode: "NON-BARCODE" } as DefectRecord;
  const hist: InspectionHistory[] = [
    { id: "AOI-1", time: "", barcode: "NON-BARCODE", serial: "#0001", result: "NG", similarityCV: 99.3, defectLabels: ["변화"] },
    { id: "AOI-2", time: "", barcode: "NON-BARCODE", serial: "#0002", result: "NG", similarityCV: 99.1, reason: "표면 스크래치 감지" },
    { id: "AOI-3", time: "", barcode: "NON-BARCODE", serial: "#0003", result: "OK", similarityCV: 100 },
  ];
  const { data } = buildParetoData([defect], hist);
  assert.deepEqual(data.map((d) => [d.category, d.count]), [["납 브릿지 (Solder Bridge)", 1], ["표면 스크래치", 1]]);
  assert.equal(buildParetoData([], []).isExample, true);
});

test("V2 AI 학습을 실행하면 학습 반영 상태가 10/10(100%)이 된다", () => {
  assert.equal(SCENARIO_DEFECT_KNOWLEDGE_SEED.filter((d) => d.isLearned).length, 5);
  const learned = markAllLearned(SCENARIO_DEFECT_KNOWLEDGE_SEED);
  assert.equal(learned.filter((d) => d.isLearned).length, 10);
});

test("C1 VLM을 부르지 못하면 CV 판정을 유지한다(예전: 무조건 NG)", () => {
  const unavailable = { status: "unavailable" as const, reason: "HTTP 404" };
  assert.equal(resolveVerdict(true, unavailable).finalOK, true);
  assert.match(resolveVerdict(true, unavailable).aiReason, /VLM 미연결/);
  assert.equal(resolveVerdict(false, unavailable).finalOK, false);
  assert.equal(resolveVerdict(true, { status: "ok", result: "NG", reason: "브릿지" }).finalOK, false);
  assert.equal(resolveVerdict(false, { status: "ok", result: "OK", reason: "정상" }).finalOK, false);
  assert.equal(resolveVerdict(true, { status: "ok", result: "OK", reason: "정상", confidence: 97 }).aiConfidence, 97);
});

test("C9 국부 결함 영역이 하나라도 있으면 유사도가 높아도 NG", () => {
  assert.equal(cvVerdict(99.3, 95, 1), false); // 납 브릿지: 전체 유사도 99%대
  assert.equal(cvVerdict(100, 95, 0), true);
  assert.equal(cvVerdict(94.9, 95, 0), false);
});

test("C7 독립형 HTML 내보내기에 API 키를 넣지 않는다", () => {
  const src = readFileSync(new URL("../src/utils/standaloneExporter.ts", import.meta.url), "utf8");
  assert.ok(!src.includes('value="${vlmApiKey}"'));
});

test("V5 스마트폰 연결 링크가 배포 하위 경로를 유지한다", () => {
  const src = readFileSync(new URL("../src/components/SmartphoneBridgeModal.tsx", import.meta.url), "utf8");
  assert.ok(src.includes("${currentOrigin}${currentPath}?mode=mobile_node"));
});

test("C10 불량 유형 추천: 단서가 없으면 미분류, PCB 유형 이름은 시나리오 데이터셋과 같다", async () => {
  const { suggestDefectType, COMMON_DEFECT_TYPES, UNCLASSIFIED_DEFECT } = await import("../src/utils/defectTypes.ts");
  assert.equal(suggestDefectType("VLM 미연결 · CV 단독 판정 (HTTP 404)"), UNCLASSIFIED_DEFECT);
  assert.equal(suggestDefectType("U1 14~15번 핀 사이 납 브릿지 쇼트"), "납 브릿지 (Solder Bridge)");
  assert.equal(suggestDefectType("R1 부품 미삽"), "부품 미삽 (Missing Component)");
  for (const d of SCENARIO_DEFECT_KNOWLEDGE_SEED) assert.ok(COMMON_DEFECT_TYPES.includes(d.defectType), d.defectType);
});
