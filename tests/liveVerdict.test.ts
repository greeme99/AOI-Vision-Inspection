import { test } from "node:test";
import assert from "node:assert/strict";
import { liveVerdict } from "../src/utils/liveVerdict.ts";

test("liveVerdict: 검사 전에는 STATIC", () => {
  assert.equal(liveVerdict(false, true, 25).label, "STATIC");
});

test("liveVerdict: 입력을 바꾼 직후에는 이전 판정 대신 판정 대기", () => {
  assert.deepEqual(liveVerdict(true, null, 0), { label: "판정 대기", tone: "pending" });
});

test("liveVerdict: OK 프레임이 쌓이는 동안에는 NG가 아니라 판정 중", () => {
  assert.deepEqual(liveVerdict(true, true, 7), { label: "판정 중 7/20", tone: "pending" });
});

test("liveVerdict: 20프레임이면 PASS, 지금 프레임이 NG면 FAIL", () => {
  assert.equal(liveVerdict(true, true, 20).label, "PASS (OK)");
  assert.deepEqual(liveVerdict(true, false, 0), { label: "FAIL (NG)", tone: "ng" });
});
