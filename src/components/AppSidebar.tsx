import React from "react";
import { BridgeState, bridgeBadge } from "../utils/bridgeStatus";
import {
  Cpu, ScanLine, Radio, Layers, SlidersHorizontal, Database, BarChart3, Sparkles, BookOpen, FileSpreadsheet, Download, Smartphone,
} from "lucide-react";
import type { DrawerId } from "../utils/layoutNav";

// 왼쪽 사이드바: 검사 / 분석·학습 / 가이드·보고 3묶음.
// 1536px 미만에서는 아이콘 줄로 접히고(이름은 툴팁·aria-label), 1024px 미만에서는 화면 위 가로 줄이 된다.

interface AppSidebarProps {
  theme: "dark" | "light";
  openDrawer: DrawerId | null;
  onToggleDrawer: (d: DrawerId) => void;
  onCloseDrawers: () => void;
  inputShort: string;
  masterCount: number;
  settingsLocked: boolean;
  defectCount: number;
  unclassified: number;
  activeView: "inspect" | "pareto" | "knowledge";
  onOpenKnowledge: () => void;
  onOpenPareto: () => void;
  onOpenVlm: () => void;
  onOpenPlaybook: () => void;
  onExportExcel: () => void;
  onExportHtml: () => void;
  phoneConnected: boolean;
  bridgeState: BridgeState;
  phoneDeviceName: string;
  onOpenPhone: () => void;
}

