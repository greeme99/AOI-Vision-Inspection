// 플레이북: 사례 하나 = 현장 질문 하나. 화면 구조는 easyDOE·AOI-PCBA 플레이북(탭 → 사례 바로가기 → 사례 카드)을 따른다.
// 결과 수치(figures)
// - 집계 수치(통계·파레토·학습)는 tests/playbooks.test.ts가 시나리오 데이터셋으로 다시 계산해 본문과 비교한다.
// - CV 유사도·판정은 브라우저(OpenCV.js)에서만 계산되므로 e2e/demo-flow.mjs가 데모 열기로 같은 사례를 돌려 비교한다.

/** 화면 경로 한 칸. 누르면 플레이북을 닫고 해당 화면 요소를 연다 */
export type PlaybookTarget =
  | "demo-panel" // 사이드바 › 입력 소스 서랍 › 데모 샘플 보드
  | "master" // 사이드바 › 기준 마스터 서랍
  | "preset" // 사이드바 › 감도·ROI 레시피 서랍
  | "verdict" // 오른쪽 › 인스펙션 계기판 (검사 개시는 캔버스 위 툴바)
  | "vlm" // 오른쪽 › Gemini VLM 이중 검사
  | "log" // 오른쪽 › 실시간 로그
  | "knowledge" // 사이드바 › 불량 DB·학습
  | "pareto"; // 사이드바 › 파레토 분석

export interface PlaybookPathItem {
  label: string;
  target: PlaybookTarget;
}

export type DemoPreset = "precision" | "standard" | "speed";

/** 데모 열기: 골든 마스터를 기준으로 등록하고, 프리셋을 맞춘 뒤 샘플 보드를 검사한다. 또는 시나리오 데이터셋을 불러온다 */
export type PlaybookDemo =
  | { kind: "inspect"; sampleId: string; preset: DemoPreset; label: string; note: string }
  | { kind: "dataset"; open: "pareto" | "knowledge"; label: string; note: string };

export interface PlaybookScenario {
  id: string;
  question: string;
  /** 지금 기능으로 끝까지 할 수 있으면 full, 일부만 되면 partial */
  coverage: "full" | "partial";
  coverageNote?: string;
  demo: PlaybookDemo;
  path: PlaybookPathItem[];
  setup: string;
  steps: string[];
  /** 본문에 쓴 수치. 테스트가 같은 데이터로 다시 계산한다 */
  figures: Record<string, string>;
  result: string;
  meaning: string;
  decision: string;
  tips: string[];
}

export interface PlaybookChapter {
  id: string;
  title: string;
  intro: string;
  scenarios: PlaybookScenario[];
}

export interface Playbook {
  id: string;
  code: string;
  title: string;
  summary: string;
  audience: string;
  chapters: PlaybookChapter[];
  sources: { title: string; note: string }[];
}

const P = {
  demo: { label: "데모 샘플 보드", target: "demo-panel" },
  master: { label: "기준 양품 등록", target: "master" },
  preset: { label: "검사 감도 프리셋", target: "preset" },
  verdict: { label: "인스펙션 계기판", target: "verdict" },
  vlm: { label: "Gemini VLM 이중 검사", target: "vlm" },
  log: { label: "실시간 로그", target: "log" },
  knowledge: { label: "불량유형 DB", target: "knowledge" },
  pareto: { label: "파레토 분석", target: "pareto" },
} satisfies Record<string, PlaybookPathItem>;

const inspect = (sampleId: string, preset: DemoPreset, label: string): PlaybookDemo => ({
  kind: "inspect",
  sampleId,
  preset,
  label,
  note: `골든 마스터 자동 등록 → ${preset === "precision" ? "정밀" : preset === "speed" ? "고속" : "일반"} 프리셋 → 검사 개시 → 샘플 투입`,
});

