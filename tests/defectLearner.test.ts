// U3: 미분류(확인 필요) 불량은 VLM 학습 프롬프트에 넣지 않는다
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildEnhancedVlmPrompt } from "../src/utils/defectLearner.ts";
import { UNCLASSIFIED_DEFECT } from "../src/utils/defectTypes.ts";
import type { DefectRecord } from "../src/types.ts";

const rec = (id: string, defectType: string, feedbackNote?: string) =>
  ({ id, timestamp: 0, serial: id, barcode: "B", imageUrl: "", defectType, severity: "MAJOR", similarityCV: 99, feedbackNote, isLearned: true }) as unknown as DefectRecord;

test("미분류는 빈출 유형·사례·학습 건수에서 빠진다", () => {
  const list = [rec("1", UNCLASSIFIED_DEFECT), rec("2", UNCLASSIFIED_DEFECT), rec("3", UNCLASSIFIED_DEFECT), rec("4", "납 브릿지 (Solder Bridge)", "스텐실 세척")];
  const { prompt, learnedCount } = buildEnhancedVlmPrompt("기본", list);
  assert.equal(learnedCount, 1);
  assert.ok(!prompt.includes(UNCLASSIFIED_DEFECT));
  assert.ok(prompt.includes("납 브릿지 (Solder Bridge)(1건)"));
});

test("분류된 불량이 하나도 없으면 학습 규칙 없이 기본 프롬프트만 남긴다", () => {
  const before = buildEnhancedVlmPrompt("기본", [rec("4", "납 브릿지 (Solder Bridge)", "메모")]).prompt;
  const { prompt, learnedCount } = buildEnhancedVlmPrompt(before, [rec("1", UNCLASSIFIED_DEFECT)]);
  assert.equal(learnedCount, 0);
  assert.equal(prompt, "기본");
});
