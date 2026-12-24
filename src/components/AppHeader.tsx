import React, { useState } from "react";
import { Cpu, Smartphone, Database, BarChart3, Volume2, VolumeX, HelpCircle, Settings, Download, Moon, Sun } from "lucide-react";
import type { ThemeStyles } from "../types";

// 상단 헤더: [제품명·지금의 입력/조건] · [주 메뉴(고정)] · [상태·보조]
// 산업용 HMI 관례(ISA-101)대로 헤더에는 고정 메뉴와 상태·경보만 두고, 개인 설정은 ⚙ 안으로 모은다.
// 색은 상태가 비정상일 때만 쓴다(빨강은 판정 NG 전용이라 메뉴에는 쓰지 않는다).

type ActiveView = "inspect" | "pareto" | "knowledge";

interface AppHeaderProps {
  theme: "dark" | "light";
  t: ThemeStyles;
  activeView: ActiveView;
  inputLabel: string;
  presetText: string;
  modeText: string;
  engine: { tone: "ok" | "wait"; text: string; detail: string };
  defectCount: number;
  unclassified: number;
  isSoundAlertEnabled: boolean;
  phoneConnected: boolean;
  phoneDeviceName: string;
  onOpenPareto: () => void;
  onOpenKnowledge: () => void;
  onOpenPlaybook: () => void;
  onToggleSound: () => void;
  onOpenPhone: () => void;
  onThemeChange: (theme: "dark" | "light") => void;
  onExportHtml: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  theme, t, activeView, inputLabel, presetText, modeText, engine, defectCount, unclassified,
  isSoundAlertEnabled, phoneConnected, phoneDeviceName,
  onOpenPareto, onOpenKnowledge, onOpenPlaybook, onToggleSound, onOpenPhone, onThemeChange, onExportHtml,
}) => {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const light = theme === "light";

  const navBtn = (active: boolean) =>
    `flex items-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-bold transition cursor-pointer border ${
      active
        ? "bg-blue-600 border-blue-600 text-white"
        : light
          ? "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
          : "bg-white/5 border-white/10 text-slate-200 hover:bg-white/10"
    }`;
  const iconBtn = `p-2 rounded-lg border transition cursor-pointer ${
    light ? "bg-white border-slate-300 text-slate-600 hover:bg-slate-100" : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
  }`;
  const menuItem = `w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-left transition cursor-pointer ${
    light ? "text-slate-700 hover:bg-slate-100" : "text-slate-200 hover:bg-white/10"
  }`;

  return (
    <header
      className={`flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-2.5 px-4 lg:px-6 shrink-0 transition-all ${t.headerBg}`}
    >
      {/* 1구역: 제품명 + 지금 무엇으로, 어떤 조건으로 검사 중인지 */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-md flex items-center justify-center shrink-0">
          <Cpu className="w-5 h-5 text-white" />
        </div>
        <div className="min-w-0">
          <h1 className={`text-sm font-bold tracking-tight whitespace-nowrap ${light ? "text-slate-800" : "text-slate-100"}`}>
            AOI-Vision Inspection
          </h1>
          <p data-testid="header-context" className={`text-[11px] whitespace-nowrap ${t.headerDesc}`}>
            {inputLabel} · {presetText} · <span data-testid="run-mode" className={modeText.startsWith("운영") ? "font-bold text-emerald-500" : ""}>{modeText}</span>
          </p>
        </div>
      </div>

      {/* 2구역: 주 메뉴(위치 고정, 지금 연 화면 강조) */}
      <nav aria-label="주 메뉴" className="flex items-center gap-2 order-3 w-full justify-center lg:order-none lg:w-auto">
        <button
          onClick={onOpenPareto}
          aria-pressed={activeView === "pareto"}
          title="결함 유형별 파레토 분석 (80/20)"
          className={navBtn(activeView === "pareto")}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>파레토 분석</span>
        </button>
        <button
          onClick={onOpenKnowledge}
          aria-pressed={activeView === "knowledge"}
          title={unclassified > 0 ? `불량유형 DB ${defectCount}건 · 확인 필요 ${unclassified}건` : `불량유형 DB ${defectCount}건`}
          className={navBtn(activeView === "knowledge")}
        >
          <Database className="w-3.5 h-3.5" />
          <span>불량 DB·학습 ({defectCount})</span>
          {unclassified > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-black text-[10px] font-bold" aria-label={`확인 필요 ${unclassified}건`}>
              확인 {unclassified}
            </span>
          )}
        </button>
      </nav>

      {/* 3구역: 상태(항상 보임) + 경보음 + 가이드 + 설정 */}
      <div className="flex items-center gap-2 ml-auto lg:ml-0">
        <span
          data-testid="engine-status"
          title={engine.detail}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-mono whitespace-nowrap ${
            light ? "bg-slate-50 border-slate-200 text-slate-600" : "bg-white/5 border-white/10 text-slate-300"
          }`}
        >
          <span className={`w-2 h-2 rounded-full ${engine.tone === "ok" ? "bg-emerald-400" : "bg-amber-400 animate-pulse"}`} />
          {engine.text}
        </span>

        {phoneConnected && (
          <button onClick={onOpenPhone} title="스마트폰 연결 상태" className={`${iconBtn} flex items-center gap-1 text-[11px] font-bold text-emerald-500`}>
            <Smartphone className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{phoneDeviceName || "스마트폰"} 연결됨</span>
          </button>
        )}

        <button
          onClick={onToggleSound}
          aria-label={isSoundAlertEnabled ? "판정음 켜짐 (누르면 음소거)" : "판정음 꺼짐 (누르면 켜기)"}
          title={isSoundAlertEnabled ? "판정음 켜짐 (OK/NG 비프음)" : "판정음 꺼짐"}
          className={iconBtn}
        >
          {isSoundAlertEnabled ? <Volume2 className="w-4 h-4 text-emerald-500" /> : <VolumeX className="w-4 h-4" />}
        </button>

        <button onClick={onOpenPlaybook} title="현장 적용 플레이북" className={`${iconBtn} flex items-center gap-1 text-xs font-bold`}>
          <HelpCircle className="w-4 h-4" />
          <span>가이드</span>
        </button>

        <div className="relative">
          <button
            onClick={() => setSettingsOpen((v) => !v)}
            aria-label="환경 설정"
            aria-expanded={settingsOpen}
            className={iconBtn}
          >
            <Settings className="w-4 h-4" />
          </button>
          {settingsOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setSettingsOpen(false)} />
              <div
                role="menu"
                className={`absolute right-0 mt-2 w-56 p-2 rounded-xl border shadow-xl z-40 ${
                  light ? "bg-white border-slate-200" : "bg-[#151522] border-white/10"
                }`}
              >
                <div className={`px-3 pt-1 pb-2 text-[10px] font-bold ${t.subtext}`}>화면 모드</div>
                <div className="flex gap-1 px-2 pb-2">
                  <button
                    role="menuitemradio"
                    aria-checked={theme === "dark"}
                    onClick={() => onThemeChange("dark")}
                    className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-md text-[11px] font-bold cursor-pointer ${
                      theme === "dark" ? "bg-blue-600 text-white" : light ? "bg-slate-100 text-slate-600" : "bg-white/5 text-slate-300"
                    }`}
                  >
                    <Moon className="w-3 h-3" /> 어둠(다크)
                  </button>
                  <button
                    role="menuitemradio"
                    aria-checked={theme === "light"}
                    onClick={() => onThemeChange("light")}
                    className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-md text-[11px] font-bold cursor-pointer ${
                      theme === "light" ? "bg-blue-600 text-white" : "bg-white/5 text-slate-300"
                    }`}
                  >
                    <Sun className="w-3 h-3" /> 밝음(라이트)
                  </button>
                </div>
                <div className={`my-1 border-t ${light ? "border-slate-200" : "border-white/10"}`} />
                <button role="menuitem" className={menuItem} onClick={() => { setSettingsOpen(false); onExportHtml(); }}>
                  <Download className="w-3.5 h-3.5" /> 독립형 HTML 추출 (로컬 PC용)
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
