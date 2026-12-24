import React, { useState } from "react";
import { Smartphone, Bell, Volume2, VolumeX, HelpCircle, Settings, Moon, Sun, ChevronDown } from "lucide-react";
import type { ThemeStyles } from "../types";

// 상단바: [화면 제목 · 지금의 입력/프리셋/모드 칩] · [상태·경보·보조]
// 주 메뉴는 왼쪽 사이드바로 옮겼다. 산업용 HMI 관례(ISA-101)대로 상단에는 상태·경보만 두고,
// 개인 설정은 ⚙ 안으로 모은다. 색은 상태가 비정상일 때만 쓴다(빨강은 판정 NG 전용).

interface AppHeaderProps {
  theme: "dark" | "light";
  t: ThemeStyles;
  inputLabel: string;
  presetText: string;
  modeText: string;
  engine: { tone: "ok" | "wait"; text: string; detail: string };
  defectCount: number;
  unclassified: number;
  isSoundAlertEnabled: boolean;
  phoneConnected: boolean;
  phoneDeviceName: string;
  onOpenKnowledge: () => void;
  onOpenInput: () => void;
  onOpenRecipe: () => void;
  onOpenPlaybook: () => void;
  onToggleSound: () => void;
  onOpenPhone: () => void;
  onThemeChange: (theme: "dark" | "light") => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  theme, t, inputLabel, presetText, modeText, engine, defectCount, unclassified,
  isSoundAlertEnabled, phoneConnected, phoneDeviceName,
  onOpenKnowledge, onOpenInput, onOpenRecipe, onOpenPlaybook, onToggleSound, onOpenPhone, onThemeChange,
}) => {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const light = theme === "light";

  const chip = `flex items-center gap-1 h-8 px-2.5 rounded-lg border text-xs font-bold whitespace-nowrap cursor-pointer transition ${
    light ? "bg-white border-slate-300 text-slate-700 hover:bg-slate-100" : "bg-white/5 border-white/10 text-slate-200 hover:bg-white/10"
  }`;
  const running = modeText.startsWith("운영");
  const iconBtn = `p-2 rounded-lg border transition cursor-pointer ${
    light ? "bg-white border-slate-300 text-slate-600 hover:bg-slate-100" : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
  }`;

  return (
    <header
      className={`flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-2.5 px-4 lg:px-6 shrink-0 transition-all ${t.headerBg}`}
    >
      {/* 1구역: 화면 제목 + 지금 무엇으로, 어떤 조건으로 검사 중인지 (누르면 해당 서랍) */}
      <div className="flex items-center gap-2 min-w-0 flex-wrap">
        <h1 className={`text-base font-bold tracking-tight whitespace-nowrap mr-1 ${light ? "text-slate-800" : "text-slate-100"}`}>
          검사 캔버스
        </h1>
        <div data-testid="header-context" className="flex items-center gap-2 flex-wrap">
          <button onClick={onOpenInput} title="입력 소스 서랍 열기" className={chip}>
            {inputLabel} <ChevronDown className="w-3 h-3" />
          </button>
          <button onClick={onOpenRecipe} title="감도·ROI 레시피 서랍 열기" className={chip}>
            {presetText} <ChevronDown className="w-3 h-3" />
          </button>
          <span
            data-testid="run-mode"
            className={`flex items-center h-8 px-2.5 rounded-lg text-xs font-bold whitespace-nowrap ${
              running
                ? light ? "bg-amber-100 text-amber-800" : "bg-amber-500/15 text-amber-300"
                : light ? "bg-slate-100 text-slate-600" : "bg-white/5 text-slate-300"
            }`}
          >
            {modeText}
          </span>
        </div>
      </div>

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
          onClick={onOpenKnowledge}
          aria-label={unclassified > 0 ? `미분류 확인 필요 ${unclassified}건` : `불량유형 DB ${defectCount}건`}
          title={unclassified > 0 ? `불량 DB 확인 필요 ${unclassified}건` : "미분류 불량 없음"}
          className={`${iconBtn} relative`}
        >
          <Bell className="w-4 h-4" />
          {unclassified > 0 && (
            <span className="absolute -top-1.5 -right-1.5 min-w-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold leading-[18px] text-center">
              {unclassified}
            </span>
          )}
        </button>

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
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
