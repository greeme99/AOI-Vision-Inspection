// 브라우저 E2E: 카메라 입력과 스마트폰 무선 브릿지를 실제 서버(server.ts)로 끝까지 돌린다.
// - 서버 모드: 가짜 카메라(Chromium --use-fake-device-for-media-stream)로 PC 카메라 피드·검사 개시,
//   스마트폰 노드 화면(?mode=mobile_node) 연결 → 바코드 전송 → 스마트폰 피드 적용까지 확인한다.
// - 정적 모드(서버 없음, GitHub Pages와 같은 조건): 브릿지 요청이 반복되지 않고 "연동 서버 없음"이 보이는지 확인한다.
// 사용: PLAYWRIGHT_DIR=<playwright 설치 폴더> node --experimental-strip-types e2e/bridge-camera-flow.mts <서버 주소> <정적 주소>
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";

const require = createRequire(`${process.env.PLAYWRIGHT_DIR || process.cwd()}/`);
const { chromium } = require("playwright");
const SERVER = process.argv[2] || "http://localhost:3000/";
const STATIC = process.argv[3] || "http://localhost:4175/";
const OUT = "e2e-results/bridge";
mkdirSync(OUT, { recursive: true });
const log = (...a: unknown[]) => console.log("[bridge]", ...a);

const checks: { name: string; ok: boolean; detail: string }[] = [];
const check = (name: string, ok: boolean, detail = "") => {
  checks.push({ name, ok, detail });
  log(ok ? "OK  " : "FAIL", name, detail);
};
const errors: string[] = [];

const browser = await chromium.launch({
  args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
});
const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, permissions: ["camera"] });
const waitReady = (p: any) =>
  p.waitForFunction(() => !document.body.innerText.includes("최초 구동 시 인터넷 회선"), null, { timeout: 180_000 });
const openInputDrawer = async (p: any) => {
  const btn = p.getByRole("button", { name: "입력 소스", exact: true });
  if ((await btn.getAttribute("aria-expanded")) !== "true") await btn.click();
};
// 가장 큰 캔버스(검사 영상)의 밝기 평균·표준편차
const mainCanvasStat = (p: any) =>
  p.evaluate(() => {
    const cs = [...document.querySelectorAll("canvas")] as HTMLCanvasElement[];
    const c = cs.sort((a, b) => b.width * b.height - a.width * a.height)[0];
    if (!c || !c.width) return { w: 0, h: 0, mean: 0, sd: 0, sig: "" };
    const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
    let s = 0, s2 = 0, n = 0, sig = "";
    for (let i = 0; i < d.length; i += 4 * 97) { s += d[i + 1]; s2 += d[i + 1] * d[i + 1]; n++; }
    for (let i = 0; i < d.length; i += Math.floor(d.length / 16 / 4) * 4) sig += d[i + 1] + ",";
    const mean = s / n;
    return { w: c.width, h: c.height, mean: Math.round(mean), sd: Math.round(Math.sqrt(Math.max(0, s2 / n - mean * mean))), sig };
  });

// ───────────── 1) 서버 모드: 카메라 ─────────────
const pc = await ctx.newPage();
pc.on("pageerror", (e: Error) => errors.push(`pc: ${e.message}`));
pc.on("dialog", (d: any) => d.accept().catch(() => {}));
await pc.goto(`${SERVER}?session=e2e-bridge`);
await waitReady(pc);
await openInputDrawer(pc);

