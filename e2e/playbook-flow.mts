// 브라우저 E2E: 플레이북의 "데모 열기"를 사례마다 눌러, 화면이 낸 판정·유사도·결함 영역 수가 본문 수치(figures)와 같은지 확인한다.
// 사용: PLAYWRIGHT_DIR=<playwright 설치 폴더> node --experimental-strip-types e2e/playbook-flow.mts http://localhost:4173/
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { allScenarios } from "../src/guides/playbooks.ts";

const require = createRequire(`${process.env.PLAYWRIGHT_DIR || process.cwd()}/`);
const { chromium } = require("playwright");
const BASE = process.argv[2] || "http://localhost:4173/";
const OUT = "e2e-results/playbook";
mkdirSync(OUT, { recursive: true });
const log = (...a: unknown[]) => console.log("[playbook]", ...a);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
page.on("dialog", (d: any) => d.accept().catch(() => {}));
page.on("pageerror", (e: Error) => log("pageerror:", e.message));
await page.goto(BASE);
await page.waitForFunction(() => !document.body.innerText.includes("최초 구동 시 인터넷 회선"), null, { timeout: 180_000 });

const history = () =>
  page.evaluate(() => (JSON.parse(localStorage.getItem("VLM_AOI_SETTINGS_V2") || "{}").historyList || []) as any[]);
const openDemo = async (id: string) => {
  await page.getByRole("button", { name: "가이드", exact: true }).click();
  // 사례가 든 플레이북 탭을 먼저 고른다(PB2-01 → Playbook-02)
  const code = `Playbook-${id.slice(2, id.indexOf("-")).padStart(2, "0")}`;
  await page.getByRole("tab", { name: new RegExp(`^${code} `) }).click();
  await page.locator(`[data-scenario="${id}"]`).getByRole("button", { name: /데모 열기/ }).click();
};

// 사이드바 항목으로 서랍을 연다(이미 열려 있으면 그대로)
const openDrawer = async (name: string) => {
  const btn = page.getByRole("button", { name, exact: true });
  if ((await btn.getAttribute("aria-expanded")) !== "true") await btn.click();
};
const settings = () => page.evaluate(() => JSON.parse(localStorage.getItem("VLM_AOI_SETTINGS_V2") || "{}"));
const defectDb = () => page.evaluate(() => JSON.parse(localStorage.getItem("aoi_defect_db") || "[]") as any[]);
const waitReady = () =>
  page.waitForFunction(() => !document.body.innerText.includes("최초 구동 시 인터넷 회선"), null, { timeout: 180_000 });
const barcodeStatus = async (code: string) => {
  await page.locator("#inspection-barcode-input").fill(code);
  await page.waitForTimeout(300);
  return (await page.getByText(/^(READY|MATCHED|NOT_FOUND)$/).first().innerText()).trim();
};

const rows: any[] = [];
let failed = 0;
const check = (id: string, key: string, actual: string, expected: string | undefined) => {
  if (expected === undefined) return;
  const ok = actual === expected;
  rows.push({ id, key, actual, expected, ok });
  if (!ok) failed++;
  log(`${ok ? "통과" : "불일치"} ${id} ${key}: ${actual} (본문 ${expected})`);
};

