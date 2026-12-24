// 카메라 없이 검사 흐름을 끝까지 돌려 보는 데모 샘플 보드.
// 골든 마스터와 같은 보드 그림에 결함 하나씩만 그려 넣었다(주석 글자·점선 표시 없음).
// 바코드·시리얼은 시나리오 데이터셋(test-dataset, TEST_SCENARIO.md)의 매핑 표와 같다.
import { SAMPLE_GOLDEN_MASTER_SVG } from "../data/testDataset.ts";

export type DemoSampleId =
  | "golden"
  | "ok-light"
  | "def-bridge"
  | "def-missing"
  | "def-tilt"
  | "def-scratch"
  | "def-crack"
  | "def-contamination";

export interface DemoSample {
  id: DemoSampleId;
  label: string;
  serial: string;
  barcode: string;
  expected: "OK" | "NG";
  defectType?: string;
  severity?: "CRITICAL" | "MAJOR" | "MINOR";
  /** 결함이 그려진 위치(보드 좌표, 640×480) */
  region?: { x: number; y: number; w: number; h: number };
  description: string;
  svg: string;
}

// 보드 위에 덧그리는 그림(SVG 조각). 색은 data URL 안이라 # 대신 %23을 쓴다.
const OVERLAYS: Record<Exclude<DemoSampleId, "golden">, string> = {
  // 조명 3% 밝아짐: 결함이 아니라 촬영 조건 변화
  "ok-light": `<rect width="640" height="480" fill="%23ffffff" opacity="0.03"/>`,
  // U1 상단 290·310번 핀 사이 솔더 브릿지
  "def-bridge": `<rect x="290" y="157" width="22" height="11" rx="4" fill="%23cfd8dc"/>`,
  // R1 칩 저항 미삽: 몸체가 없고 동박 패드 두 개만 보인다
  "def-missing": `<rect x="117" y="157" width="36" height="21" fill="%23143d2b"/>
    <rect x="118" y="161" width="7" height="13" fill="%23c5a059"/>
    <rect x="145" y="161" width="7" height="13" fill="%23c5a059"/>`,
  // C2 커패시터 30° 틀어짐
  "def-tilt": `<rect x="117" y="277" width="36" height="21" fill="%23143d2b"/>
    <g transform="rotate(30 135 287)"><rect x="120" y="280" width="30" height="15" fill="%238d6e63" stroke="silver" stroke-width="3"/></g>`,
  // 솔더레지스트 표면 선형 스크래치(약 12 mm)
  "def-scratch": `<path d="M 430 300 L 560 340" stroke="%23b8c4bc" stroke-width="3" stroke-linecap="round"/>`,
  // 우상단 체결 홀 주변 크랙
  "def-crack": `<path d="M 548 88 L 556 104 L 549 118 L 562 138" stroke="%23000000" stroke-width="4" fill="none"/>`,
  // 레귤레이터(U2) 옆 플럭스 잔여물
  "def-contamination": `<circle cx="540" cy="214" r="9" fill="%235d4037" opacity="0.9"/>`,
};

const withOverlay = (overlay: string) => SAMPLE_GOLDEN_MASTER_SVG.replace("</svg>", `${overlay}\n</svg>`);

export const DEMO_SAMPLES: DemoSample[] = [
  {
    id: "golden",
    label: "골든 마스터 (기준 양품)",
    serial: "SN-2026-PCB-001",
    barcode: "AOI-PCB-M01",
    expected: "OK",
    description: "기준 양품. 이 화면을 마스터로 등록한다.",
    svg: SAMPLE_GOLDEN_MASTER_SVG,
  },
  {
    id: "ok-light",
    label: "양품 · 조명 3% 밝음",
    serial: "SN-2026-PCB-002",
    barcode: "AOI-PCB-M02",
    expected: "OK",
    description: "결함 없음. 조명만 조금 밝아진 양품.",
    svg: withOverlay(OVERLAYS["ok-light"]),
  },
  {
    id: "def-bridge",
    label: "DEF-01 납 브릿지 (U1)",
    serial: "SN-2026-PCB-004",
    barcode: "AOI-PCB-M04",
    expected: "NG",
    defectType: "납 브릿지 (Solder Bridge)",
    severity: "CRITICAL",
    region: { x: 290, y: 157, w: 22, h: 11 },
    description: "U1 상단 핀 사이 솔더 브릿지(쇼트).",
    svg: withOverlay(OVERLAYS["def-bridge"]),
  },
  {
    id: "def-missing",
    label: "DEF-02 부품 미삽 (R1)",
    serial: "SN-2026-PCB-007",
    barcode: "AOI-PCB-M07",
    expected: "NG",
    defectType: "부품 미삽 (Missing Component)",
    severity: "CRITICAL",
    region: { x: 117, y: 157, w: 36, h: 21 },
    description: "R1 칩 저항이 없고 패드만 노출됨.",
    svg: withOverlay(OVERLAYS["def-missing"]),
  },
  {
    id: "def-tilt",
    label: "DEF-03 부품 틀어짐 (C2)",
    serial: "SN-2026-PCB-012",
    barcode: "AOI-PCB-M12",
    expected: "NG",
    defectType: "부품 오삽/틀어짐 (Misaligned Part)",
    severity: "MAJOR",
    region: { x: 112, y: 270, w: 46, h: 34 },
    description: "C2 커패시터가 30° 틀어져 실장됨.",
    svg: withOverlay(OVERLAYS["def-tilt"]),
  },
  {
    id: "def-scratch",
    label: "DEF-04 표면 스크래치",
    serial: "SN-2026-PCB-015",
    barcode: "AOI-PCB-M15",
    expected: "NG",
    defectType: "표면 스크래치 (Surface Scratch)",
    severity: "MINOR",
    region: { x: 428, y: 298, w: 134, h: 44 },
    description: "솔더레지스트 표면 선형 긁힘.",
    svg: withOverlay(OVERLAYS["def-scratch"]),
  },
  {
    id: "def-crack",
    label: "DEF-05 크랙",
    serial: "SN-2026-PCB-018",
    barcode: "AOI-PCB-M18",
    expected: "NG",
    defectType: "하우징 크랙 (Crack)",
    severity: "CRITICAL",
    region: { x: 546, y: 86, w: 18, h: 54 },
    description: "우상단 체결 홀 주변 크랙.",
    svg: withOverlay(OVERLAYS["def-crack"]),
  },
  {
    id: "def-contamination",
    label: "DEF-06 이물 오염",
    serial: "SN-2026-PCB-021",
    barcode: "AOI-PCB-M21",
    expected: "NG",
    defectType: "이물질 오염 (Contamination)",
    severity: "MINOR",
    region: { x: 531, y: 205, w: 18, h: 18 },
    description: "레귤레이터(U2) 옆 플럭스 잔여물.",
    svg: withOverlay(OVERLAYS["def-contamination"]),
  },
];

export const demoSampleById = (id: string) => DEMO_SAMPLES.find((s) => s.id === id);
