import { test } from "node:test";
import assert from "node:assert/strict";
import { mergeSettings } from "../src/utils/settingsStore.ts";

test("mergeSettings: 기존 설정은 두고 바꾼 값만 덮어쓴다", () => {
  const raw = JSON.stringify({ passThreshold: 95, vlmPrompt: "이전", stats: { total: 20 } });
  const merged = JSON.parse(mergeSettings(raw, { vlmPrompt: "학습 후" }));
  assert.equal(merged.vlmPrompt, "학습 후");
  assert.equal(merged.passThreshold, 95);
  assert.deepEqual(merged.stats, { total: 20 });
});

test("mergeSettings: 저장값이 없거나 깨져 있어도 새 값을 쓴다", () => {
  assert.deepEqual(JSON.parse(mergeSettings(null, { vlmPrompt: "a" })), { vlmPrompt: "a" });
  assert.deepEqual(JSON.parse(mergeSettings("{깨짐", { vlmPrompt: "b" })), { vlmPrompt: "b" });
  assert.deepEqual(JSON.parse(mergeSettings("[1,2]", { vlmPrompt: "c" })), { vlmPrompt: "c" });
});