const camOptions = await pc.locator("select option").evaluateAll((os: HTMLOptionElement[]) => os.map((o) => o.textContent || ""));
const camBtn = pc.getByRole("button", { name: /카메라 피드 연결/ });
check("카메라 장치 목록에 가짜 카메라가 보임", (await camBtn.count()) === 1 && camOptions.some((o) => /fake|카메라/i.test(o)), camOptions.slice(0, 4).join(" | "));
await camBtn.click();
await pc.getByRole("button", { name: /카메라 연결 종료/ }).waitFor({ timeout: 15_000 }).catch(() => {});
check("카메라 피드 연결 → 버튼이 '카메라 연결 종료'로 바뀜", await pc.getByRole("button", { name: /카메라 연결 종료/ }).isVisible());
await pc.waitForTimeout(2000);
const s1 = await mainCanvasStat(pc);
await pc.waitForTimeout(1500);
const s2 = await mainCanvasStat(pc);
check("검사 캔버스에 카메라 영상이 그려짐", s1.w > 0 && s1.sd > 5, JSON.stringify({ w: s1.w, h: s1.h, mean: s1.mean, sd: s1.sd }));
check("카메라 영상이 계속 갱신됨(1.5초 뒤 화소가 달라짐)", s1.sig !== s2.sig);
const tb = () => pc.getByTestId("inspection-toolbar").innerText().then((t: string) => t.replace(/\s+/g, " "));
check("툴바가 입력을 '카메라 입력'으로 표시", /카메라 입력/.test(await tb()), await tb());
await pc.screenshot({ path: `${OUT}/01_camera.png` });

// 실제 흐름: 카메라 화면을 기준 양품으로 등록한 뒤 검사 개시(마스터 없이 개시하면 등록 안내 창이 뜬다)
await pc.getByRole("button", { name: "기준 마스터", exact: true }).click();
await pc.getByRole("button", { name: /현재 화면을 마스터로 등록/ }).click();
await pc.getByRole("button", { name: "확정 등록" }).click();
await pc.waitForTimeout(800);
const masters = await pc.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("VLM_AOI_SETTINGS_V2") || "{}").masterList || {}));
check("카메라 화면을 기준 마스터로 등록", (await pc.getByText(/PRODUCT_CODE_1/).count()) > 0, `저장된 마스터 ${masters.join(", ") || "(설정 저장 전)"}`);
await pc.getByRole("button", { name: /검사 개시/ }).click();
// 카메라 프레임으로 판정이 나면 툴바 TOTAL이 1 늘고 검사가 멈춘다(판정 창이 뜸)
await pc.waitForFunction(
  () => /TOTAL\s*[1-9]/.test(document.querySelector("[data-testid=toolbar-kpi]")?.textContent || ""),
  null, { timeout: 30_000 },
).catch(() => {});
const kpi = ((await pc.getByTestId("toolbar-kpi").innerText().catch(() => "")) as string).replace(/\s+/g, " ");
check("카메라로 검사 개시 → 카메라 프레임 판정 1건이 기록됨(TOTAL 1)", /TOTAL 1\b/.test(kpi), kpi);
const hist = await pc.evaluate(() => (JSON.parse(localStorage.getItem("VLM_AOI_SETTINGS_V2") || "{}").historyList || []).slice(0, 1));
check("판정 이력에 카메라 판정이 저장됨", hist.length === 1, JSON.stringify(hist[0] ? { result: hist[0].result, reason: hist[0].reason || hist[0].aiReason } : null).slice(0, 160));
await pc.screenshot({ path: `${OUT}/02_camera_inspecting.png` });
// 판정 결과 창(OK 진단·NG 분류)이 떠 있을 수 있으므로 PC 화면을 새로 열어 브릿지 단계를 시작한다
await pc.close();
const pc2 = await ctx.newPage();
pc2.on("pageerror", (e: Error) => errors.push(`pc: ${e.message}`));
pc2.on("dialog", (d: any) => d.accept().catch(() => {}));
await pc2.goto(`${SERVER}?session=e2e-bridge`);
await waitReady(pc2);

// ───────────── 2) 서버 모드: 스마트폰 브릿지 ─────────────
const phone = await ctx.newPage();
await phone.setViewportSize({ width: 390, height: 844 });
phone.on("pageerror", (e: Error) => errors.push(`phone: ${e.message}`));
await phone.goto(`${SERVER}?mode=mobile_node&session=e2e-bridge`);
await phone.getByRole("button", { name: /단일 캡처 전송/ }).waitFor({ timeout: 60_000 });
await phone.waitForTimeout(3000);
await phone.screenshot({ path: `${OUT}/03_phone_node.png` });

