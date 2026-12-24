# 🔍 AOI-Vision Inspection (스마트 비전 AI 검사 시스템)

[![GitHub Pages](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-brightgreen?style=flat-square&logo=github)](https://greeme99.github.io/AOI-Vision-Inspection/)
[![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?style=flat-square&logo=vite)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-19.x-61DAFB?style=flat-square&logo=react)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-4.x-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![Gemini VLM](https://img.shields.io/badge/VLM-Gemini%203.5%20Flash-4285F4?style=flat-square&logo=google)](https://ai.google.dev/)

> **AOI-Vision Inspection**은 산업용 PCB, 기구물, 반도체 및 전자 부품의 품질 검사를 위해 개발된 **지능형 VLM(Vision-Language Model) 기반 자동 광학 검사(Automated Optical Inspection) 웹 시스템**입니다.  
> 브라우저 내 초고속 로컬 비전 처리(OpenCV.js · TensorFlow.js/MobileNet)와 서버 측 멀티모달 VLM 추론(Gemini 3.5 Flash)을 결합하여 결함을 실시간으로 감지하고, 불량 데이터를 스스로 학습하여 검사 정확도를 능동적으로 진화시킵니다.

---

## 🌐 서비스 및 배포 접속 URL

| 환경 | 접속 URL | 설명 |
| :--- | :--- | :--- |
| 🚀 **GitHub Pages (운영 배포)** | [https://greeme99.github.io/AOI-Vision-Inspection/](https://greeme99.github.io/AOI-Vision-Inspection/) | 상용 글로벌 CDN 정적 웹 배포 버전 |
| ⚡ **Shared Production App** | [https://ais-pre-wzl5zwcrdcpso3h3yn2wia-650867111857.asia-east1.run.app](https://ais-pre-wzl5zwcrdcpso3h3yn2wia-650867111857.asia-east1.run.app) | Cloud Run 컨테이너 실시간 공유 인스턴스 |
| 🛠️ **Development App** | [https://ais-dev-wzl5zwcrdcpso3h3yn2wia-650867111857.asia-east1.run.app](https://ais-dev-wzl5zwcrdcpso3h3yn2wia-650867111857.asia-east1.run.app) | 실시간 핫리로드 개발 테스트 환경 |
| 📦 **GitHub Repository** | [https://github.com/greeme99/AOI-Vision-Inspection](https://github.com/greeme99/AOI-Vision-Inspection) | 공식 소스코드 형상관리 원격 저장소 |

> **참고**: GitHub Pages 정적 배포 환경에서는 클라이언트 로컬 비전/테스트 데이터셋 모드가 동작하며, `/api/inspect` (Gemini VLM 정밀 판정) 및 `/api/dev-bridge/*` (스마트폰 무선 브리지) API는 Express 백엔드(`server.ts`) 실행이 필요합니다.

---

## ✨ 핵심 기능 (Key Features)

### 1. 🤖 하이브리드 비전 + VLM 실시간 결함 판정
- **골든 마스터(Golden Master) & ROI**: 기준 양품 이미지를 캡처/등록하고 `직사각형(Rect)` 또는 `자동 윤곽선(Auto Contour)` ROI를 설정해 로컬 CV 유사도 및 MobileNet 임베딩을 비교합니다.
- **Gemini 3.5 Flash VLM 정밀 검사 (`POST /api/inspect`)**: 표면 손상(스크래치·찍힘·오염·변색), 조립 정렬(나사 누락·체결 불량), 예상 품목 매칭을 분석해 구조화된 JSON(`result`, `reason`, `confidence`, `defects` 바운딩 박스)으로 반환합니다.

### 2. 📊 파레토(Pareto 80/20) 복합 결함 분석 & 트렌드 대시보드
- `DefectParetoModal`: 결함 유형별 발생 빈도 및 **누적 점유율 곡선(80/20 임계치 가이드)**을 Recharts로 실시간 시각화합니다.
- `SimilarityTrendChart`: 연속 검사 과정의 CV/AI 유사도 추이를 실시간 모니터링합니다.
- 분석 리포트 CSV 및 이미지 내보내기를 지원합니다.

### 3. 🔊 Web Audio API 기반 무지연 청각 알람 (`audioAlert.ts`)
- 비동기 사운드 파일 다운로드 대신 **Web Audio API 오실레이터(Oscillator)**로 파형을 직접 합성합니다.
- 판정 즉시 **0ms 레이턴시**로 OK 청각음(High Melodic Arpeggio) 및 NG 경고음(Low Staccato Alert)을 출력하며 음소거 및 볼륨 조절을 지원합니다.

### 4. 🧠 불량 지식베이스(Knowledge Base) & AI 자가 학습(Active Learning)
- 검출된 NG 스냅샷과 오탐/미탐 사례를 `DefectFeedbackModal`을 통해 심각도(`CRITICAL` / `MAJOR` / `MINOR`)·메모와 함께 실시간 DB에 등록합니다.
- `defectLearner.ts`가 축적된 불량 사례를 VLM 프롬프트의 Few-Shot Example로 자동 반영하여 현장 환경에 맞춰 검사 AI를 능동적으로 개선합니다.
- JSON 불량 DB 가져오기/내보내기 백업을 지원합니다.

### 5. 🔍 듀얼 줌(광학 줌 & 디지털 줌) & 바코드/QR 스캔
- 산업용 USB/CSI 카메라의 **MediaTrackConstraints 광학 줌 API** 제어 및 미지원 디바이스용 캔버스 기반 **디지털 줌 & 팬(Pan)** 컨트롤러를 제공합니다.
- `barcodeScanner.ts`: `BarcodeDetector` Web API 기반으로 `qr_code`, `code_128`, `code_39`, `code_93` 등 1D/2D 바코드를 실시간 인식해 시리얼을 자동 매핑합니다.

### 6. 🎛️ 검사 감도 프리셋, 스마트폰 브리지 & 단독 HTML 내보내기
- 공정별 검사 감도 프리셋 전환 및 SSIM·엣지 임계치·AI 신뢰도 컷오프 실시간 튜닝을 지원합니다.
- `SmartphoneBridgeModal` & `/api/dev-bridge/*`: 모바일 디바이스 카메라 프레임과 바코드 스캔 결과를 무선 비전 노드로 연동합니다.
- `standaloneExporter.ts`: 오프라인 환경에서도 단독 실행 가능한 Standalone HTML 패키징 내보내기를 지원합니다.

### 7. 🧪 E2E 관통테스트 시나리오 및 참조 데이터셋 (`TEST_SCENARIO.md`)
- 10개 핵심 기능(`TC-SYS-01` ~ `TC-INT-10`) 전구간 관통테스트 매트릭스를 제공합니다.
- 10종의 결함 지식 시드(`test-dataset/defect-knowledge-seed.json`) 및 20건의 검사 이력(`test-dataset/inspection-history-seed.json`)을 포함하며, 지식베이스 모달 내 **[🧪 시나리오 테스트 데이터셋 로드]** 1-클릭 검증 버튼을 지원합니다.

### 8. 🧩 데모 샘플 보드 (카메라 없이 검사 흐름 체험)
- 왼쪽 패널 **[데모 샘플 보드]**에서 골든 마스터·양품(조명 3% 밝음)·결함 6종(납 브릿지, 부품 미삽, 틀어짐, 스크래치, 크랙, 이물)을 화면에 띄웁니다.
- 카메라·서버가 없는 GitHub Pages에서도 **마스터 등록 → 검사 → OK/NG 판정 → 불량 피드백 → 파레토**를 끝까지 해 볼 수 있습니다.
- 판정 규칙: 전체 유사도가 컷오프 이상이고 **국부 결함 영역이 하나도 없을 때만 OK**. VLM 서버를 부를 수 없으면 CV 판정을 유지하고 사유에 "VLM 미연결"을 남깁니다.

### 9. 📘 현장 적용 플레이북 (상단 **[플레이북]**, 주소 `#playbook`)
- **Playbook-01 「비전 AOI 판정 현장 적용」** 사례 8건: 기준 만들기(골든 마스터·조명 변화), 판정(유사도 99%인데 브릿지, 저대비 크랙과 정밀 프리셋, CV 한계와 VLM, NG 기록), 개선(파레토, AI 학습).
- 사례 카드 = 현장 질문 → 화면 경로(누르면 해당 화면으로 이동) → **데모 열기**(골든 마스터 자동 등록 → 프리셋 → 샘플 검사) → 결과 → 의미 → 의사결정 → 현장 착안점.
- 본문 수치는 테스트로 고정합니다: 집계 수치는 `tests/playbooks.test.ts`, CV 유사도·판정은 브라우저 E2E `e2e/playbook-flow.mts`.

### 10. ✅ 자동 검사(CI)와 배포
- `.github/workflows/ci.yml`: 타입 검사 · 단위 테스트(`npm test`) · 빌드 · 브라우저 E2E(Playwright, 서버 없는 정적 배포와 같은 조건).
- main에 병합되면 검사를 통과한 빌드를 GitHub Pages(`gh-pages` 브랜치)에 자동 배포합니다.
- 점검 보고서와 시나리오 북: `docs/E2E_시나리오북.md`, 점검 절차 스킬: `skills/e2e-playbook`.

---

## 🛠️ 기술 스택 (Tech Stack)

| 구분 | 기술 |
| :--- | :--- |
| **Frontend** | React 19, TypeScript 5.8, Vite 6, Tailwind CSS 4, Motion, Recharts, Lucide React |
| **Client Vision & Barcode** | OpenCV.js, TensorFlow.js / MobileNet, HTML5 Canvas, `BarcodeDetector` Web API, WebRTC MediaStream |
| **Audio & Export** | Web Audio API Sound Synthesizer, Standalone HTML Exporter, CSV/JSON Export |
| **Backend & AI** | Node.js, Express 4, `@google/genai` (`gemini-3.5-flash`), dotenv, tsx, esbuild |
| **Deployment & CI/CD** | GitHub Actions, GitHub Pages, Google Cloud Run |

---

## 📁 프로젝트 구조 (Project Structure)

```text
AOI-Vision-Inspection/
├── server.ts                          # Express 서버 (Gemini VLM /api/inspect & /api/dev-bridge/*, Vite 통합)
├── TEST_SCENARIO.md                   # E2E 관통테스트 10단계 시나리오 명세서
├── test-dataset/
│   ├── defect-knowledge-seed.json     # 표준 결함 지식 시드 데이터 (10건)
│   └── inspection-history-seed.json   # 검사 이력 및 파레토 분석 시드 데이터 (20건)
├── src/
│   ├── App.tsx                        # 메인 애플리케이션 및 상태 통합
│   ├── types.ts                       # MasterItem, InspectionHistory, DefectRecord 등 타입 정의
│   ├── data/
│   │   └── testDataset.ts             # 골든 마스터 및 SVG 가상 결함 생성기
│   ├── components/
│   │   ├── LeftPanel.tsx              # 카메라 제어, 듀얼 줌, 골든 마스터 & ROI 설정
│   │   ├── CenterPanel.tsx            # 실시간 비전 검사, 감도 프리셋 & 결과 오버레이
│   │   ├── RightPanel.tsx             # 검사 이력, 트렌드 차트 & 통계 패널
│   │   ├── DefectParetoModal.tsx      # 파레토(80/20) 복합 결함 분석 대시보드
│   │   ├── DefectFeedbackModal.tsx    # 실시간 결함 스냅샷 피드백 등록 모달
│   │   ├── DefectKnowledgeBaseModal.tsx # 불량 지식베이스 관리 & 1-클릭 테스트 데이터 로더
│   │   ├── SmartphoneBridgeModal.tsx  # 스마트폰 무선 비전 브리지 연결 모달
│   │   ├── SimilarityTrendChart.tsx   # 유사도 추이 실시간 차트
│   │   ├── HistoryLogItem.tsx         # 검사 이력 항목 및 결함 툴팁
│   │   ├── MobileDevNode.tsx          # 모바일 무선 노드 카메라/바코드 송신 화면
│   │   └── Modals.tsx                 # 마스터 저장 등 공통 모달
│   └── utils/
│       ├── audioAlert.ts              # Web Audio API 0ms OK/NG 사운드 합성기
│       ├── barcodeScanner.ts          # BarcodeDetector Web API 스캐너
│       ├── defectLearner.ts           # Active Learning Few-Shot 프롬프트 빌더
│       ├── qrCode.ts                  # QR 코드 생성 유틸리티
│       └── standaloneExporter.ts      # 단독 실행형 HTML 내보내기 유틸리티
├── package.json
└── vite.config.ts
```

---

## 🚀 시작하기 (로컬 개발 및 실행)

### 1. 설치 및 환경 변수 설정

```bash
git clone https://github.com/greeme99/AOI-Vision-Inspection.git
cd AOI-Vision-Inspection
npm install
```

`.env.example`을 참고하여 `.env` 파일을 생성합니다.

```env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
APP_URL="http://localhost:3000"
```

### 2. 실행 및 빌드 스크립트

| 명령어 | 설명 |
| :--- | :--- |
| `npm run dev` | Express + Vite 미들웨어 개발 서버 실행 (`http://localhost:3000`) |
| `npm run build` | 프론트엔드(`vite build`) 및 백엔드(`dist/server.cjs`) 프로덕션 빌드 |
| `npm start` | 프로덕션 서버 실행 (`node dist/server.cjs`) |
| `npm run lint` | TypeScript 타입 검사 (`tsc --noEmit`) |
| `npm test` | 단위 테스트 (`node --test`, 판정·집계·플레이북 수치) |

### 3. 주요 API 엔드포인트 (`server.ts`)

| 메서드 & 경로 | 설명 |
| :--- | :--- |
| `POST /api/inspect` | Base64 캡처 이미지를 `gemini-3.5-flash` VLM으로 검사하여 JSON 판정 결과(`OK`/`NG`, `reason`, `confidence`, `defects`) 반환 |
| `GET /api/dev-bridge/session` | 스마트폰 무선 브리지 세션 생성 및 상태 조회 |
| `POST /api/dev-bridge/push` | 모바일 노드에서 서버로 카메라 프레임 및 인식 바코드 전송 |
| `GET /api/dev-bridge/pull` | PC 검사 화면에서 최신 모바일 프레임 및 바코드 수신 |
| `POST /api/dev-bridge/clear-barcode` | 소비 완료된 바코드 상태 초기화 |

---

## 📜 버전 및 배포 이력 (Changelog & Version History)

### 📌 `v1.5.0` — 2026-12-24 (Current Release)
- **E2E 점검 보완** (`docs/E2E_시나리오북.md`): 국부 결함이 있으면 NG, VLM 미연결 시 CV 판정 유지, 검사 루프 정지 수정, 깨끗한 화면으로 마스터 등록, 통계·파레토·AI 학습 반영률·새로고침 유지·QR 링크 수정, 불량 유형을 PCB 시나리오 이름과 통일, HTML 내보내기에서 API 키 제외.
- **데모 샘플 보드** 8장으로 카메라 없이 검사 흐름 체험.
- **현장 적용 플레이북 Playbook-01** 사례 8건, 상단 메뉴 등록.
- **CI**(타입 검사·단위 테스트·빌드·브라우저 E2E)와 GitHub Pages 자동 배포.

### 📌 `v1.4.1` — 2026-08-20
- **앱 기능 관통테스트(E2E) 시나리오 명세서 (`TEST_SCENARIO.md`)** 공식 제정.
- **시나리오 참조 데이터셋 구축**:
  - `test-dataset/defect-knowledge-seed.json` (10건의 표준 결함 레코드)
  - `test-dataset/inspection-history-seed.json` (20건의 검사 및 파레토 분석 데이터)
  - `src/data/testDataset.ts` (골든 마스터 및 SVG 가상 결함 생성기)
- **지식베이스 모달 UI 연동**: `[🧪 시나리오 테스트 데이터셋 로드]` 1-클릭 원스톱 검증 버튼 구현.

### 📌 `v1.4.0` — 2026-08-20
- **앱 명칭 변경 및 브랜드 일원화**: `Smart VLM-AOI Vision System` → `AOI-Vision Inspection` 으로 공식 명칭 확정.
- **GitHub 저장소 리네이밍**: `greeme99/AX-AOI` → `greeme99/AOI-Vision-Inspection` 으로 변경 및 원격 URL 동기화.
- **GitHub Pages 상용 배포 체계 구축**: `gh-pages` 브랜치 자동 빌드 및 상대 경로(`base: './'`) 최적화 적용.
- **README.md 문서화**: 개발 이력, 버전 릴리스 로그, 아키텍처 및 업데이트 가이드 공식 작성.

### 📌 `v1.3.0` — 2026-08-19
- **파레토 80/20 결함 분석 대시보드 (`DefectParetoModal`)** 추가.
- **Web Audio API 오디오 알람 엔진 (`audioAlert.ts`)** 구축 (0ms 지연의 OK/NG 합성음).
- **실시간 결함 스냅샷 피드백 모달 (`DefectFeedbackModal`)** 구현.
- **불량 지식베이스 및 Active Learning 파이프라인 (`DefectKnowledgeBaseModal`, `defectLearner.ts`)** 통합.
- **검사 감도 프리셋 튜너 (`CenterPanel`)** 및 **카메라 줌 컨트롤러 (`LeftPanel`)** 고도화.

### 📌 `v1.2.0` — 2026-08-18
- **스마트폰 무선 비전 브리지 (`SmartphoneBridgeModal`)** 모듈 개발.
- **바코드/QR 리더기 연동 (`barcodeScanner.ts`, `qrCode.ts`)** 및 시리얼 자동 매핑.
- **검사 히스토리 로깅 & 플로팅 결함 툴팁 (`HistoryLogItem`)** UI 개선.

### 📌 `v1.1.0` — 2026-08-10
- 패치 기반 개발 구조(Patch-based Development) 채택 및 모듈 분리 리팩토링.
- 유사도 트렌드 실시간 시각화 차트 (`SimilarityTrendChart`) 추가.
- 단독 실행형 HTML 내보내기 도구 (`standaloneExporter.ts`) 지원.

### 📌 `v1.0.0` — 2026-07-08
- AOI-Vision Inspection 프로젝트 초기 설계 및 프로토타입 릴리스.
- 실시간 웹캠 비디오 스트림 캡처 및 기준 이미지(Golden Sample) 대비 비전 검사 알고리즘 구현.

---

## 🔄 지속적 업데이트 및 유지관리 규칙 (Maintenance Rules)

수정사항이나 신규 기능이 추가될 경우 다음과 같은 절차에 따라 README 및 원격 배포를 갱신합니다:

1. **Changelog 기록**: 신규 기능 추가 또는 버그 수정 시 `README.md`의 **버전 및 배포 이력** 섹션에 신규 버전 번호와 수정 내역을 즉시 기록합니다.
2. **Git Commit & Push**: 메인 소스코드 변경분을 `main` 브랜치에 커밋 및 원격 푸시합니다.
3. **GitHub Pages 배포 동기화**: `npm run build` 후 최신 정적 빌드본을 `gh-pages` 브랜치에 반영하여 배포 웹 URL([https://greeme99.github.io/AOI-Vision-Inspection/](https://greeme99.github.io/AOI-Vision-Inspection/))에 실시간 적용합니다.
