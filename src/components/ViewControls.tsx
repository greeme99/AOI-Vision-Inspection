import React from "react";
import { ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import { ThemeStyles, CameraZoomCapabilities } from "../types";

// 캔버스 아래 도크 "보기": 얼굴 좌우반전 · 회전각 · 카메라 줌 (입력 소스 서랍에서 옮김, 동작은 그대로)

interface ViewControlsProps {
  theme: "dark" | "light";
  t: ThemeStyles;
  isFlipped: boolean;
  setIsFlipped: (v: boolean) => void;
  cameraAngle: number;
  setCameraAngle: (v: number) => void;
  zoomLevel: number;
  zoomCapabilities: CameraZoomCapabilities;
  handleZoomChange: (v: number) => void;
  isCameraActive: boolean;
  isUsingPhoneStream: boolean;
}

export const ViewControls: React.FC<ViewControlsProps> = ({
  theme, t, isFlipped, setIsFlipped, cameraAngle, setCameraAngle, zoomLevel, zoomCapabilities, handleZoomChange,
  isCameraActive, isUsingPhoneStream,
}) => {
  const liveInput = isCameraActive || isUsingPhoneStream;
  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] ${t.subtext}`}>
      <label className="flex items-center gap-1.5 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={isFlipped}
          onChange={(e) => setIsFlipped(e.target.checked)}
          className="rounded bg-[#141421] border-[#212133] text-blue-500 focus:ring-0"
        />
        얼굴 좌우반전
      </label>
      <label className="flex items-center gap-1.5">
        회전각:
        <select
          value={cameraAngle}
          onChange={(e) => setCameraAngle(Number(e.target.value))}
          className={`rounded px-1.5 py-0.5 text-[11px] font-mono focus:outline-none ${t.inputBg}`}
        >
          <option value={0}>0°</option>
          <option value={90}>90°</option>
          <option value={180}>180°</option>
          <option value={270}>270°</option>
        </select>
      </label>
      <div
        className="flex items-center gap-1.5"
        title={`카메라 줌 비율 · ${zoomCapabilities.supported ? "HW 광학/트랙줌" : "디지털 스케일줌"} · ${zoomCapabilities.min.toFixed(1)}x ~ ${zoomCapabilities.max.toFixed(1)}x`}
      >
        <ZoomOut className="w-3.5 h-3.5 shrink-0" />
        <input
          type="range"
          aria-label="카메라 줌 비율"
          min={zoomCapabilities.min}
          max={zoomCapabilities.max}
          step={zoomCapabilities.step}
          value={zoomLevel}
          onChange={(e) => handleZoomChange(parseFloat(e.target.value))}
          disabled={!liveInput}
          className="w-24 accent-blue-500 h-1.5 rounded-lg cursor-pointer bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed"
        />
        <ZoomIn className="w-3.5 h-3.5 shrink-0" />
        <span className="font-mono font-bold text-blue-400">{zoomLevel.toFixed(1)}x</span>
        <button
          onClick={() => handleZoomChange(1.0)}
          disabled={zoomLevel === 1.0 || !liveInput}
          title="1.0x 리셋"
          aria-label="줌 1.0x 리셋"
          className="p-1 rounded border hover:bg-blue-500/20 text-blue-400 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
          style={{ borderColor: theme === "light" ? "#cbd5e1" : "#28283c" }}
        >
          <RotateCcw className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};