const sideAria = () => pc2.locator("nav[aria-label='주 메뉴'] button[title='스마트폰 무선 브릿지']").getAttribute("aria-label");
await pc2.waitForFunction(
  () => /연결됨/.test(document.querySelector("nav[aria-label='주 메뉴'] button[title='스마트폰 무선 브릿지']")?.getAttribute("aria-label") || ""),
  null, { timeout: 15_000 },
).catch(() => {});
check("스마트폰 노드 접속 → PC 사이드바가 '연결됨'으로 바뀜", /연결됨/.test((await sideAria()) || ""), (await sideAria()) || "");
await openInputDrawer(pc2);
check("입력 서랍 브릿지 카드에 '스마트폰 연결됨' 표시", await pc2.getByText("스마트폰 연결됨", { exact: true }).first().isVisible().catch(() => false));

await phone.getByRole("button", { name: "PROD_A_01", exact: true }).click();
await pc2.waitForFunction(() => [...document.querySelectorAll("input")].some((i) => (i as HTMLInputElement).value === "PROD_A_01"), null, { timeout: 10_000 }).catch(() => {});
const barcodeIn = await pc2.locator("input").evaluateAll((is: HTMLInputElement[]) => is.some((i) => i.value === "PROD_A_01"));
check("스마트폰에서 보낸 바코드 PROD_A_01이 PC 바코드 칸에 들어옴", barcodeIn);

const feed = pc2.getByLabel("스마트폰 피드 적용");
await feed.check();
await pc2.getByRole("button", { name: /스마트폰 무선 스트림 활성 중/ }).waitFor({ timeout: 5_000 }).catch(() => {});
check("'스마트폰 피드 적용' → 카메라 버튼이 '스마트폰 무선 스트림 활성 중'으로 바뀜", await pc2.getByRole("button", { name: /스마트폰 무선 스트림 활성 중/ }).isVisible());
await phone.getByRole("button", { name: /단일 캡처 전송/ }).click();
await pc2.waitForTimeout(3000);
const p1 = await mainCanvasStat(pc2);
check("스마트폰 프레임이 PC 검사 캔버스에 그려짐", p1.w > 0 && p1.sd > 5, JSON.stringify({ w: p1.w, h: p1.h, mean: p1.mean, sd: p1.sd }));
await pc2.getByRole("button", { name: "스마트폰 연동 QR코드 열기" }).click();
const frameText = (await pc2.getByText(/수신된 프레임: \d+개/).first().innerText().catch(() => "")) as string;
const frames = Number(frameText.match(/(\d+)개/)?.[1] || 0);
check("QR 창에 수신 프레임 수가 1개 이상", frames > 0, frameText);
await pc2.screenshot({ path: `${OUT}/04_pc_phone_feed.png` });
await pc2.getByRole("button", { name: "확인 및 닫기" }).click();
const phoneErr = await phone.getByText(/PC 연동 서버에 전송하지 못했습니다/).count();
check("서버가 있을 때 스마트폰 화면에 전송 실패 안내가 없음", phoneErr === 0);
await phone.close();
await pc2.close();

