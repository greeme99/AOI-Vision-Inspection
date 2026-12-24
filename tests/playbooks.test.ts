// 플레이북 레지스트리 검사: ID 유일성, 경로·데모 유효성, 본문 수치를 데모 데이터로 다시 계산
// (CV 유사도·판정 수치는 브라우저에서만 계산되므로 e2e/playbook-flow.mts가 데모 열기로 다시 확인한다)
import { test } from "node:test";
import assert from "node:assert/strict";
import { PLAYBOOKS, allScenarios, type PlaybookTarget } from "../src/guides/playbooks.ts";
import { DEMO_SAMPLES } from "../src/demo/demoSamples.ts";
import { SCENARIO_DEFECT_KNOWLEDGE_SEED, SCENARIO_INSPECTION_HISTORY_SEED } from "../src/data/testDataset.ts";
import { OVERRIDE_PREFIX, statsFromHistory, yieldPercent } from "../src/utils/inspectionStats.ts";
import { buildParetoData } from "../src/utils/pareto.ts";
import { buildEnhancedVlmPrompt, markAllLearned } from "../src/utils/defectLearner.ts";
import { UNCLASSIFIED_DEFECT } from "../src/utils/defectTypes.ts";

const TARGETS: PlaybookTarget[] = ["demo-panel", "master", "preset", "verdict", "vlm", "log", "knowledge", "pareto"];
const scenarios = allScenarios();
const byId = (id: string) => {
  const s = scenarios.find((x) => x.id === id);
  assert.ok(s, id);
  return s!;
};
const pct = (learned: number, total: number) => `${learned} / ${total} (${Math.round((learned / total) * 100)}%)`;

test("Playbook-01 8건 + Playbook-02 6건, ID가 유일하고 모든 화면 경로가 실제 화면 요소로 이어진다", () => {
  const ids = [...PLAYBOOKS.map((p) => p.id), ...scenarios.map((s) => s.id)];
  assert.equal(new Set(ids).size, ids.length);
  const count = (id: string) => PLAYBOOKS.find((p) => p.id === id)!.chapters.reduce((n, c) => n + c.scenarios.length, 0);
  assert.equal(count("playbook-01"), 8);
  assert.equal(count("playbook-02"), 6);
  for (const p of PLAYBOOKS) for (const s of p.chapters.flatMap((c) => c.scenarios)) assert.ok(s.id.startsWith(`PB${Number(p.code.split("-")[1])}-`), s.id);
  for (const s of scenarios) {
    assert.ok(s.path.length > 0, s.id);
    for (const p of s.path) assert.ok(TARGETS.includes(p.target), `${s.id} → ${p.label}`);
    if (s.coverage === "partial") assert.ok(s.coverageNote, `${s.id} 부분 가능 사유`);
    assert.ok(s.steps.length >= 2 && s.tips.length >= 1, s.id);
  }
});

test("데모 열기가 가리키는 샘플이 있고, 판정 수치가 샘플의 기대 판정과 맞다", () => {
  for (const s of scenarios) {
    const demo = s.demo;
    if (demo.kind !== "inspect") continue;
    const sample = DEMO_SAMPLES.find((x) => x.id === demo.sampleId);
    assert.ok(sample, `${s.id} 샘플`);
    assert.ok(["precision", "standard", "speed"].includes(demo.preset), s.id);
  }
  assert.equal(byId("PB1-01").figures.verdict, "OK");
  assert.equal(byId("PB1-02").figures.verdict, "OK");
  assert.equal(byId("PB1-03").figures.verdict, DEMO_SAMPLES.find((x) => x.id === "def-bridge")!.expected);
  assert.equal(byId("PB1-06").figures.verdict, DEMO_SAMPLES.find((x) => x.id === "def-missing")!.expected);
});

test("PB1-06 자동 저장 기본 유형은 미분류", () => {
  assert.equal(byId("PB1-06").figures.defaultType, UNCLASSIFIED_DEFECT);
});

test("PB1-07 수율·파레토 수치를 시나리오 데이터셋으로 다시 계산", () => {
  const s = byId("PB1-07");
  const stats = statsFromHistory(SCENARIO_INSPECTION_HISTORY_SEED);
  assert.equal(`${yieldPercent(stats)}%`, s.figures.yield);
  const { data } = buildParetoData(SCENARIO_DEFECT_KNOWLEDGE_SEED, SCENARIO_INSPECTION_HISTORY_SEED);
  assert.equal(String(data.reduce((n, d) => n + d.count, 0)), s.figures.total);
  assert.equal(data[0].category, s.figures.top);
  assert.equal(`${data[0].percentage}%`, s.figures.topShare);
  const vital = data.filter((d) => d.isVitalFew);
  assert.equal(String(vital.length), s.figures.vitalFew);
  assert.equal(`${vital[vital.length - 1].cumulativePercentage}%`, s.figures.vitalCum);
  assert.ok(s.result.includes(`OK ${stats.ok} · NG ${stats.ng}`));
});

test("PB1-08 학습 반영 상태와 프롬프트 규칙 수를 다시 계산", () => {
  const s = byId("PB1-08");
  const before = SCENARIO_DEFECT_KNOWLEDGE_SEED.filter((d) => d.isLearned).length;
  const after = markAllLearned(SCENARIO_DEFECT_KNOWLEDGE_SEED).filter((d) => d.isLearned).length;
  assert.equal(pct(before, SCENARIO_DEFECT_KNOWLEDGE_SEED.length), s.figures.learnedBefore);
  assert.equal(pct(after, SCENARIO_DEFECT_KNOWLEDGE_SEED.length), s.figures.learnedAfter);
  const { prompt } = buildEnhancedVlmPrompt("기본 프롬프트", SCENARIO_DEFECT_KNOWLEDGE_SEED);
  const top = prompt.split("주요 빈출 불량 유형: ")[1].split("\n")[0].split("), ").length;
  assert.equal(String(top), s.figures.topTypes);
  assert.equal(String((prompt.match(/- 사례\d+:/g) || []).length), s.figures.examples);
});

test("Playbook-02 판정 수치가 샘플의 기대 판정과 맞고, 정정·자동 저장 표시가 코드와 같다", () => {
  for (const id of ["PB2-01", "PB2-02", "PB2-03", "PB2-04", "PB2-05", "PB2-06"]) {
    const s = byId(id);
    if (s.demo.kind !== "inspect") continue;
    const sampleId = s.demo.sampleId;
    assert.equal(s.figures.verdict, DEMO_SAMPLES.find((x) => x.id === sampleId)!.expected, id);
  }
  const pb204 = byId("PB2-04").demo;
  assert.equal(pb204.kind === "inspect" ? pb204.preset : "", "speed");
  assert.equal(byId("PB2-05").figures.reasonPrefix, OVERRIDE_PREFIX);
  assert.equal(byId("PB2-06").figures.autoType, UNCLASSIFIED_DEFECT);
});
