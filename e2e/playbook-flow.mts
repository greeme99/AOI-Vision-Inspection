// 브라우저 E2E: 플레이북의 "데모 열기"를 사례마다 눌러, 화면이 낸 판정·유사도·결함 영역 수가 본문 수치(figures)와 같은지 확인한다.
// 사용: PLAYWRIGHT_DIR=<playwright 설치 폴더> node --experimental-strip-types e2e/playbook-flow.mts http://localhost:4173/
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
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
  await page.getByRole("button", { name: "플레이북", exact: true }).click();
  await page.locator(`[data-scenario="${id}"]`).getByRole("button", { name: /데모 열기/ }).click();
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

writeFileSync(`${OUT}/results.json`, JSON.stringify(rows, null, 2));
await browser.close();
log(`확인 ${rows.length}건, 불일치 ${failed}건`);
if (failed > 0) process.exitCode = 1;
