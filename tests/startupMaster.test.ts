// U5·U8: 새로고침 뒤 기준 양품·프리셋 복원 규칙
import { test } from "node:test";
import assert from "node:assert/strict";
import { pickStartupMaster, restorePreset } from "../src/utils/startupMaster.ts";

test("저장된 기준이 목록에 있으면 그 기준, 없으면 하나뿐일 때만 자동 선택", () => {
  assert.equal(pickStartupMaster("B", ["A", "B"]), "B");
  assert.equal(pickStartupMaster("지워진 기준", ["A"]), "A");
  assert.equal(pickStartupMaster(undefined, ["A"]), "A");
  assert.equal(pickStartupMaster(undefined, ["A", "B"]), "");
  assert.equal(pickStartupMaster(undefined, []), "");
});

test("프리셋 이름은 아는 값만 복원", () => {
  assert.equal(restorePreset("precision"), "precision");
  assert.equal(restorePreset("custom"), "custom");
  assert.equal(restorePreset("turbo"), null);
  assert.equal(restorePreset(undefined), null);
});

test("프리셋 값: 화면 안내(민감 35·표준 50·둔감 65)와 같고, 정밀일수록 엄격", async () => {
  const { PRESET_VALUES } = await import("../src/utils/startupMaster.ts");
  assert.equal(PRESET_VALUES.precision.binaryThreshold, 35);
  assert.equal(PRESET_VALUES.standard.binaryThreshold, 50);
  assert.equal(PRESET_VALUES.speed.binaryThreshold, 65);
  assert.ok(PRESET_VALUES.precision.passThreshold > PRESET_VALUES.standard.passThreshold);
  assert.ok(PRESET_VALUES.standard.passThreshold > PRESET_VALUES.speed.passThreshold);
});
