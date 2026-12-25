import React from "react";
import { X } from "lucide-react";

// 사이드바 항목이 여는 서랍. 닫혀 있어도 내용은 그대로 두고(hidden) 화면에서만 감춘다.
// 마스크 캔버스·카메라 상태처럼 검사 루프가 쓰는 요소가 닫는 순간 사라지지 않게 하기 위함.
// 1024~1279px에서는 캔버스 칸을 밀어내지 않고 그 위에 겹쳐 연다(밀어내면 캔버스 칸이 200px 남짓으로 좁아진다).

interface SideDrawerProps {
  theme: "dark" | "light";
  title: string;
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export const SideDrawer: React.FC<SideDrawerProps> = ({ theme, title, open, onClose, children }) => {
  const light = theme === "light";
  return (
    <section
      aria-label={title}
      hidden={!open}
      className={`w-full lg:w-[340px] shrink-0 lg:overflow-y-auto border-b lg:border-b-0 lg:border-r lg:absolute lg:inset-y-0 lg:left-0 lg:z-30 lg:shadow-2xl xl:static xl:z-auto xl:shadow-none ${
        light ? "bg-white border-slate-200" : "bg-[#0c0c12] border-[#191926]"
      }`}
    >
      <div className={`sticky top-0 z-10 flex items-center justify-between px-4 py-3 border-b ${
        light ? "bg-white border-slate-200" : "bg-[#0c0c12] border-[#191926]"
      }`}>
        <h2 className={`text-sm font-bold ${light ? "text-slate-800" : "text-slate-100"}`}>{title}</h2>
        <button
          onClick={onClose}
          aria-label={`${title} 닫기`}
          className={`p-1.5 rounded-lg cursor-pointer ${light ? "text-slate-500 hover:bg-slate-100" : "text-slate-400 hover:bg-white/10"}`}
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      {children}
    </section>
  );
};