export const AppSidebar: React.FC<AppSidebarProps> = ({
  theme, openDrawer, onToggleDrawer, onCloseDrawers, inputShort, masterCount, settingsLocked,
  defectCount, unclassified, activeView, onOpenKnowledge, onOpenPareto, onOpenVlm, onOpenPlaybook,
  onExportExcel, onExportHtml, phoneConnected, bridgeState, phoneDeviceName, onOpenPhone,
}) => {
  const light = theme === "light";
  const item = (active: boolean) =>
    `flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] text-left whitespace-nowrap transition cursor-pointer lg:w-full ${
      active
        ? light ? "bg-blue-50 text-blue-700 font-bold" : "bg-blue-500/15 text-blue-300 font-bold"
        : light ? "text-slate-700 hover:bg-slate-100" : "text-slate-300 hover:bg-white/5"
    }`;
  const label = "lg:hidden 2xl:inline";
  const sub = `ml-auto text-[11px] ${light ? "text-slate-500" : "text-slate-400"} hidden 2xl:inline`;
  const group = `px-2.5 pb-1 text-[11px] font-bold tracking-wider ${light ? "text-slate-500" : "text-slate-400"} hidden 2xl:block`;
  const divider = `hidden lg:block 2xl:hidden my-1 border-t ${light ? "border-slate-200" : "border-white/10"}`;

  return (
    <nav
      aria-label="주 메뉴"
      className={`shrink-0 flex lg:flex-col gap-1 lg:gap-4 p-2 lg:p-3 overflow-x-auto lg:overflow-x-visible lg:overflow-y-auto border-b lg:border-b-0 lg:border-r lg:w-16 2xl:w-56 transition-all ${
        light ? "bg-white border-slate-200" : "bg-[#0c0c14] border-[#191926]"
      }`}
    >
      <div className="hidden lg:flex items-center gap-2.5 px-1 pb-3 border-b border-slate-500/20">
        <div className="w-9 h-9 shrink-0 rounded-xl bg-blue-600 flex items-center justify-center">
          <Cpu className="w-5 h-5 text-white" />
        </div>
        <div className="hidden 2xl:block leading-tight">
          <div className={`text-sm font-bold ${light ? "text-slate-900" : "text-slate-100"}`}>AOI-Vision</div>
          <div className="text-xs font-semibold text-blue-500">Inspection</div>
        </div>
      </div>

      <div className="flex lg:flex-col gap-0.5">
        <div className={group}>검사</div>
        <button onClick={onCloseDrawers} aria-current={openDrawer === null && activeView === "inspect" ? "page" : undefined} aria-label="검사 캔버스" title="검사 캔버스" className={item(openDrawer === null && activeView === "inspect")}>
          <ScanLine className="w-4 h-4 shrink-0" /><span className={label}>검사 캔버스</span>
        </button>
        <button onClick={() => onToggleDrawer("input")} aria-expanded={openDrawer === "input"} aria-label="입력 소스" title={`입력 소스 · ${inputShort}`} className={item(openDrawer === "input")}>
          <Radio className="w-4 h-4 shrink-0" /><span className={label}>입력 소스</span><span className={sub}>{inputShort}</span>
        </button>
        <button onClick={() => onToggleDrawer("master")} aria-expanded={openDrawer === "master"} aria-label="기준 마스터" title={`기준 마스터 · ${masterCount}대`} className={item(openDrawer === "master")}>
          <Layers className="w-4 h-4 shrink-0" /><span className={label}>기준 마스터</span><span className={sub}>{masterCount}대</span>
        </button>
        <button onClick={() => onToggleDrawer("recipe")} aria-expanded={openDrawer === "recipe"} aria-label="감도·ROI 레시피" title={settingsLocked ? "감도·ROI 레시피 · 검사 중 잠김" : "감도·ROI 레시피"} className={item(openDrawer === "recipe")}>
          <SlidersHorizontal className="w-4 h-4 shrink-0" /><span className={label}>감도·ROI 레시피</span>
          {settingsLocked && <span className={`ml-auto text-[11px] font-bold hidden 2xl:inline ${light ? "text-amber-700" : "text-amber-400"}`}>잠김</span>}
        </button>
      </div>
      <div className={divider} />

      <div className="flex lg:flex-col gap-0.5">
        <div className={group}>분석·학습</div>
        <button
          onClick={onOpenKnowledge}
          aria-pressed={activeView === "knowledge"}
          aria-label={unclassified > 0 ? `불량 DB·학습 (${defectCount}) 확인 ${unclassified}` : `불량 DB·학습 (${defectCount})`}
          title={unclassified > 0 ? `불량유형 DB ${defectCount}건 · 확인 필요 ${unclassified}건` : `불량유형 DB ${defectCount}건`}
          className={`${item(activeView === "knowledge")} relative`}
        >
          <Database className="w-4 h-4 shrink-0" /><span className={label}>불량 DB·학습 ({defectCount})</span>
          {unclassified > 0 && (
            <>
              {/* 아이콘 줄(1024~1535px)에서는 아이콘을 가리지 않게 숫자만 모서리에 */}
              <span className="hidden lg:block 2xl:hidden absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-black text-[9px] font-bold leading-4 text-center">
                {unclassified}
              </span>
              <span className="ml-auto px-1.5 py-0.5 rounded-full bg-amber-500 text-black text-[10px] font-bold lg:hidden 2xl:inline">
                확인 {unclassified}
              </span>
            </>
          )}
        </button>
        <button onClick={onOpenPareto} aria-pressed={activeView === "pareto"} aria-label="파레토 분석" title="결함 유형별 파레토 분석 (80/20)" className={item(activeView === "pareto")}>
          <BarChart3 className="w-4 h-4 shrink-0" /><span className={label}>파레토 분석</span>
        </button>
        <button onClick={onOpenVlm} aria-label="Gemini VLM 설정" title="Gemini VLM 지능형 이중 검사 설정" className={item(false)}>
          <Sparkles className="w-4 h-4 shrink-0" /><span className={label}>Gemini VLM 설정</span>
        </button>
      </div>
      <div className={divider} />

      <div className="flex lg:flex-col gap-0.5">
        <div className={group}>가이드·보고</div>
        <button onClick={onOpenPlaybook} aria-label="Playbook 가이드" title="현장 적용 플레이북" className={item(false)}>
          <BookOpen className="w-4 h-4 shrink-0" /><span className={label}>Playbook 가이드</span>
        </button>
        <button onClick={onExportExcel} aria-label="엑셀 출력" title="검사 이력 엑셀 출력" className={item(false)}>
          <FileSpreadsheet className="w-4 h-4 shrink-0" /><span className={label}>엑셀 출력</span>
        </button>
        <button onClick={onExportHtml} aria-label="독립형 HTML 추출 (로컬 PC용)" title="독립형 HTML 추출 (로컬 PC용)" className={item(false)}>
          <Download className="w-4 h-4 shrink-0" /><span className={label}>독립형 HTML 추출</span>
        </button>
      </div>

      <button
        onClick={onOpenPhone}
        aria-label={`스마트폰 무선 브릿지: ${bridgeBadge(bridgeState, phoneConnected, phoneDeviceName)}`}
        title="스마트폰 무선 브릿지"
        className={`hidden lg:flex lg:mt-auto items-center gap-2 p-2.5 rounded-xl border text-left text-xs cursor-pointer ${
          light ? "border-slate-200 text-slate-600 hover:bg-slate-50" : "border-white/10 text-slate-300 hover:bg-white/5"
        }`}
      >
        <Smartphone className={`w-4 h-4 shrink-0 ${phoneConnected ? "text-emerald-500" : light ? "text-amber-700" : "text-amber-400"}`} />
        <span className="hidden 2xl:block leading-tight">
          스마트폰 무선 브릿지
          <span className={`block font-bold ${phoneConnected ? "text-emerald-500" : light ? "text-amber-700" : "text-amber-400"}`}>
            {bridgeBadge(bridgeState, phoneConnected, phoneDeviceName)}
          </span>
        </span>
      </button>
    </nav>
  );
};
