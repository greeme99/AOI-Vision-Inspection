// 데모 샘플 보드: 시나리오 데이터셋과 같은 바코드·결함 유형을 쓰고, 결함은 검사 영역(ROI) 안에 있다
import { test } from "node:test";
import assert from "node:assert/strict";
import { DEMO_SAMPLES } from "../src/demo/demoSamples.ts";
import { SAMPLE_GOLDEN_MASTER_SVG, SCENARIO_DEFECT_KNOWLEDGE_SEED } from "../src/data/testDataset.ts";

const ROI = { x: 64, y: 48, w: 512, h: 384 }; // 640×480 화면의 기본 검사 영역(가장자리 10% 제외)

test("샘플 ID·바코드가 유일하고 골든 마스터가 첫 번째다", () => {
  assert.equal(DEMO_SAMPLES.length, 8);
  assert.equal(new Set(DEMO_SAMPLES.map((s) => s.id)).size, DEMO_SAMPLES.length);
  assert.equal(new Set(DEMO_SAMPLES.map((s) => s.barcode)).size, DEMO_SAMPLES.length);
  assert.equal(DEMO_SAMPLES[0].id, "golden");
  assert.equal(DEMO_SAMPLES[0].svg, SAMPLE_GOLDEN_MASTER_SVG);
});

test("결함 샘플은 시나리오 데이터셋의 결함 유형·바코드·심각도와 같다", () => {
  for (const s of DEMO_SAMPLES.filter((x) => x.expected === "NG")) {
    const seed = SCENARIO_DEFECT_KNOWLEDGE_SEED.find((d) => d.barcode === s.barcode);
    assert.ok(seed, s.id);
    assert.equal(seed!.defectType, s.defectType, s.id);
    assert.equal(seed!.severity, s.severity, s.id);
    assert.equal(seed!.serial, s.serial, s.id);
  }
});

test("결함 그림은 골든 마스터에 덧그린 것이고, 검사 영역 안에 있다", () => {
  for (const s of DEMO_SAMPLES.filter((x) => x.id !== "golden")) {
    assert.ok(s.svg.startsWith(SAMPLE_GOLDEN_MASTER_SVG.replace("</svg>", "")), s.id);
    assert.ok(!/DEFECT|stroke-dasharray/.test(s.svg.slice(SAMPLE_GOLDEN_MASTER_SVG.length - 6)), `${s.id} 주석 표시 없음`);
    if (s.region) {
      assert.ok(s.region.x >= ROI.x && s.region.y >= ROI.y, s.id);
      assert.ok(s.region.x + s.region.w <= ROI.x + ROI.w && s.region.y + s.region.h <= ROI.y + ROI.h, s.id);
    }
  }
});

test("보드 그림에 잘못된 색(#silver)이 없다", () => {
  assert.ok(!SAMPLE_GOLDEN_MASTER_SVG.includes("%23silver"));
});
