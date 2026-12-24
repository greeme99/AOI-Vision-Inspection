import React from "react";
import { FlaskConical, Square } from "lucide-react";
import { DEMO_SAMPLES } from "../demo/demoSamples";
import { ThemeStyles } from "../types";

interface DemoSamplePanelProps {
  theme: "dark" | "light";
  t: ThemeStyles;
  activeSampleId: string;
  onStop: () => void;
}

/** 카메라가 없어도 검사 흐름(마스터 등록 → 검사 → 판정 → 불량 DB)을 끝까지 돌려 보는 데모 샘플 입력 */
export const DemoSamplePanel: React.FC<DemoSamplePanelProps> = ({ theme, t, activeSampleId, onStop }) => {
  const active = DEMO_SAMPLES.find((s) => s.id === activeSampleId);
  return (
    <section
      id="pb-demo"
      aria-label="데모 샘플 보드"
      className={`p-3 rounded-xl border space-y-2.5 ${
        theme === "light" ? "bg-amber-50/60 border-amber-200" : "bg-amber-500/5 border-amber-500/20"
      }`}
    >
      <div className="flex items-center justify-between">
        <h3 className={`text-xs font-bold flex items-center gap-1.5 ${theme === "light" ? "text-amber-800" : "text-amber-300"}`}>
          <FlaskConical className="w-3.5 h-3.5" /> 데모 샘플 보드 (카메라 없이)
        </h3>
        {active && (
          <button
            onClick={onStop}
            className={`text-[10px] px-2 py-0.5 rounded border flex items-center gap-1 cursor-pointer ${t.btnGray}`}
          >
            <Square className="w-3 h-3" /> 입력 중지
          </button>
        )}
      </div>
      <p className={`text-[11px] leading-relaxed ${t.subtext}`}>
        골든 마스터를 띄워 마스터로 등록한 뒤, 양품·결함 샘플을 하나씩 골라 검사합니다. 샘플 한 장은 한 번만 판정합니다. 샘플은 캔버스 아래 도크에서 고릅니다.
      </p>
      {active && (
        <div className={`text-[11px] ${t.subtext}`}>
          입력 중: <span className="font-bold">{active.label}</span> · {active.barcode} · 기대 판정 {active.expected}
        </div>
      )}
    </section>
  );
};

/** 캔버스 아래 도크의 데모 샘플 칩 8종 (입력 소스 서랍을 열지 않고도 바로 고른다) */
export const DemoSampleChips: React.FC<{ theme: "dark" | "light"; activeSampleId: string; onSelectSample: (id: string) => void }> = ({
  theme,
  activeSampleId,
  onSelectSample,
}) => (
  <div className="flex flex-wrap gap-1.5">
    {DEMO_SAMPLES.map((s) => (
      <button
        key={s.id}
        data-sample={s.id}
        onClick={() => onSelectSample(s.id)}
        aria-pressed={s.id === activeSampleId}
        title={`${s.description} · ${s.barcode}`}
        className={`text-[11px] leading-tight px-2.5 py-1.5 rounded-lg border cursor-pointer transition-all ${
          s.id === activeSampleId
            ? "bg-amber-500 border-amber-400 text-slate-900 font-bold"
            : theme === "light"
            ? "bg-white border-slate-200 text-slate-700 hover:border-amber-400"
            : "bg-[#141421] border-[#24243a] text-slate-300 hover:border-amber-500/60"
        }`}
      >
        {s.label}
      </button>
    ))}
  </div>
);