/** PB2-05: 양품 오탐 정정 → 통계·이력 이동, 새로고침 뒤 유지, 엑셀 보고서 반영 */
async function checkOverride(id: string, h: any, f: Record<string, string>) {
  const before = (await settings()).stats;
  await page.getByRole("button", { name: /양품 오탐 정정/ }).click();
  await page.waitForTimeout(1000);
  const after = await settings();
  const row = after.historyList.find((x: any) => x.id === h.id);
  const shown = (await page.locator("#pb-verdict .text-xl").first().innerText()).trim();
  check(id, "정정 뒤 계기판", shown, "PASS (OK)");
  check(id, "통계 이동", `OK ${after.stats.ok - before.ok >= 0 ? "+" : ""}${after.stats.ok - before.ok} · NG ${after.stats.ng - before.ng}`, f.statsMove);
  check(id, "정정 사유", String(row?.result === "OK" && String(row?.reason).startsWith(f.reasonPrefix)), "true");
  await page.reload();
  await waitReady();
  const reloaded = await settings();
  const kept = reloaded.historyList.find((x: any) => x.id === h.id);
  check(id, "새로고침 뒤 정정 유지", String(kept?.result === "OK" && reloaded.stats.ok === after.stats.ok), "true");
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "엑셀출력" }).click()]);
  const b64 = readFileSync(await download.path()).toString("base64");
  const sheet: any[] = await page.evaluate((data: string) => {
    const X = (window as any).XLSX;
    const wb = X.read(data, { type: "base64" });
    return X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
  }, b64);
  const xrow = sheet.find((r) => r["부품 일련번호"] === h.serial);
  check(id, "엑셀 정정 반영", String(xrow?.["판정 결과"] === "OK" && String(xrow?.["세부 진단 내역"]).startsWith(f.reasonPrefix)), "true");
}

/** PB2-06: 확인 창을 15초 그대로 두면 미분류로 저장되고, 바로 다음 불량에서도 확인 창이 15초부터 다시 뜬다 */
async function checkAutoSaveThenNext(id: string, h: any, f: Record<string, string>) {
  const dbBefore = (await defectDb()).length;
  await page.getByText(/초 후 자동 백업/).waitFor({ state: "detached", timeout: 25_000 });
  const db = await defectDb();
  check(id, "자동 저장 건수", String(db.length - dbBefore), "1");
  check(id, "자동 저장 유형", db.find((d: any) => d.id === h.id)?.defectType ?? "?", f.autoType);
  const n = (await history()).length;
  await page.getByRole("button", { name: /DEF-01 납 브릿지/ }).click();
  await page.waitForFunction((k: number) => (JSON.parse(localStorage.getItem("VLM_AOI_SETTINGS_V2") || "{}").historyList || []).length > k, n, { timeout: 40_000 });
  const label = page.getByText(/\d+초 후 자동 백업/);
  const shown = await label.waitFor({ timeout: 3000 }).then(() => true, () => false);
  const sec = shown ? Number((await label.innerText()).match(/(\d+)초/)?.[1]) : 0;
  check(id, "다음 불량 확인 창", shown && sec >= 13 ? f.nextCountdown : String(sec), f.nextCountdown);
  check(id, "다음 불량 바로 저장 안 됨", String((await defectDb()).length - dbBefore), "1");
  if (shown) await page.getByRole("button", { name: /불량 DB 백업/ }).click();
}

