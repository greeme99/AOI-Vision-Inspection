// 헤더 상태 문구: 입력 소스·프리셋·엔진 상태·미분류 건수
import { test } from "node:test";
import assert from "node:assert/strict";
import { inputSourceLabel, presetLabel, engineStatus, unclassifiedCount, modeLabel } from "../src/utils/headerStatus.ts";
import { UNCLASSIFIED_DEFECT } from "../src/utils/defectTypes.ts";

test("입력 소스: 스마트폰 > 데모 > 카메라 > 없음 순으로 표시", () => {
  assert.equal(inputSourceLabel({ demoSampleId: "golden", isUsingPhoneStream: true, isCameraActive: true }), "스마트폰 입력");
  assert.equal(inputSourceLabel({ demoSampleId: "golden", isUsingPhoneStream: false, isCameraActive: true }), "데모 입력");
  assert.equal(inputSourceLabel({ demoSampleId: "", isUsingPhoneStream: false, isCameraActive: true }), "카메라 입력");
  assert.equal(inputSourceLabel({ demoSampleId: "", isUsingPhoneStream: false, isCameraActive: false }), "입력 없음");
});

test("프리셋 이름", () => {
  assert.equal(presetLabel("precision"), "정밀 검사");
  assert.equal(presetLabel("custom"), "사용자 설정");
});

test("엔진 상태: OpenCV 준비 전에는 적재 중, 준비 뒤에는 FPS·처리 시간", () => {
  assert.deepEqual(engineStatus({ cvReady: false, dlReady: false, fps: 0, latencyMs: 0 }).tone, "wait");
  const ok = engineStatus({ cvReady: true, dlReady: false, fps: 20, latencyMs: 12 });
  assert.equal(ok.text, "엔진 준비 · 20 FPS · 12ms");
  assert.match(ok.detail, /TF Engine 대기/);
});

test("미분류 건수", () => {
  assert.equal(unclassifiedCount([{ defectType: UNCLASSIFIED_DEFECT }, { defectType: "납 브릿지 (Solder Bridge)" }], UNCLASSIFIED_DEFECT), 1);
  assert.equal(unclassifiedCount([], UNCLASSIFIED_DEFECT), 0);
});

test("운영/설정 모드 표시", () => {
  assert.equal(modeLabel(true), "운영 중 · 설정 잠김");
  assert.equal(modeLabel(false), "설정 모드");
});