// ───────────── 3) 정적 모드(서버 없음) ─────────────
const st = await ctx.newPage();
st.on("pageerror", (e: Error) => errors.push(`static: ${e.message}`));
let bridgeCalls = 0;
st.on("request", (r: any) => { if (r.url().includes("/api/dev-bridge/")) bridgeCalls++; });
await st.goto(`${STATIC}?session=e2e-static`);
await waitReady(st);
await st.waitForTimeout(2000);
const before = bridgeCalls;
await st.waitForTimeout(6000);
check("서버가 없으면 브릿지 요청을 반복하지 않음(6초간 1건 이하, 원래 약 17건)", bridgeCalls - before <= 1, `준비 후 누적 ${bridgeCalls}건, 6초간 ${bridgeCalls - before}건`);
const stAria = (await st.locator("nav[aria-label='주 메뉴'] button[title='스마트폰 무선 브릿지']").getAttribute("aria-label")) || "";
check("서버가 없으면 사이드바에 '연동 서버 없음' 표시", /연동 서버 없음/.test(stAria), stAria);
await openInputDrawer(st);
check("입력 서랍에 정적 배포 안내 문구가 보임", await st.getByTestId("bridge-missing").isVisible().catch(() => false));
await st.getByRole("button", { name: "스마트폰 연동 QR코드 열기" }).click();
check("QR 창에 '스마트폰 연동 서버 없음' 표시", await st.getByText("스마트폰 연동 서버 없음").isVisible().catch(() => false));
await st.screenshot({ path: `${OUT}/05_static_missing.png` });
await st.getByRole("button", { name: "확인 및 닫기" }).click();

// ───────────── 4) 1024·1280px에서 캔버스 칸 너비 (서랍이 열려 있어도 캔버스가 좁아지지 않아야 함) ─────────────
for (const width of [1024, 1280]) {
  await st.setViewportSize({ width, height: 768 });
  await openInputDrawer(st);
  await st.waitForTimeout(300);
  const box = await st.getByTestId("inspection-toolbar").boundingBox();
  check(`${width}px 입력 서랍을 연 채로 캔버스 칸 너비 450px 이상`, !!box && box.width >= 450, `툴바 너비 ${Math.round(box?.width || 0)}px`);
  await st.screenshot({ path: `${OUT}/07_${width}_drawer_open.png` });
}
await st.setViewportSize({ width: 1600, height: 1000 });

// 휴대폰 너비로 새로 열면 서랍이 닫힌 채 툴바(캔버스)가 첫 화면에 보여야 함
const narrow = await browser.newContext({ viewport: { width: 390, height: 844 } });
const np = await narrow.newPage();
await np.goto(`${STATIC}?session=e2e-narrow`);
await waitReady(np);
const nbox = await np.getByTestId("inspection-toolbar").boundingBox();
const drawerOpen = await np.getByRole("region", { name: "입력 소스" }).isVisible().catch(() => false);
check("390px 첫 화면: 입력 서랍이 닫혀 있고 검사 툴바가 첫 화면 안에 보임", !drawerOpen && !!nbox && nbox.y < 844, `서랍 열림 ${drawerOpen}, 툴바 y=${Math.round(nbox?.y ?? -1)}`);
await np.screenshot({ path: `${OUT}/08_390_first_view.png` });
await narrow.close();

const stPhone = await ctx.newPage();
await stPhone.setViewportSize({ width: 390, height: 844 });
await stPhone.goto(`${STATIC}?mode=mobile_node&session=e2e-static`);
await stPhone.getByRole("button", { name: "PROD_A_01", exact: true }).click({ timeout: 60_000 });
await stPhone.getByText(/PC 연동 서버에 전송하지 못했습니다/).waitFor({ timeout: 5_000 }).catch(() => {});
check("서버가 없으면 스마트폰 화면에 전송 실패 안내가 보임", await stPhone.getByText(/PC 연동 서버에 전송하지 못했습니다/).isVisible().catch(() => false));
await stPhone.screenshot({ path: `${OUT}/06_static_phone.png` });

check("페이지 오류 없음", errors.length === 0, errors.slice(0, 3).join(" / "));
await browser.close();

const failed = checks.filter((c) => !c.ok);
writeFileSync(`${OUT}/result.json`, JSON.stringify({ total: checks.length, failed: failed.length, checks }, null, 2));
log(`결과: ${checks.length}건 중 불일치 ${failed.length}건`);
process.exit(failed.length ? 1 : 0);
