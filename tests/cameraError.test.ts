import { test } from "node:test";
import assert from "node:assert/strict";
import { cameraErrorMessage, vlmHttpReason } from "../src/utils/cameraError.ts";

test("카메라 오류 이름별 안내", () => {
  assert.match(cameraErrorMessage({ name: "NotFoundError" }), /찾지 못했습니다/);
  assert.match(cameraErrorMessage({ name: "NotAllowedError" }), /권한이 거부/);
  assert.match(cameraErrorMessage({ name: "NotReadableError" }), /다른 프로그램/);
  assert.match(cameraErrorMessage(new Error("x")), /열지 못했습니다/);
  assert.match(cameraErrorMessage(null), /열지 못했습니다/);
});

test("VLM 서버 없음 사유", () => {
  assert.equal(vlmHttpReason(405), "VLM 서버 없음");
  assert.equal(vlmHttpReason(404), "VLM 서버 없음");
  assert.equal(vlmHttpReason(500), "HTTP 500");
});
