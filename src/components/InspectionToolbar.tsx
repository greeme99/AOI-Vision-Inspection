import React from "react";
import { Play, Square } from "lucide-react";
import { liveVerdict } from "../utils/liveVerdict";

// 캔버스 바로 위 툴바: [입력 상태] · [검사 개시/중지] · [누적 KPI 요약] · [유사도 · 현재 판정 칩]
// 검사 개시 버튼을 오른쪽 패널 맨 아래에서 이곳으로 옮겼다(스크롤 없이 바로 보이게).

interface InspectionToolbarProps {
  theme: "dark" | "light";
  inputLabel: string;
  isInspecting: boolean;
  toggleInspectionState: () => void;
  stats: { total: number; ok: number; ng: number };
  lastFrameOk: boolean | null;
  continuousOkFrames: number;
  simHistory: number[];
}

export const InspectionToolbar: React.FC<InspectionToolbarProps> = ({
  theme, inputLabel, isInspecting, toggleInspectionState, stats, lastFrameOk, continuousOkFrames, simHistory,
}) => {
  const light = theme === "light";
  const verdict = liveVerdict(isInspecting, lastFrameOk, continuousOkFrames);
  const live = isInspecting && inputLabel !== "입력 없음";
  const yieldPct = stats.total > 0 ? Math.round((stats.ok / stats.total) * 100) : 0;
  const sim = isInspecting && lastFrameOk !== null && simHistory.length > 0 ? `${simHistory[simHistory.length - 1]}%` : "—";
  const sep = `hidden sm:block w-px h-6 ${light ? "bg-slate-200" : "bg-white/10"}`;
  const chipTone =
    verdict.tone === "ok" ? (light ? "bg-emerald-50 border-emerald-300 text-emerald-700" : "bg-emerald-500/10 border-emerald-500/30 text-emerald-400")
    : verdict.tone === "ng" ? (light ? "bg-red-50 border-red-300 text-red-700" : "bg-red-500/10 border-red-500/30 text-red-400")
    : verdict.tone === "pending" ? (light ? "bg-amber-50 border-amber-300 text-amber-800" : "bg-amber-500/10 border-amber-500/30 text-amber-400")
    : light ? "bg-slate-50 border-slate-200 text-slate-500" : "bg-white/5 border-white/10 text-slate-400";

  return (
    <div
      data-testid="inspection-toolbar"
      className={`flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2 rounded-xl border ${
        light ? "bg-white border-slate-200" : "bg-[#11111a] border-[#212130]"
      }`}
    >
      <span className={`flex items-center gap-1.5 text-xs font-mono font-bold tracking-wide ${
        live ? (light ? "text-emerald-700" : "text-emerald-400") : light ? "text-slate-500" : "text-slate-400"
      }`}>
        <span className={`w-2 h-2 rounded-full ${live ? "bg-emerald-500 animate-pulse" : "bg-slate-400"}`} />
        {live ? "LIVE" : "IDLE"} · {inputLabel}
      </span>
      <span className={sep} />
      <button
        onClick={toggleInspectionState}
        className={`h-9 px-4 font-bold text-sm rounded-lg flex items-center gap-2 cursor-pointer transition shadow ${
          isInspecting ? "bg-amber-600 hover:bg-amber-700 text-white" : "bg-emerald-500 hover:bg-emerald-600 text-slate-900"
        }`}
      >
        {isInspecting ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        {isInspecting ? "검사 임시 중지" : "검사 개시 (연속 감지)"}
      </button>
      <span className={sep} />
      <span data-testid="toolbar-kpi" className={`text-xs font-mono ${light ? "text-slate-700" : "text-slate-300"}`}>
        TOTAL <b>{stats.total}</b> · <span className={light ? "text-emerald-700" : "text-emerald-400"}>OK <b>{stats.ok}</b></span> ·{" "}
        <span className={light ? "text-red-700" : "text-red-400"}>NG <b>{stats.ng}</b></span> · 수율 <b>{yieldPct}%</b>
      </span>
      <div className="flex items-center gap-2 ml-auto">
        <span className={`text-xs font-mono ${light ? "text-slate-600" : "text-slate-400"}`}>CV 유사도 <b>{sim}</b></span>
        <span data-testid="toolbar-verdict" className={`px-3 py-1.5 rounded-lg border text-xs font-mono font-bold ${chipTone}`}>
          {verdict.label}
        </span>
      </div>
    </div>
  );
};
