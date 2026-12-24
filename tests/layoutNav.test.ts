// 화면 골격: 서랍 열고 닫기 · 플레이북 화면 경로가 여는 서랍
import { test } from "node:test";
import assert from "node:assert/strict";
import { toggleDrawer, drawerForTarget, tabForTarget, inputShortLabel, DRAWER_TITLE } from "../src/utils/layoutNav.ts";

test("서랍은 하나만 열리고, 같은 항목을 다시 누르면 닫힌다", () => {
  assert.equal(toggleDrawer(null, "input"), "input");
  assert.equal(toggleDrawer("input", "recipe"), "recipe");
  assert.equal(toggleDrawer("recipe", "recipe"), null);
});

test("플레이북 화면 경로는 해당 요소가 든 서랍을 먼저 연다", () => {
  assert.equal(drawerForTarget("demo-panel"), "input");
  assert.equal(drawerForTarget("master"), "master");
  assert.equal(drawerForTarget("preset"), "recipe");
  for (const t of ["verdict", "vlm", "log", "knowledge", "pareto"] as const) assert.equal(drawerForTarget(t), null);
});

test("서랍 이름과 사이드바 보조 글자", () => {
  assert.deepEqual(Object.values(DRAWER_TITLE), ["입력 소스", "기준 마스터", "감도·ROI 레시피"]);
  assert.equal(inputShortLabel({ demoSampleId: "golden", isUsingPhoneStream: false, isCameraActive: false }), "데모");
  assert.equal(inputShortLabel({ demoSampleId: "", isUsingPhoneStream: false, isCameraActive: false }), "없음");
});

test("플레이북 화면 경로는 판정 스테이션의 해당 탭을 연다", () => {
  assert.equal(tabForTarget("verdict"), "judge");
  assert.equal(tabForTarget("log"), "judge");
  assert.equal(tabForTarget("vlm"), "ai");
  for (const t of ["demo-panel", "master", "preset", "knowledge", "pareto"] as const) assert.equal(tabForTarget(t), null);
});
