import React from "react";
import { Cpu, Key, FileSpreadsheet, Download } from "lucide-react";
import type { StationTab } from "../utils/layoutNav";
import { InspectionHistory, ThemeStyles } from "../types";
import { SimilarityTrendChart } from "./SimilarityTrendChart";
import { HistoryLogItem } from "./HistoryLogItem";
import { liveVerdict } from "../utils/liveVerdict";

interface RightPanelProps {
  theme: "dark" | "light";
  t: ThemeStyles;
  isInspecting: boolean;
  continuousOkFrames: number;
  lastFrameOk: boolean | null;
  simHistory: number[];
  vlmEnabled: boolean;
  setVlmEnabled: (v: boolean) => void;
  showApiKeyInput: boolean;
  setShowApiKeyInput: (v: boolean) => void;
  vlmApiKey: string;
  setVlmApiKey: (v: string) => void;
  vlmPrompt: string;
  setVlmPrompt: (v: string) => void;
  vlmReport: string;
  isVlmProcessing: boolean;
  defectCount: number;
  stats: { total: number; ok: number; ng: number };
  passThreshold: number;
  historyList: InspectionHistory[];
  triggerExportExcel: () => void;
  /** 판정 스테이션 탭: 판정 / 추이 / AI 검사 */
  tab: StationTab;
  onTabChange: (tab: StationTab) => void;
  selectedMasterName: string;
}