export const PLAYBOOKS: Playbook[] = [
  {
    id: "playbook-01",
    code: "Playbook-01",
    title: "비전 AOI 판정 현장 적용",
    summary:
      "기준 양품 등록, 판정, 불량 기록과 개선까지 카메라 비전 AOI 현장에서 자주 만나는 여덟 상황을 데모 샘플 보드와 시나리오 데이터셋으로 끝까지 따라 합니다.",
    audience: "AOI 판정 작업자, 공정·품질 엔지니어, 비전 검사 도입 담당자",
    chapters: [
      {
        id: "pb1-ch1",
        title: "1장. 기준 만들기 (Golden Master)",
        intro: "비전 AOI는 기준 양품과 비교해 판정합니다. 기준을 어떻게 등록하고, 촬영 조건 변화에 얼마나 견디는지 확인합니다.",
        scenarios: [
          {
            id: "PB1-01",
            question: "새 모델이 투입됐다. 기준 양품(Golden Master)은 어떻게 등록하고 확인하나?",
            coverage: "full",
            demo: inspect("golden", "standard", "골든 마스터"),
            path: [P.demo, P.master, P.verdict],
            setup: "데모 샘플 보드에서 골든 마스터를 띄우고, 화면 가장자리 10%를 뺀 기본 검사 영역(ROI)을 씁니다.",
            steps: [
              "데모 샘플 보드 › 골든 마스터 (기준 양품)을 누릅니다.",
              "기준 양품 › 현재 화면을 마스터로 등록 › 확정 등록을 누릅니다.",
              "검사 개시를 누르면 같은 보드를 검사합니다.",
            ],
            figures: { similarity: "100%", blobs: "0", verdict: "OK" },
            result: "CV 픽셀 유사도 100%, 결함 영역 0개, 판정 OK. 연속 20프레임 OK가 쌓이면 확정합니다.",
            meaning: "등록한 기준과 같은 보드는 100%로 나와야 합니다. 100%가 안 나오면 기준을 오버레이(격자·ROI 테두리)가 그려진 화면으로 등록했거나 영상이 흔들린 것입니다.",
            decision: "새 모델은 양품 한 장으로 기준을 등록하고, 같은 양품을 다시 검사해 100%·OK가 나오는지 먼저 확인한 뒤 라인에 투입합니다.",
            tips: [
              "기준 이름은 바코드 모델 코드와 같게 지으면 바코드 리더기가 기준을 자동으로 고릅니다.",
              "조명·카메라 위치를 고정한 상태에서 등록합니다. 등록 뒤 지그를 바꾸면 기준을 다시 등록합니다.",
            ],
          },
          {
            id: "PB1-02",
            question: "오후에 조명이 조금 밝아졌다. 양품이 NG로 튀지 않나?",
            coverage: "full",
            demo: inspect("ok-light", "standard", "양품 · 조명 3% 밝음"),
            path: [P.demo, P.preset, P.verdict],
            setup: "골든 마스터를 기준으로 등록한 상태에서, 전체가 3% 밝아진 양품을 투입합니다.",
            steps: ["데모 열기로 양품 · 조명 3% 밝음을 검사합니다.", "인스펙션 계기판의 유사도와 실시간 로그의 판정을 봅니다."],
            figures: { similarity: "100%", blobs: "0", verdict: "OK" },
            result: "유사도 100%, 결함 영역 0개로 OK입니다.",
            meaning: "패턴 유사도(TM_CCOEFF_NORMED)는 전체 밝기가 고르게 바뀌는 데에는 거의 반응하지 않고, 차분값도 이진화 임계값(일반 50)보다 작습니다.",
            decision: "전체가 고르게 밝아지거나 어두워지는 수준은 그대로 운영합니다. 그림자처럼 부분적으로 바뀌면 결함 영역으로 잡히므로 조명을 고정하거나 기준을 다시 등록합니다.",
            tips: ["교대 시작 때 골든 샘플 한 장을 검사해 100%가 나오는지 확인하는 것을 일상 점검에 넣습니다."],
          },
        ],
      },
      {
        id: "pb1-ch2",
        title: "2장. 판정 (Verdict)",
        intro: "전체 유사도와 국부 결함 영역을 함께 봐야 하는 이유, 감도 프리셋을 고르는 기준, CV 판정의 한계를 다룹니다.",
        scenarios: [
          {
            id: "PB1-03",
            question: "유사도는 99%인데 U1 핀 사이에 납 브릿지가 보인다. 합격인가?",
            coverage: "full",
            demo: inspect("def-bridge", "standard", "DEF-01 납 브릿지"),
            path: [P.demo, P.verdict, P.log],
            setup: "일반 프리셋(이진화 50 · 컷오프 95%)에서 U1 상단 핀 사이에 브릿지가 있는 보드를 투입합니다.",
            steps: [
              "데모 열기로 DEF-01 납 브릿지를 검사합니다.",
              "화면의 주황 상자(결함 영역)와 인스펙션 계기판의 유사도를 봅니다.",
              "불량 피드백 창에서 유형 '납 브릿지', 심각도 CRITICAL로 등록합니다.",
            ],
            figures: { similarity: "99.3%", blobs: "1", verdict: "NG", threshold: "95%" },
            result: "유사도 99.3%로 기준 95%보다 높지만, 결함 영역 1개가 잡혀 NG입니다.",
            meaning: "전체 유사도는 보드 전체에 대한 평균값이라 면적이 작은 결함은 1% 안쪽으로만 낮춥니다. 그래서 판정은 '유사도 기준 + 결함 영역 없음'을 함께 만족해야 합격입니다.",
            decision: "브릿지는 전기적 쇼트라 CRITICAL입니다. 유사도 숫자만 보고 합격시키지 말고, 결함 영역이 표시되면 NG로 보고 리워크합니다.",
            tips: [
              "같은 위치에서 브릿지가 반복되면 스텐실 개구부·인쇄 압력을 먼저 봅니다.",
              "유사도 컷오프를 99%로 올려 잡으려 하지 마십시오. 양품의 미세한 흔들림까지 NG가 됩니다.",
            ],
          },
          {
            id: "PB1-04",
            question: "체결 홀 옆의 어두운 크랙이 안 잡힌다. 감도를 어떻게 올리나?",
            coverage: "full",
            demo: inspect("def-crack", "precision", "DEF-05 크랙 · 정밀"),
            path: [P.demo, P.preset, P.verdict],
            setup: "같은 크랙 보드를 일반 프리셋과 정밀 프리셋(이진화 35 · 컷오프 97%)으로 차례로 검사합니다.",
            steps: [
              "일반 프리셋으로 DEF-05 크랙을 검사하고 판정을 봅니다.",
              "검사 임시 중지를 누른 뒤 검사 감도 프리셋 › 정밀 검사로 바꿉니다(검사 중에는 설정이 잠깁니다).",
              "데모 열기로 같은 보드를 정밀 프리셋으로 다시 검사합니다.",
            ],
            figures: { standardVerdict: "OK", precisionVerdict: "NG", precisionBlobs: "1", standardThreshold: "50", precisionThreshold: "35" },
            result: "일반 프리셋에서는 OK(놓침), 정밀 프리셋에서는 결함 영역 1개로 NG입니다.",
            meaning: "어두운 바탕 위 어두운 크랙은 기준과의 밝기 차이가 작아, 이진화 임계값 50에서는 결함으로 남지 않고 35에서야 남습니다.",
            decision: "크랙·미세 스크래치처럼 대비가 낮은 결함이 중요한 공정은 정밀 프리셋을 씁니다. 정밀 프리셋은 양품의 노이즈도 잡을 수 있으니, 양품 10장으로 가성 NG가 없는지 확인한 뒤 적용합니다.",
            tips: ["대비가 낮은 결함은 감도보다 조명(저각 조명·동축 조명)을 바꾸는 편이 효과가 큰 경우가 많습니다."],
          },
          {
            id: "PB1-05",
            question: "레귤레이터 옆 플럭스 잔여물처럼 바탕과 색이 비슷한 이물은 어떻게 잡나?",
            coverage: "partial",
            coverageNote: "VLM 이중 검사는 서버(/api/inspect)나 Gemini API 키가 있어야 합니다. 운영(GitHub Pages)에서는 CV 판정만 확인할 수 있습니다.",
            demo: inspect("def-contamination", "precision", "DEF-06 이물 · 정밀"),
            path: [P.demo, P.preset, P.vlm],
            setup: "정밀 프리셋에서 U2 옆에 갈색 플럭스 잔여물이 있는 보드를 투입합니다.",
            steps: [
              "데모 열기로 DEF-06 이물 오염을 정밀 프리셋으로 검사합니다.",
              "판정과 판정 사유(실시간 로그)를 봅니다.",
              "서버나 API 키가 있으면 Gemini VLM 이중 검사를 켜고 다시 검사합니다.",
            ],
            figures: { precisionVerdict: "OK", blobs: "0" },
            result: "정밀 프리셋에서도 결함 영역 0개로 OK(놓침)입니다. 사유에는 'VLM 미연결 · CV 단독 판정'이 남습니다.",
            meaning: "밝기 차이만 보는 CV 비교는 바탕과 밝기가 비슷한 이물을 구분하지 못합니다. 이런 결함은 색·질감을 보는 VLM 이중 검사나 다른 조명이 필요합니다.",
            decision: "이물 관리가 중요한 공정은 VLM 이중 검사를 켜고(서버 또는 API 키), VLM이 NG라고 하면 NG로 따릅니다. VLM을 쓸 수 없으면 해당 부위를 육안 확인 항목으로 남깁니다.",
            tips: ["CV가 놓친 사례는 불량유형 DB에 직접 등록해 두면 VLM 프롬프트 학습(PB1-08)의 사례가 됩니다."],
          },
          {
            id: "PB1-06",
            question: "R1 부품이 빠진 NG가 나왔다. 작업자는 무엇을 남겨야 하나?",
            coverage: "full",
            demo: inspect("def-missing", "standard", "DEF-02 부품 미삽"),
            path: [P.demo, P.verdict, P.knowledge],
            setup: "일반 프리셋에서 R1 칩 저항이 빠진 보드를 투입하면 불량 피드백 창이 자동으로 뜹니다.",
            steps: [
              "데모 열기로 DEF-02 부품 미삽을 검사합니다.",
              "불량 피드백 창에서 유형 '부품 미삽', 심각도 CRITICAL을 고르고 조치 메모를 적습니다.",
              "불량 DB 백업 & AI 학습 파이프라인 등록을 누릅니다. 양품을 잘못 잡았다면 양품 오탐 정정을 누릅니다.",
            ],
            figures: { verdict: "NG", blobs: "2", autosave: "15초", defaultType: "미분류 (확인 필요)" },
            result: "결함 영역 2개(비어 있는 몸체 자리와 드러난 패드)로 NG입니다. 15초 안에 고르지 않으면 '미분류 (확인 필요)'로 자동 저장됩니다.",
            meaning: "유형을 정확히 남겨야 파레토(PB1-07)와 AI 학습(PB1-08)이 맞게 쌓입니다. 근거 없이 다른 유형으로 저장되면 개선 우선순위가 틀어집니다.",
            decision: "NG가 나면 작업자가 유형·심각도·조치를 남깁니다. 미분류로 저장된 건은 교대 종료 전에 반장이 분류합니다.",
            tips: ["부품 미삽이 같은 위치에서 반복되면 해당 피더의 릴 소진·노즐 흡착을 먼저 봅니다."],
          },
        ],
      },
      {
        id: "pb1-ch3",
        title: "3장. 개선 (Pareto & Learning)",
        intro: "쌓인 불량 기록으로 무엇부터 개선할지 정하고, 현장 사례를 AI 판정 기준에 반영합니다.",
        scenarios: [
          {
            id: "PB1-07",
            question: "이번 주 불량 중 무엇부터 잡아야 하나?",
            coverage: "full",
            demo: { kind: "dataset", open: "pareto", label: "시나리오 데이터셋 · 파레토", note: "불량 DB 10건 + 검사 이력 20건" },
            path: [P.knowledge, P.pareto],
            setup: "불량유형 DB › 시나리오 테스트 데이터셋 로드로 불량 10건과 검사 이력 20건을 불러옵니다.",
            steps: ["데모 열기를 누르면 데이터셋을 불러오고 파레토 분석을 엽니다.", "누적 점유율 80% 선 안에 드는 유형(Vital Few)을 봅니다."],
            figures: { total: "10", yield: "50%", top: "납 브릿지 (Solder Bridge)", topShare: "30%", vitalFew: "4", vitalCum: "80%" },
            result: "검사 20건 중 OK 10 · NG 10(수율 50%). 불량 10건 중 납 브릿지 30%가 1위이고, 브릿지·미삽·스크래치·틀어짐 4유형이 누적 80%입니다.",
            meaning: "파레토는 불량 건수를 유형별로 줄 세워, 적은 수의 유형이 불량 대부분을 차지하는지 보여 줍니다.",
            decision: "누적 80% 안의 유형부터 원인 조치를 합니다. 1순위인 납 브릿지는 인쇄 공정(스텐실·인쇄 압력)을 먼저 점검합니다.",
            tips: ["건수만이 아니라 심각도도 함께 봅니다. 건수는 적어도 CRITICAL(크랙 등)은 따로 관리합니다."],
          },
          {
            id: "PB1-08",
            question: "현장 불량 사례를 AI 판정 기준에 반영하려면?",
            coverage: "partial",
            coverageNote: "학습된 프롬프트가 실제 판정에 쓰이려면 VLM 이중 검사(서버 또는 Gemini API 키)가 필요합니다.",
            demo: { kind: "dataset", open: "knowledge", label: "시나리오 데이터셋 · 불량유형 DB", note: "불량 DB 10건" },
            path: [P.knowledge, P.vlm],
            setup: "시나리오 데이터셋을 불러온 불량유형 DB에서 AI 불량 지식 학습을 실행합니다.",
            steps: [
              "데모 열기를 누르면 데이터셋을 불러오고 불량유형 DB를 엽니다.",
              "AI 불량 지식 학습 (Active Learning)을 누릅니다.",
              "AI VLM 학습 반영 상태와 Gemini VLM 인코더 프롬프트에 추가된 학습 규칙을 봅니다.",
            ],
            figures: { learnedBefore: "5 / 10 (50%)", learnedAfter: "10 / 10 (100%)", topTypes: "5", examples: "4" },
            result: "학습 반영 상태가 5/10(50%)에서 10/10(100%)이 되고, 프롬프트에 빈출 유형 상위 5개와 현장 사례 4건이 규칙으로 들어갑니다.",
            meaning: "모델을 다시 훈련하는 것이 아니라, 현장 사례를 VLM 프롬프트에 예시(Few-shot)로 넣어 판정 기준을 맞추는 방식입니다.",
            decision: "분류가 끝난 불량 기록이 쌓일 때마다 학습을 실행하고, 학습 뒤 골든 샘플·대표 불량 샘플로 판정이 바뀌지 않았는지 확인합니다.",
            tips: ["작업자 메모를 구체적으로 남길수록(위치·원인·조치) 프롬프트 사례의 품질이 좋아집니다."],
          },
        ],
      },
    ],
    sources: [
      { title: "IPC-A-610 (Acceptability of Electronic Assemblies)", note: "브릿지·부품 미삽·틀어짐의 합격 기준. 원문은 유료라 요지만 참고" },
      { title: "IPC-7711/7721 (Rework, Modification and Repair)", note: "브릿지·미삽 리워크 절차" },
      { title: "OpenCV matchTemplate (TM_CCOEFF_NORMED)", note: "전체 유사도 계산 방식과, 작은 국부 차이에 둔감한 이유" },
    ],
  },
  {
    id: "playbook-02",
    code: "Playbook-02",
    title: "AOI 라인 운영 (투입·판정 범위·판정 뒤 처리)",
    summary:
      "바코드로 기준을 고르고, Playbook-01에서 다루지 않은 결함과 고속 프리셋을 확인한 뒤, 오탐 정정과 확인 창 자동 저장까지 라인을 돌리며 만나는 여섯 상황을 데모 샘플 보드로 따라 합니다.",
    audience: "AOI 라인 작업자·조장, 공정·품질 엔지니어",
    chapters: [
      {
        id: "pb2-ch1",
        title: "1장. 투입 (Barcode & Master)",
        intro: "모델이 여러 개인 라인은 바코드로 기준 양품을 고릅니다. 맞는 기준이 없을 때 화면이 어떻게 알려 주는지 봅니다.",
        scenarios: [
          {
            id: "PB2-01",
            question: "바코드를 찍으면 맞는 기준 양품(Master)이 자동으로 골라지나? 등록 안 된 모델이면?",
            coverage: "full",
            demo: inspect("golden", "standard", "골든 마스터 · 일반"),
            path: [P.master, P.demo, P.verdict],
            setup: "기준 양품 목록에 DEMO-GOLDEN-REV2.4가 있는 상태에서 스마트 바코드 리더기 칸에 코드를 입력합니다.",
            steps: [
              "바코드 칸에 등록 안 된 코드(예: AOI-PCB-M77)를 넣고 상태 배지를 봅니다.",
              "기준 양품 이름이 들어간 코드(DEMO-GOLDEN-REV2.4)를 넣고 상태 배지를 봅니다.",
              "데모 열기로 골든 보드를 검사해 판정을 확인합니다.",
            ],
            figures: { unknown: "NOT_FOUND", matched: "MATCHED", verdict: "OK", similarity: "100%" },
            result: "등록 안 된 코드는 NOT_FOUND, 기준 이름이 들어간 코드는 MATCHED로 바뀌고 그 기준으로 골든 보드가 OK 100%로 판정됩니다.",
            meaning: "바코드와 기준 이름은 일부만 겹쳐도 맞는 것으로 봅니다(부분 일치). 14자 이상 바코드는 5~14번째 글자를 품목코드로 뽑습니다.",
            decision: "NOT_FOUND가 뜨면 검사를 시작하지 말고 해당 모델의 기준 양품부터 등록합니다. 기준 이름은 바코드 품목코드가 들어가게 짓습니다.",
            tips: ["추출 품목코드 표시가 기준 이름과 달라 보여도 상태가 MATCHED면 기준은 골라진 것입니다."],
          },
        ],
      },
      {
        id: "pb2-ch2",
        title: "2장. 판정 범위 (Defect Coverage)",
        intro: "Playbook-01에서 다루지 않은 결함 두 가지와, 속도를 올리는 고속 프리셋에서도 불량이 잡히는지 확인합니다.",
        scenarios: [
          {
            id: "PB2-02",
            question: "부품이 살짝 틀어졌다(C2). 전체 유사도는 높은데 잡히나?",
            coverage: "full",
            demo: inspect("def-tilt", "standard", "DEF-03 부품 틀어짐 · 일반"),
            path: [P.demo, P.preset, P.verdict, P.log],
            setup: "일반 프리셋(이진화 50, 컷오프 95%)에서 DEF-03 보드를 검사합니다.",
            steps: ["데모 열기로 틀어짐 보드를 검사합니다.", "CV 유사도와 결함 지점 수, 불량 확인 창을 봅니다."],
            figures: { verdict: "NG", similarity: "99.4%", blobs: "4" },
            result: "유사도는 99.4%로 컷오프(95%)를 넘지만 결함 지점 4곳이 잡혀 NG가 됩니다.",
            meaning: "전체 유사도는 작은 위치 차이에 둔감합니다. 판정은 유사도와 국부 차이(AbsDiff 결함 영역)를 함께 봅니다.",
            decision: "불량 확인 창에서 '부품 오삽/틀어짐'으로 분류해 저장하고, 마운터 흡착·장착 위치를 점검합니다.",
            tips: ["틀어짐은 결함 지점이 부품 가장자리에 여러 개로 나뉘어 잡히는 경우가 많습니다."],
          },
          {
            id: "PB2-03",
            question: "표면 스크래치 한 줄도 일반 프리셋에서 잡히나?",
            coverage: "full",
            demo: inspect("def-scratch", "standard", "DEF-04 표면 스크래치 · 일반"),
            path: [P.demo, P.verdict, P.log],
            setup: "일반 프리셋에서 DEF-04 보드를 검사합니다.",
            steps: ["데모 열기로 스크래치 보드를 검사합니다.", "결함 지점 수와 유사도를 봅니다."],
            figures: { verdict: "NG", similarity: "98.8%", blobs: "1" },
            result: "결함 지점 1곳으로 NG, 유사도는 98.8%입니다.",
            meaning: "스크래치처럼 가늘고 긴 결함도 이진화 차이 영역이 기준(면적 30픽셀)을 넘으면 잡힙니다.",
            decision: "외관 기준상 경미하면 심각도를 '경결함(Minor)'으로 저장해 파레토에서 치명 불량과 구분합니다.",
            tips: ["스크래치가 반복되면 핸들링 지그·트레이 접촉면을 먼저 봅니다."],
          },
          {
            id: "PB2-04",
            question: "생산 속도 때문에 고속 프리셋으로 바꾸면 불량을 놓치지 않나?",
            coverage: "full",
            demo: inspect("def-bridge", "speed", "DEF-01 납 브릿지 · 고속"),
            path: [P.preset, P.demo, P.verdict],
            setup: "고속 프리셋(이진화 65, 컷오프 90%, VLM 끔)으로 바꾸고 납 브릿지 보드를 검사합니다.",
            steps: [
              "데모 열기로 고속 프리셋에서 브릿지 보드를 검사합니다.",
              "같은 방법으로 DEF-02 미삽, DEF-04 스크래치도 넣어 봅니다.",
            ],
            figures: { verdict: "NG", similarity: "99.3%" },
            result: "고속 프리셋에서도 브릿지는 NG(99.3%)로 잡힙니다. 운영 확인에서 미삽(99.4%)·스크래치(98.8%)도 NG였습니다.",
            meaning: "고속 프리셋은 이진화 문턱을 올려 잡음을 줄이고 VLM을 끕니다. 판정 사유는 '기준 양품과의 형상 불일치'처럼 CV 결과만 남습니다.",
            decision: "고속으로 바꾸기 전에 대표 불량 보드(브릿지·미삽·스크래치)를 한 장씩 넣어 모두 NG가 나오는지 확인하고 바꿉니다.",
            tips: ["크랙처럼 아주 가는 결함은 Playbook-01 PB1-04처럼 정밀 프리셋에서만 잡힐 수 있습니다."],
          },
        ],
      },
      {
        id: "pb2-ch3",
        title: "3장. 판정 뒤 처리 (Override & Auto-save)",
        intro: "작업자가 NG를 양품으로 정정하거나, 불량 확인 창을 놓쳤을 때 기록이 어떻게 남는지 확인합니다.",
        scenarios: [
          {
            id: "PB2-05",
            question: "실물을 보니 양품이다. NG 판정을 정정하면 수율과 이력은 어떻게 남나?",
            coverage: "full",
            demo: inspect("def-crack", "precision", "DEF-05 크랙 · 정밀 (정정 연습)"),
            path: [P.verdict, P.log],
            setup: "정밀 프리셋에서 NG가 나는 보드로 불량 확인 창을 띄우고, 연습용으로 '양품 오탐 정정'을 눌러 봅니다.",
            steps: [
              "데모 열기로 NG 판정과 불량 확인 창을 띄웁니다.",
              "'양품 오탐 정정 (PASS로 변경)'을 누르고 누적 공정 모니터링과 실시간 로그를 봅니다.",
              "새로고침한 뒤에도 정정이 남아 있는지, 엑셀출력에 정정 이력이 들어가는지 봅니다.",
            ],
            figures: { verdict: "NG", similarity: "99.9%", statsMove: "OK +1 · NG -1", reasonPrefix: "(작업자 수동 승인)" },
            result: "OK가 1 늘고 NG가 1 줄며, 로그의 그 건은 OK로 바뀌고 사유 앞에 '(작업자 수동 승인)'이 붙습니다. 새로고침 뒤와 엑셀 보고서에도 그대로 남습니다.",
            meaning: "정정은 불량 DB에 저장하지 않습니다. 대신 이력에 작업자 승인으로 남아, 나중에 과검(오탐) 비율을 따로 볼 수 있습니다.",
            decision: "정정이 같은 보드·같은 위치에서 반복되면 그 영역을 ROI에서 빼거나 기준 양품을 다시 등록합니다.",
            tips: ["실제 불량을 정정하면 수율이 부풀려집니다. 조장 확인 뒤에만 누르도록 현장 규칙을 둡니다."],
          },
          {
            id: "PB2-06",
            question: "불량 확인 창을 15초 동안 못 봤다. 다음 불량에서도 확인 창이 다시 뜨나?",
            coverage: "full",
            demo: inspect("def-missing", "standard", "DEF-02 부품 미삽 · 일반"),
            path: [P.demo, P.verdict, P.knowledge],
            setup: "불량 확인 창을 아무것도 누르지 않고 15초 기다린 뒤, 바로 다른 불량 보드를 넣습니다.",
            steps: [
              "데모 열기로 미삽 보드를 검사하고 확인 창이 15초 뒤 저절로 닫히길 기다립니다.",
              "곧바로 DEF-01 납 브릿지 보드를 넣습니다.",
              "새 확인 창이 15초부터 다시 세는지, 불량유형 DB 건수가 1건만 늘었는지 봅니다.",
            ],
            figures: { verdict: "NG", similarity: "99.4%", nextCountdown: "15", autoType: "미분류 (확인 필요)" },
            result: "첫 불량은 15초 뒤 '미분류 (확인 필요)'로 저장되고, 다음 불량의 확인 창은 15초부터 다시 셉니다.",
            meaning: "자동 저장은 기록을 잃지 않기 위한 안전장치입니다. 미분류가 쌓이면 학습 프롬프트와 파레토가 흐려지므로 나중에 분류해야 합니다.",
            decision: "근무조 마감 전에 불량유형 DB에서 미분류 건을 골라 유형을 다시 지정합니다.",
            tips: ["예전 화면에서는 자동 저장 바로 다음 불량이 확인 창 없이 미분류로 저장됐습니다(이번에 수정)."],
          },
        ],
      },
    ],
    sources: [
      { title: "IPC-A-610 (Acceptability of Electronic Assemblies)", note: "틀어짐·스크래치 합격 기준. 원문은 유료라 요지만 참고" },
      { title: "AOI 과검(False Call) 관리", note: "정정 이력으로 오탐 비율을 따로 보는 현장 관행" },
    ],
  },
];

export const allScenarios = () => PLAYBOOKS.flatMap((p) => p.chapters.flatMap((c) => c.scenarios));
