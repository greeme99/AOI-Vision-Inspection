import React, { useEffect, useState } from "react";
import { BookOpen, ChevronRight, PlayCircle, AlertTriangle, X } from "lucide-react";
import { PLAYBOOKS, type PlaybookDemo, type PlaybookTarget } from "../guides/playbooks";

const LAST_PLAYBOOK_KEY = "aoi-vision-last-playbook";

interface PlaybookModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: "dark" | "light";
  onOpenTarget: (target: PlaybookTarget) => void;
  onOpenDemo: (demo: PlaybookDemo) => void;
}

// easyDOE·AOI-PCBA 플레이북 화면 구조: 플레이북 탭 → 개요·사례 바로가기 → 장별 사례 카드
export const PlaybookModal: React.FC<PlaybookModalProps> = ({ isOpen, onClose, theme, onOpenTarget, onOpenDemo }) => {
  const isDark = theme === "dark";
  const [playbookId, setPlaybookId] = useState<string>(() => {
    const saved = typeof localStorage !== "undefined" ? localStorage.getItem(LAST_PLAYBOOK_KEY) : null;
    return PLAYBOOKS.some((p) => p.id === saved) ? (saved as string) : PLAYBOOKS[0].id;
  });
  useEffect(() => {
    localStorage.setItem(LAST_PLAYBOOK_KEY, playbookId);
  }, [playbookId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const playbook = PLAYBOOKS.find((p) => p.id === playbookId) ?? PLAYBOOKS[0];
  const caseCount = (id: string) => PLAYBOOKS.find((p) => p.id === id)!.chapters.reduce((n, ch) => n + ch.scenarios.length, 0);
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  const card = isDark ? "bg-[#11111a] border-[#24243a]" : "bg-white border-slate-200";
  const muted = isDark ? "text-slate-400" : "text-slate-500";
  const panel = isDark ? "bg-[#0b0b12] border-[#24243a]" : "bg-slate-50 border-slate-200";

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4" role="dialog" aria-label="현장 적용 플레이북">
      <div className={`w-full max-w-5xl h-[90vh] rounded-2xl border shadow-2xl overflow-hidden flex flex-col ${isDark ? "bg-[#0e0e18] border-[#24243a] text-slate-200" : "bg-slate-50 border-slate-300 text-slate-800"}`}>
        <div className={`px-5 py-3 border-b flex items-center justify-between shrink-0 ${isDark ? "border-[#222236]" : "border-slate-200"}`}>
          <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-blue-500">
            <BookOpen className="w-4 h-4" /> PLAYBOOK
          </div>
          <button onClick={onClose} aria-label="플레이북 닫기" className="p-1.5 rounded-lg hover:bg-slate-500/20 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-5">
            {/* 머리 */}
            <header className={`rounded-xl border p-5 ${card}`}>
              <h1 className="text-xl font-bold">현장 적용 플레이북</h1>
              <p className={`text-sm mt-1 ${muted}`}>
                현장 질문 하나를 사례 하나로 정리했습니다. 데모 열기를 누르면 골든 마스터를 기준으로 등록하고 해당 샘플 보드를 바로 검사합니다. 화면 경로의 단계를 누르면 그 화면으로 이동합니다.
              </p>
              <div role="tablist" className="flex flex-wrap gap-2 mt-4">
                {PLAYBOOKS.map((p) => (
                  <button
                    key={p.id}
                    role="tab"
                    aria-selected={p.id === playbook.id}
                    onClick={() => setPlaybookId(p.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                      p.id === playbook.id
                        ? "bg-blue-600 border-blue-600 text-white"
                        : isDark
                        ? "border-slate-700 text-slate-300 hover:bg-slate-800"
                        : "border-slate-300 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {p.code} · 사례 {caseCount(p.id)}건
                  </button>
                ))}
              </div>
            </header>

            {/* 개요 + 사례 바로가기 */}
            <section className={`rounded-xl border p-5 ${card}`}>
              <div className="text-xs font-mono text-blue-500">{playbook.code}</div>
              <h2 className="text-lg font-bold mt-0.5">{playbook.title}</h2>
              <p className="text-sm mt-2">{playbook.summary}</p>
              <p className={`text-xs mt-2 ${muted}`}>대상: {playbook.audience}</p>
              <p className={`text-xs mt-1 ${muted}`}>
                데모 샘플 보드와 시나리오 데이터셋은 연습용입니다. 수치는 운영과 같은 조건(서버 없음, VLM 미연결)에서 이 앱이 계산한 값입니다.
              </p>
              <div className="mt-4">
                <div className={`text-xs font-semibold mb-2 ${muted}`}>사례 바로가기</div>
                <ul className="grid sm:grid-cols-2 gap-1.5" style={{ listStyle: "none", paddingLeft: 0 }}>
                  {playbook.chapters.flatMap((ch) =>
                    ch.scenarios.map((s) => (
                      <li key={s.id}>
                        <button
                          onClick={() => scrollTo(s.id)}
                          className={`w-full text-left text-xs px-2.5 py-1.5 rounded-md border flex items-start gap-2 cursor-pointer ${panel} hover:border-blue-500`}
                        >
                          <span className="font-mono text-blue-500 shrink-0">{s.id}</span>
                          <span className="flex-1">{s.question}</span>
                          {s.coverage === "partial" && <span className="text-amber-500 shrink-0">부분 가능</span>}
                        </button>
                      </li>
                    ))
                  )}
                </ul>
              </div>
            </section>

            {/* 장별 사례 */}
            {playbook.chapters.map((ch) => (
              <section key={ch.id} className="space-y-3">
                <div>
                  <h3 className="text-base font-bold">{ch.title}</h3>
                  <p className={`text-xs mt-0.5 ${muted}`}>{ch.intro}</p>
                </div>
                {ch.scenarios.map((s) => (
                  <article key={s.id} id={s.id} data-scenario={s.id} className={`scroll-mt-4 rounded-xl border p-5 space-y-4 ${card}`}>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-blue-500">{s.id}</span>
                        {s.coverage === "partial" && (
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-500">부분 가능</span>
                        )}
                      </div>
                      <h4 className="text-sm font-bold mt-1">{s.question}</h4>
                      {s.coverageNote && (
                        <p className="text-xs mt-1.5 flex gap-1.5 text-amber-500">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" /> {s.coverageNote}
                        </p>
                      )}
                    </div>

                    <div>
                      <div className={`text-[11px] font-semibold mb-1.5 ${muted}`}>화면</div>
                      <div className="flex flex-wrap items-center gap-1">
                        {s.path.map((p, i) => (
                          <React.Fragment key={`${s.id}-${i}`}>
                            {i > 0 && <ChevronRight className={`w-3.5 h-3.5 ${muted}`} />}
                            <button
                              onClick={() => onOpenTarget(p.target)}
                              className={`text-xs px-2 py-1 rounded-md border hover:border-blue-500 cursor-pointer ${panel}`}
                            >
                              {p.label}
                            </button>
                          </React.Fragment>
                        ))}
                      </div>
                    </div>

                    <div className={`rounded-lg border p-3 ${panel}`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className={`text-[11px] font-semibold ${muted}`}>테스트 데이터</div>
                        <button
                          onClick={() => onOpenDemo(s.demo)}
                          className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-md bg-blue-600 hover:bg-blue-500 text-white cursor-pointer"
                        >
                          <PlayCircle className="w-3.5 h-3.5" /> 데모 열기 · {s.demo.label}
                        </button>
                      </div>
                      <div className={`text-[11px] mt-1 ${muted}`}>{s.demo.note}</div>
                      <p className="text-xs mt-2">{s.setup}</p>
                      <ol className="pl-4 mt-2 space-y-1 text-xs" style={{ listStyle: "decimal" }}>
                        {s.steps.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ol>
                    </div>

                    <dl className="grid gap-3 text-xs">
                      <div>
                        <dt className="font-semibold text-blue-500">결과</dt>
                        <dd className="mt-0.5">{s.result}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-blue-500">의미</dt>
                        <dd className="mt-0.5">{s.meaning}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-blue-500">의사결정</dt>
                        <dd className="mt-0.5">{s.decision}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-blue-500">현장 착안점</dt>
                        <dd>
                          <ul className="pl-4 mt-0.5 space-y-0.5" style={{ listStyle: "disc" }}>
                            {s.tips.map((tip, i) => (
                              <li key={i}>{tip}</li>
                            ))}
                          </ul>
                        </dd>
                      </div>
                    </dl>
                  </article>
                ))}
              </section>
            ))}

            <section className={`rounded-xl border p-5 ${card}`}>
              <h3 className="text-sm font-bold">참고 자료</h3>
              <ul className="pl-4 mt-2 space-y-1 text-xs" style={{ listStyle: "disc" }}>
                {playbook.sources.map((src) => (
                  <li key={src.title}>
                    <span className="font-semibold">{src.title}</span> — {src.note}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
