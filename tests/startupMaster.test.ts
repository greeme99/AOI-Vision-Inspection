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