export const RightPanel: React.FC<RightPanelProps> = ({
  theme,
  t,
  isInspecting,
  continuousOkFrames,
  lastFrameOk,
  simHistory,
  vlmEnabled,
  setVlmEnabled,
  showApiKeyInput,
  setShowApiKeyInput,
  vlmApiKey,
  setVlmApiKey,
  vlmPrompt,
  setVlmPrompt,
  vlmReport,
  isVlmProcessing,
  defectCount,
  stats,
  passThreshold,
  historyList,
  triggerExportExcel,
  tab,
  onTabChange,
  selectedMasterName,
}) => {
  const verdict = liveVerdict(isInspecting, lastFrameOk, continuousOkFrames);
  const light = theme === "light";
  const tabs: Array<{ id: StationTab; label: string }> = [
    { id: "judge", label: "판정" },
    { id: "trend", label: "추이" },
    { id: "ai", label: "AI 검사" },
  ];
  const panel = (id: StationTab) => `${tab === id ? "flex" : "hidden"} flex-col gap-4`;
  return (
    <aside
      aria-label="판정 스테이션"
      className={`w-full lg:w-[340px] 2xl:w-[400px] flex flex-col shrink-0 lg:min-h-0 transition-all ${t.panelBg}`}
      style={{ borderLeftWidth: "1px", borderColor: light ? "#cbd5e1" : "#191926" }}
    >
      {/* 머리: 제목 · NG 건수 · 기준 마스터와 컷오프 */}
      <div className="px-4 pt-4 pb-2 space-y-1 shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-blue-500" />
          <h2 className={`text-sm font-bold ${light ? "text-slate-800" : "text-slate-100"}`}>판정 스테이션</h2>
          <span data-testid="station-ng" className={`ml-auto text-[11px] font-mono font-bold px-2 py-1 rounded-md ${
            light ? "bg-red-50 text-red-700" : "bg-red-500/10 text-red-400"
          }`}>
            NG {stats.ng}건
          </span>
        </div>
        <p className={`text-[11px] ${t.subtext}`}>
          기준: <b className={light ? "text-slate-800" : "text-slate-200"}>{selectedMasterName || "미선택"}</b> · 컷오프 {passThreshold}%
        </p>
      </div>

      <div role="tablist" aria-label="판정 스테이션 보기" className={`flex px-2 border-b shrink-0 ${light ? "border-slate-200" : "border-[#212130]"}`}>
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            role="tab"
            id={`station-tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`station-panel-${id}`}
            onClick={() => onTabChange(id)}
            className={`flex-1 py-2.5 text-xs font-bold border-b-2 -mb-px cursor-pointer transition ${
              tab === id
                ? "border-blue-500 text-blue-500"
                : `border-transparent ${light ? "text-slate-500 hover:text-slate-800" : "text-slate-400 hover:text-slate-200"}`
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex-1 p-4 lg:overflow-y-auto lg:min-h-0">
        {/* 판정: 현재 판정 · AI 리포트 · 실시간 로그 */}
        <div role="tabpanel" id="station-panel-judge" aria-labelledby="station-tab-judge" className={`${panel("judge")} min-h-full`}>
          {/* LED 계기판 */}
          <div id="pb-verdict" className="space-y-2">
            <h3 className={`text-xs font-bold tracking-wider uppercase ${t.subtext}`}>인스펙션 계기판</h3>
        
            <div className="grid grid-cols-2 gap-3">
              {/* 대형 LED */}
              <div className={`p-4 rounded-2xl flex flex-col items-center justify-center border text-center transition-all ${
                verdict.tone === "idle" ? (theme === "light" ? "bg-slate-50 border-slate-200 text-slate-400" : "bg-[#11111a] border-[#212130] text-[#7c7c8c]") :
                verdict.tone === "ok" ? "bg-[#0b2416] border-emerald-500/30 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.15)]" :
                verdict.tone === "pending" ? "bg-[#241d0b] border-amber-500/30 text-amber-400" :
                "bg-[#251010] border-red-500/30 text-red-500 shadow-[0_0_15px_rgba(239,68,68,0.15)]"
              }`}>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#8e8e9f]">현재 판정</span>
                <span className="text-xl font-bold mt-1.5 font-mono">
                  {verdict.label}
                </span>
              </div>

              {/* 매치 스코어 보드 */}
              <div className={`p-4 rounded-2xl flex flex-col items-center justify-center transition-all ${t.cardBg}`}>
                <span className={`text-[10px] font-mono tracking-widest uppercase ${t.subtext}`}>CV 픽셀 유사도</span>
                <span className={`text-2xl font-bold mt-1 font-mono ${
                  continuousOkFrames >= 20 ? "text-emerald-400" : "text-amber-500"
                }`}>
                  {isInspecting && lastFrameOk === null ? "—" : isInspecting && simHistory.length > 0 ? `${simHistory[simHistory.length - 1]}%` : "0%"}
                </span>
              </div>
            </div>
          </div>

          {/* AI 정밀 분석 리포트 (설정은 "AI 검사" 탭) */}
          {vlmReport && (
            <div className={`p-2.5 rounded-lg border text-xs leading-relaxed transition-all ${
              theme === 'light' ? 'bg-white border-indigo-100 text-slate-800' :
              'bg-[#0b0c10] border-purple-500/10 text-[#c0a8cf]'
            }`}>
              <div className="text-[10px] text-purple-400 font-bold mb-1">AI 정밀 분석 리포트:</div>
              <p className="font-sans text-[11px] font-medium">{vlmReport}</p>
              {defectCount > 0 && (
                <div className="text-[10px] text-yellow-400 font-mono mt-1">
                  ⚠️ 하드웨어 분석기 기준 결함 지점 {defectCount}개 히트맵 마운트.
                </div>
              )}
            </div>
          )}

          {/* 역사적 기록 로그 보드 */}
          <div id="pb-log" className={`flex-1 min-h-[240px] flex flex-col border rounded-2xl overflow-hidden transition-all ${t.logBg}`} style={{ borderColor: theme === "light" ? "#cbd5e1" : "#212130" }}>
            <div className={`py-2 px-3.5 border-b flex justify-between items-center shrink-0 transition-all ${
              theme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-[#151522] border-[#212130]'
            }`}>
              <span className={`text-xs font-bold ${t.subtext}`}>실시간 로그 ({historyList.length})</span>
              <div className="flex gap-2">
                <button onClick={triggerExportExcel} className="text-[#3b82f6] hover:underline text-[11px] font-mono flex items-center gap-0.5 cursor-pointer">
                  <FileSpreadsheet className="w-3 h-3" /> 엑셀출력
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto font-mono text-[11px] p-2 space-y-2" style={{ borderColor: theme === "light" ? "#f1f5f9" : "#1e1e2d" }}>
              {historyList.length === 0 ? (
                <div className={`h-full flex items-center justify-center text-center p-4 ${t.subtext}`}>
                  대기중...<br />제품 검사 시 기동 로그가 자동 누계됩니다.
                </div>
              ) : (
                historyList.map(item => (
                  <HistoryLogItem
                    key={item.id}
                    item={item}
                    theme={theme}
                    t={t}
                  />
                ))
              )}
            </div>
          </div>
        </div>

        {/* 추이: 누적 공정 모니터링 · 최근 10회 유사도 */}
        <div role="tabpanel" id="station-panel-trend" aria-labelledby="station-tab-trend" className={panel("trend")}>
          {/* 누적 OK, NG 통량 및 수율 */}
          <div className={`p-4 rounded-2xl relative space-y-3 shrink-0 transition-all ${t.cardBg}`}>
            <h3 className={`text-xs font-bold tracking-wider uppercase ${t.subtext}`}>누적 공정 모니터링</h3>
            <div className="grid grid-cols-4 gap-2 font-mono text-center">
              <div className={`p-2 rounded-xl border ${
                theme === 'light' ? 'bg-slate-50 border-slate-200 text-slate-700' :
                'bg-[#151522] border-transparent text-white'
              }`}>
                <div className="text-[9px] opacity-70">TOTAL</div>
                <div className="text-sm font-bold mt-1">{stats.total}</div>
              </div>
              <div className={`p-2 rounded-xl text-emerald-400 border ${
                theme === 'light' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' :
                'bg-[#0e2217] border-transparent'
              }`}>
                <div className="text-[9px] opacity-80">OK</div>
                <div className="text-sm font-bold mt-1">{stats.ok}</div>
              </div>
              <div className={`p-2 rounded-xl text-red-400 border ${
                theme === 'light' ? 'bg-red-50 border-red-200 text-red-700' :
                'bg-[#241313] border-transparent'
              }`}>
                <div className="text-[9px] opacity-80">NG</div>
                <div className="text-sm font-bold mt-1">{stats.ng}</div>
              </div>
              <div className={`p-2 rounded-xl text-blue-400 border ${
                theme === 'light' ? 'bg-sky-50 border-sky-200 text-sky-800' :
                'bg-[#121c25] border-transparent'
              }`}>
                <div className="text-[9px] opacity-80">수율</div>
                <div className="text-sm font-bold mt-1">
                  {stats.total > 0 ? `${Math.round((stats.ok / stats.total) * 100)}%` : "0%"}
                </div>
              </div>
            </div>
          </div>

          {/* 최근 10회 검사 유사도 추이 Line Chart */}
          <SimilarityTrendChart
            historyList={historyList}
            passThreshold={passThreshold}
            theme={theme}
            t={t}
          />

        </div>

        {/* AI 검사: Gemini VLM 사용 · API Key · 인코더 프롬프트 */}
        <div role="tabpanel" id="station-panel-ai" aria-labelledby="station-tab-ai" className={panel("ai")}>
          {/* VLM AI 인시던트 피아차 */}
          <div id="pb-vlm" className={`p-3 border rounded-xl space-y-2 relative overflow-hidden shrink-0 transition-all ${
            theme === 'light' ? 'bg-indigo-50/40 border-indigo-200/50' : 'bg-[#110e1a] border-[#d946ef]/20'
          }`}>
            <div className="absolute right-2 top-2">
              <Cpu className={`w-4 h-4 text-purple-400 ${isVlmProcessing ? "animate-spin" : ""}`} />
            </div>
        
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1.5 text-xs font-bold text-purple-300 cursor-pointer select-none">
                <input 
                  type="checkbox" 
                  checked={vlmEnabled} 
                  onChange={(e) => setVlmEnabled(e.target.checked)}
                  className="rounded bg-[#0c0c14] border-purple-500/50 text-purple-500 focus:ring-0 w-3.5 h-3.5 cursor-pointer" 
                />
                🧠 Gemini VLM 지능형 이중 검사
              </label>
          
              <button onClick={() => setShowApiKeyInput(!showApiKeyInput)} className="text-[#8e8e9f] hover:text-white p-0.5 cursor-pointer">
                <Key className="w-3.5 h-3.5" />
              </button>
            </div>

            {showApiKeyInput && (
              <div className="p-2 bg-[#0e0c14] rounded border border-purple-500/20 space-y-1 animate-fadeIn">
                <span className="text-[9px] text-[#8a8aa3] font-mono">로컬 Standalone 실 구성을 위한 Gemini API Key 지정</span>
                <input 
                  type="password" 
                  placeholder="AI Studio 비밀 스토어 키가 존재할 시 비워두세요" 
                  value={vlmApiKey}
                  onChange={(e) => setVlmApiKey(e.target.value)}
                  className={`w-full text-xs font-mono rounded p-1.5 focus:outline-none transition-all ${t.inputBg}`}
                />
              </div>
            )}

            <div className="space-y-1">
              <span className="text-[10px] text-purple-400 font-bold">인코더 프롬프트:</span>
              <textarea 
                rows={2} 
                value={vlmPrompt}
                onChange={(e) => setVlmPrompt(e.target.value)}
                className={`w-full text-xs rounded-lg p-2 focus:outline-none transition-all ${
                  theme === 'light' ? 'bg-white border border-indigo-200 text-slate-800' :
                  'bg-[#0c0c12]/80 border border-purple-500/10 text-slate-100'
                }`}
              />
            </div>

          </div>

        </div>
      </div>
    </aside>
  );
};
