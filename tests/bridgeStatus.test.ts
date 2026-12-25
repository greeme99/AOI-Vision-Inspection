import { test } from "node:test";
import assert from "node:assert/strict";
import { nextBridgeState, shouldPollBridge, bridgeBadge, BRIDGE_RETRY_MS } from "../src/utils/bridgeStatus.ts";

test("404·405는 서버 없음, 200은 준비, 네트워크 오류는 상태 유지", () => {
  assert.equal(nextBridgeState("checking", 404), "missing");
  assert.equal(nextBridgeState("checking", 405), "missing");
  assert.equal(nextBridgeState("missing", 200), "ready");
  assert.equal(nextBridgeState("ready", null), "ready");
  assert.equal(nextBridgeState("ready", 500), "ready");
  // 정적 서버가 모르는 주소에 index.html을 200으로 줄 때도 서버 없음
  assert.equal(nextBridgeState("checking", 200, "text/html; charset=utf-8"), "missing");
  assert.equal(nextBridgeState("checking", 200, "application/json; charset=utf-8"), "ready");
});

test("서버 없음이면 30초에 한 번만 다시 묻는다", () => {
  assert.equal(shouldPollBridge("ready", 0, 100), true);
  assert.equal(shouldPollBridge("missing", 1000, 1000 + BRIDGE_RETRY_MS - 1), false);
  assert.equal(shouldPollBridge("missing", 1000, 1000 + BRIDGE_RETRY_MS), true);
});

test("배지 문구", () => {
  assert.equal(bridgeBadge("missing", false), "연동 서버 없음");
  assert.equal(bridgeBadge("ready", false), "미연결 (QR 필요)");
  assert.equal(bridgeBadge("missing", true, "Pixel"), "Pixel 연결됨");
});