for (const s of allScenarios()) {
  if (s.demo.kind === "inspect") {
    const before = (await history()).length;
    // "현재 판정" 표시가 바뀔 때마다 기록한다. 새 입력으로 바뀐 뒤(마지막 "판정 대기" 뒤)에는
    // 양품이 쌓이는 동안 FAIL로 보이면 안 된다. 그 앞은 직전 사례의 보드라 보지 않는다.
    await page.evaluate(() => {
      const w = window as any;
      w.__verdictObserver?.disconnect();
      w.__verdicts = [];
      const read = () => {
        const text = document.querySelector("#pb-verdict .text-xl")?.textContent ?? "";
        if (text && w.__verdicts[w.__verdicts.length - 1] !== text) w.__verdicts.push(text);
      };
      read();
      w.__verdictObserver = new MutationObserver(read);
      w.__verdictObserver.observe(document.getElementById("pb-verdict")!, { childList: true, characterData: true, subtree: true });
    });
    if (s.figures.unknown) {
      // PB2-01: 등록 안 된 코드 → NOT_FOUND, 기준 이름이 든 코드 → MATCHED
      check(s.id, "모르는 바코드", await barcodeStatus("AOI-PCB-M77"), s.figures.unknown);
      check(s.id, "기준 바코드", await barcodeStatus("DEMO-GOLDEN-REV2.4"), s.figures.matched);
    }
    await openDemo(s.id);
    await page.waitForFunction((n: number) => (JSON.parse(localStorage.getItem("VLM_AOI_SETTINGS_V2") || "{}").historyList || []).length > n, before, { timeout: 40_000 });
    const h = (await history())[0];
    const seen: string[] = await page.evaluate(() => { const w = window as any; w.__verdictObserver?.disconnect(); return w.__verdicts; });
    const afterSwitch = seen.slice(seen.lastIndexOf("판정 대기") + 1);
    if (h.result === "OK") {
      check(s.id, "입력 전환 표시", String(seen.includes("판정 대기")), "true");
      check(s.id, "판정 전 FAIL 표시 없음", String(!afterSwitch.includes("FAIL (NG)")), "true");
    }
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/${s.id}.png` });
    check(s.id, "판정", h.result, s.figures.verdict ?? s.figures.precisionVerdict);
    check(s.id, "결함 영역", String((h.defects || []).length), s.figures.blobs ?? s.figures.precisionBlobs);
    check(s.id, "유사도", `${h.similarityCV}%`, s.figures.similarity);
    if (h.result === "OK") await page.getByRole("button", { name: "다음 제품 검사 개시" }).click();
    else if (s.figures.statsMove) await checkOverride(s.id, h, s.figures);
    else if (s.figures.nextCountdown) await checkAutoSaveThenNext(s.id, h, s.figures);
    else await page.getByRole("button", { name: /불량 DB 백업/ }).click();
    await page.waitForTimeout(1500);
  } else {
    await openDemo(s.id);
    await page.waitForTimeout(800);
    if (s.demo.open === "pareto") {
      const header = await page.locator("h2", { hasText: "파레토" }).innerText();
      check(s.id, "파레토 총건수", header.match(/총 (\d+)건/)?.[1] ?? "?", s.figures.total);
      await page.screenshot({ path: `${OUT}/${s.id}.png` });
      // 파레토 창을 닫는 대신 새로고침(불량 DB·이력은 저장돼 있다)
      await page.reload();
      await page.waitForFunction(() => !document.body.innerText.includes("최초 구동 시 인터넷 회선"), null, { timeout: 180_000 });
    } else {
      const status = page.getByText(/^\d+ \/ \d+ \(\d+%\)$/);
      check(s.id, "학습 전", (await status.innerText()).trim(), s.figures.learnedBefore);
      await page.getByRole("button", { name: /AI 불량 지식 학습/ }).click();
      await page.waitForTimeout(2000);
      check(s.id, "학습 후", (await status.innerText()).trim(), s.figures.learnedAfter);
      await page.screenshot({ path: `${OUT}/${s.id}.png` });
      // 학습으로 바뀐 VLM 프롬프트가 새로고침 뒤에도 남는지(예전에는 이전 프롬프트로 돌아갔다)
      const learnedPrompt = await page.locator("textarea").first().inputValue();
      await page.reload();
      await page.waitForFunction(() => !document.body.innerText.includes("최초 구동 시 인터넷 회선"), null, { timeout: 180_000 });
      const afterReload = await page.locator("textarea").first().inputValue();
      check(s.id, "새로고침 뒤 프롬프트 유지", String(afterReload === learnedPrompt), "true");
    }
  }
}

// U5·U8: 새로고침 뒤 프리셋 이름과 기준 양품이 복원돼, 마스터를 다시 누르지 않아도 판정된다
{
  // 플레이북 데모가 검사를 켜 둔 상태(운영 모드라 프리셋 잠김)이므로 새로 연 화면에서 바꾼다
  await page.reload();
  await waitReady();
  await openDrawer("감도·ROI 레시피");
  await page.getByRole("button", { name: "정밀 검사" }).click();
  await page.reload();
  await waitReady();
  await openDrawer("감도·ROI 레시피");
  check("재시작", "프리셋 이름 복원", String(await page.getByText("정밀 검사 모드").first().isVisible()), "true");
  // 이름만 복원되고 값은 이전 프리셋 값으로 남던 문제(운영 화면에서 발견) 재발 방지
  check("재시작", "프리셋 값 복원(매치 패스 컷오프)", await page.getByRole("spinbutton").first().inputValue(), "97");
  check("재시작", "프리셋 값 복원(AbsDiff Threshold)", String(JSON.parse((await page.evaluate(() => localStorage.getItem("VLM_AOI_SETTINGS_V2"))) || "{}").binaryThreshold), "35");
  const n = (await history()).length;
  await openDrawer("입력 소스");
  await page.getByRole("button", { name: "골든 마스터 (기준 양품)" }).click();
  await page.getByRole("button", { name: /검사 개시/ }).click();
  // 3단계: 검사 중(운영 모드)에는 감도·ROI 잠금, 헤더에 모드 표시
  check("운영모드", "헤더 모드 표시", (await page.getByTestId("run-mode").innerText()).trim(), "운영 중 · 설정 잠김");
  // 골든은 곧 OK 판정으로 검사가 멈추므로, 서랍을 열지 않고(CSS 선택자는 숨긴 요소도 찾는다) 바로 확인한다
  check("운영모드", "ROI 그리기 잠김", String(await page.locator("button", { hasText: "사각형 그리기" }).isDisabled()), "true");
  check("운영모드", "프리셋 잠김", String(await page.locator("button", { hasText: "고속 검사" }).isDisabled()), "true");
  const judged = await page
    .waitForFunction((k: number) => (JSON.parse(localStorage.getItem("VLM_AOI_SETTINGS_V2") || "{}").historyList || []).length > k, n, { timeout: 20_000 })
    .then(() => true, () => false);
  check("재시작", "기준 양품 자동 선택 후 판정", judged ? (await history())[0].result : "판정 안 됨", "OK");
}

// 헤더 개편: 개발 배지 없음, 1366px에서 헤더가 넘치지 않고 엔진 상태가 보임, 설정 메뉴, 1024px 미만 세로 배치
{
  // 앞 단계의 "OK 진단 완료" 창이 화면을 덮고 있으므로 새로 연 화면에서 본다
  await page.reload();
  await waitReady();
  check("헤더", "개발 배지 제거", String(await page.getByText("1단계 개선 완료").count()), "0");
  for (const width of [1366, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(300);
    const fits = await page.evaluate(() => {
      const h = document.querySelector("header")!;
      return h.scrollWidth <= h.clientWidth + 1;
    });
    check("헤더", `${width}px 가로 넘침 없음`, String(fits), "true");
    const box = await page.getByTestId("engine-status").boundingBox();
    check("헤더", `${width}px 엔진 상태 보임`, String(!!box && box.x + box.width <= width), "true");
  }
  // UI 재배치 1단계: 사이드바 주 메뉴 · 캔버스 위 툴바 · 서랍
  const nav = page.getByRole("navigation", { name: "주 메뉴" });
  for (const name of ["검사 캔버스", "입력 소스", "기준 마스터", "감도·ROI 레시피", "파레토 분석", "Gemini VLM 설정", "Playbook 가이드", "엑셀 출력", "독립형 HTML 추출 (로컬 PC용)"]) {
    check("골격", `사이드바 ${name}`, String(await nav.getByRole("button", { name, exact: true }).isVisible()), "true");
  }
  check("골격", "툴바 검사 개시 버튼", String(await page.getByTestId("inspection-toolbar").getByRole("button", { name: /검사 개시/ }).isVisible()), "true");
  check("골격", "처음 열린 서랍", String(await page.getByRole("region", { name: "입력 소스" }).isVisible()), "true");
  await page.getByRole("button", { name: "기준 마스터", exact: true }).click();
  check("골격", "서랍 전환(하나만 열림)", `${await page.getByRole("region", { name: "기준 마스터" }).isVisible()}/${await page.getByRole("region", { name: "입력 소스" }).isVisible()}`, "true/false");
  await page.getByRole("button", { name: "기준 마스터 닫기" }).click();
  check("골격", "서랍 닫기", String(await page.getByRole("region", { name: "기준 마스터" }).isVisible()), "false");
  // UI 재배치 3단계: 서랍을 모두 닫아도 캔버스 아래 도크에서 샘플·ROI·보기를 바로 쓴다
  await page.getByRole("button", { name: "검사 캔버스", exact: true }).click();
  const dock = page.getByTestId("canvas-dock");
  check("도크", "서랍 닫힘", String(await page.getByRole("region", { name: "입력 소스" }).isVisible()), "false");
  check("도크", "샘플 칩 8종", String(await dock.locator("[data-sample]").count()), "8");
  check("도크", "샘플 칩 보임", String(await dock.getByRole("button", { name: "골든 마스터 (기준 양품)" }).isVisible()), "true");
  check("도크", "ROI 도구", String(await dock.getByRole("button", { name: "사각형 그리기" }).isVisible()), "true");
  check("도크", "보기(격자·반전·회전·줌)", String(
    (await dock.getByLabel("격자선 오버레이").isVisible()) && (await dock.getByLabel("얼굴 좌우반전").isVisible()) &&
    (await dock.getByRole("combobox").isVisible()) && (await dock.getByRole("slider", { name: "카메라 줌 비율" }).isVisible()),
  ), "true");
  // 영상 캔버스가 가로로 눌려 보이지 않는지(가로세로 비율 유지). Tailwind v4의 scale-x-1은 1%라 띠처럼 보였다
  const ratioOk = await page.evaluate(() => {
    const c = document.querySelector("canvas.cursor-crosshair") as HTMLCanvasElement | null;
    if (!c) return false;
    const r = c.getBoundingClientRect();
    return r.width > 100 && Math.abs(r.width / r.height - c.width / c.height) < 0.05;
  });
  check("도크", "영상 캔버스 비율 유지", String(ratioOk), "true");
  check("도크", "이진화 마스크 미니뷰", String(await page.getByText("이진화 마스크", { exact: true }).isVisible()), "true");

  // UI 재배치 2단계: 판정 스테이션 탭(판정 / 추이 / AI 검사)
  const station = page.getByRole("complementary", { name: "판정 스테이션" });
  check("판정 스테이션", "기본 탭", String(await station.getByRole("tab", { name: "판정" }).getAttribute("aria-selected")), "true");
  check("판정 스테이션", "판정 탭 로그", String(await page.locator("#pb-log").isVisible()), "true");
  await station.getByRole("tab", { name: "추이" }).click();
  check("판정 스테이션", "추이 탭 누적 통계", String(await station.getByText("누적 공정 모니터링").isVisible()), "true");
  check("판정 스테이션", "추이 탭에서 로그 숨김", String(await page.locator("#pb-log").isVisible()), "false");
  await page.getByRole("button", { name: "Gemini VLM 설정", exact: true }).click();
  await page.waitForTimeout(200);
  check("판정 스테이션", "사이드바 VLM 설정 → AI 검사 탭", String(await station.getByRole("tab", { name: "AI 검사" }).getAttribute("aria-selected")), "true");
  check("판정 스테이션", "AI 검사 탭 프롬프트", String(await station.locator("textarea").isVisible()), "true");
  await station.getByRole("tab", { name: "판정" }).click();
  await page.getByRole("button", { name: "환경 설정", exact: true }).click();
  check("헤더", "설정 메뉴 테마", String(await page.getByRole("menuitemradio", { name: /밝음/ }).isVisible()), "true");
  await page.keyboard.press("Escape");
  await page.mouse.click(700, 5);
  await openDrawer("입력 소스");
  await page.setViewportSize({ width: 800, height: 900 });
  await page.waitForTimeout(300);
  const noPageOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  check("헤더", "800px 페이지 가로 넘침 없음", String(noPageOverflow), "true");
  const demoBox = await page.getByRole("region", { name: "데모 샘플 보드" }).boundingBox();
  check("헤더", "800px 패널 세로 배치(왼쪽 패널 전체 폭)", String(!!demoBox && demoBox.width > 600), "true");
}

writeFileSync(`${OUT}/results.json`, JSON.stringify(rows, null, 2));
await browser.close();
log(`확인 ${rows.length}건, 불일치 ${failed}건`);
if (failed > 0) process.exitCode = 1;
