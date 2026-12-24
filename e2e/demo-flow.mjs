// 브라우저 E2E: 카메라 없이 데모 샘플 보드로 "마스터 등록 → 검사 → 판정 → 불량 DB → 파레토"를 끝까지 돌린다.
// CI에서 vite preview(서버 API 없음 = GitHub Pages와 같은 조건)로 띄운 빌드를 Playwright Chromium으로 연다.
// 사용: PLAYWRIGHT_DIR=<playwright 설치 폴더> node e2e/demo-flow.mjs http://localhost:4173/
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";

const require = createRequire(`${process.env.PLAYWRIGHT_DIR || process.cwd()}/`);
const { chromium } = require("playwright");
const BASE = process.argv[2] || "http://localhost:4173/";
const OUT = "e2e-results";
mkdirSync(OUT, { recursive: true });

const results = [];
const log = (...a) => console.log("[e2e]", ...a);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
page.on("dialog", (d) => {
  log("dialog:", d.message().slice(0, 80));
  d.accept().catch(() => {});
});
page.on("pageerror", (e) => log("pageerror:", e.message));

await page.goto(BASE);
await page.waitForFunction(() => !document.body.innerText.includes("최초 구동 시 인터넷 회선"), null, { timeout: 180_000 });
log("엔진 적재 완료");

const latest = () =>
  page.evaluate(() => {
    const cfg = JSON.parse(localStorage.getItem("VLM_AOI_SETTINGS_V2") || "{}");
    return { history: cfg.historyList || [], stats: cfg.stats };
  });

// 사이드바 항목으로 서랍을 연다(이미 열려 있으면 그대로)
const openDrawer = async (name) => {
  const btn = page.getByRole("button", { name, exact: true });
  if ((await btn.getAttribute("aria-expanded")) !== "true") await btn.click();
};

// 1) 골든 마스터 → 마스터 등록
await openDrawer("입력 소스");
await page.click('[data-sample="golden"]');
await page.waitForTimeout(800);
await openDrawer("기준 마스터");
await page.getByRole("button", { name: /현재 화면을 마스터로 등록/ }).click();
await page.getByRole("button", { name: "확정 등록" }).click();
await page.waitForTimeout(500);
await page.screenshot({ path: `${OUT}/01-master.png` });

// 2) 검사 개시 (화면에 떠 있는 골든 마스터부터 판정된다)
const historyBeforeStart = (await latest()).history.length;
await page.getByRole("button", { name: /검사 개시/ }).click();

const DEFECT_TYPE = {
  "def-bridge": "납 브릿지 (Solder Bridge)",
  "def-missing": "부품 미삽 (Missing Component)",
  "def-tilt": "부품 오삽/틀어짐 (Misaligned Part)",
  "def-scratch": "표면 스크래치 (Surface Scratch)",
  "def-crack": "하우징 크랙 (Crack)",
  "def-contamination": "이물질 오염 (Contamination)",
};

async function judge(sampleId, preset, select = true, knownBefore) {
  const before = knownBefore ?? (await latest()).history.length;
  if (select) {
    await openDrawer("입력 소스");
    await page.click(`[data-sample="${sampleId}"]`);
  }
  const okBtn = page.getByRole("button", { name: "다음 제품 검사 개시" });
  const ngBtn = page.getByRole("button", { name: /불량 DB 백업/ });
  await page.waitForFunction(
    (n) => (JSON.parse(localStorage.getItem("VLM_AOI_SETTINGS_V2") || "{}").historyList || []).length > n,
    before,
    { timeout: 40_000 }
  );
  const h = (await latest()).history[0];
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/${String(results.length + 2).padStart(2, "0")}-${preset}-${sampleId}.png` });
  const r = { sampleId, preset, result: h.result, similarityCV: h.similarityCV, defectBoxes: (h.defects || []).length, reason: h.reason };
  results.push(r);
  log(JSON.stringify(r));
  if (h.result === "OK") {
    await okBtn.click();
  } else {
    await ngBtn.waitFor({ timeout: 10_000 });
    if (DEFECT_TYPE[sampleId]) await page.getByRole("button", { name: DEFECT_TYPE[sampleId], exact: true }).click();
    await ngBtn.click();
  }
  await page.waitForTimeout(1500); // 판정 홀딩 해제(1초) 대기
}

// 일반(표준) 모드: 이진화 50 · 컷오프 95
await judge("golden", "standard", false, historyBeforeStart);
for (const id of ["ok-light", "def-bridge", "def-missing", "def-tilt", "def-scratch", "def-crack", "def-contamination"]) {
  await judge(id, "standard");
}
// 운영 모드(검사 중)에는 감도 프리셋이 잠긴다 → 검사를 멈추고 바꾼 뒤 다시 시작한다
const stopBtn = page.getByRole("button", { name: "검사 임시 중지" });
if (!(await stopBtn.isVisible())) throw new Error("판정 뒤 검사가 계속 진행 중이 아닙니다");
await openDrawer("감도·ROI 레시피"); // 접근성 트리에서 찾으려면 서랍이 열려 있어야 한다
if (!(await page.getByRole("button", { name: "정밀 검사" }).isDisabled())) throw new Error("검사 중인데 프리셋 버튼이 잠기지 않았습니다");
async function changePreset(name) {
  if (await stopBtn.isVisible()) await stopBtn.click();
  await openDrawer("감도·ROI 레시피");
  await page.getByRole("button", { name, exact: true }).click();
  await page.getByRole("button", { name: /검사 개시/ }).click();
}
// 정밀 모드: 이진화 35 · 컷오프 97
await changePreset("정밀 검사");
for (const id of ["ok-light", "def-crack", "def-contamination"]) await judge(id, "precision");
// 고속 모드: 이진화 65 · 컷오프 90
await changePreset("고속 검사");
for (const id of ["ok-light", "def-bridge"]) await judge(id, "speed");

const { stats } = await latest();
const db = await page.evaluate(() => JSON.parse(localStorage.getItem("aoi_defect_db") || "[]").map((d) => d.defectType));

// 파레토 화면 확인
await page.getByRole("button", { name: /파레토 분석/ }).click();
await page.waitForTimeout(800);
const paretoHeader = await page.locator("h2", { hasText: "파레토" }).innerText();
await page.screenshot({ path: `${OUT}/90-pareto.png` });

const summary = { results, stats, defectDb: db, paretoHeader };
writeFileSync(`${OUT}/results.json`, JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));
await browser.close();

// 기대 판정: 양품은 OK, 브릿지·미삽·틀어짐·스크래치는 표준 모드에서 NG, 크랙은 정밀 모드에서 NG
const expect = (id, preset, result) => {
  const r = results.find((x) => x.sampleId === id && x.preset === preset);
  if (!r || r.result !== result) {
    console.error(`기대와 다름: ${id}@${preset} → ${r?.result} (기대 ${result})`);
    process.exitCode = 1;
  }
};
expect("golden", "standard", "OK");
expect("ok-light", "standard", "OK");
for (const id of ["def-bridge", "def-missing", "def-tilt", "def-scratch"]) expect(id, "standard", "NG");
expect("ok-light", "precision", "OK");
expect("def-crack", "precision", "NG");
