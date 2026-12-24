// 양품 오탐 정정: 통계·이력 이동이 한 번만 일어나고, 저장할 값과 화면 값이 같은지
import { test } from "node:test";
import assert from "node:assert/strict";
import { applyFalsePositiveOverride, OVERRIDE_PREFIX } from "../src/utils/inspectionStats.ts";
import type { InspectionHistory } from "../src/types.ts";

const h = (id: string, result: "OK" | "NG", reason = "CV 단독 판정"): InspectionHistory =>
  ({ id, time: "t", barcode: "B", serial: id, result, similarityCV: 99, reason }) as InspectionHistory;

test("NG 한 건을 OK로 바꾸고 OK +1, NG -1", () => {
  const out = applyFalsePositiveOverride({ total: 3, ok: 1, ng: 2 }, [h("a", "NG"), h("b", "OK"), h("c", "NG")], "a");
  assert.deepEqual(out.stats, { total: 3, ok: 2, ng: 1 });
  assert.equal(out.history[0].result, "OK");
  assert.equal(out.history[0].reason, `${OVERRIDE_PREFIX} CV 단독 판정`);
  assert.equal(out.history[2].result, "NG");
});

test("이미 OK이거나 없는 이력은 그대로(두 번 눌러도 한 번만)", () => {
  const stats = { total: 2, ok: 1, ng: 1 };
  const once = applyFalsePositiveOverride(stats, [h("a", "NG"), h("b", "OK")], "a");
  const twice = applyFalsePositiveOverride(once.stats, once.history, "a");
  assert.deepEqual(twice.stats, { total: 2, ok: 2, ng: 0 });
  assert.equal(applyFalsePositiveOverride(stats, [h("b", "OK")], "zz").stats, stats);
});
