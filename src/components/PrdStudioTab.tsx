'use client';

import { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import {
  buildPrd,
  computeRiceScore,
  formatArr,
  type FeedbackSignal,
  type RoadmapTheme,
} from '@/lib/pulsecheckData';

interface PrdStudioTabProps {
  workspaceName: string;
  themes: RoadmapTheme[];
  signals: FeedbackSignal[];
  selectedThemeId: string | null;
  onSelectTheme: (themeId: string) => void;
}

export function PrdStudioTab({
  workspaceName,
  themes,
  signals,
  selectedThemeId,
  onSelectTheme,
}: PrdStudioTabProps) {
  const [copied, setCopied] = useState(false);

  const ranked = [...themes]
    .map((t) => ({
      ...t,
      rice: computeRiceScore(t),
      quoteCount: signals.filter((s) => s.themeId === t.id).length,
    }))
    .sort((a, b) => b.rice - a.rice);

  const activeTheme = ranked.find((t) => t.id === selectedThemeId) ?? ranked[0];
  const prd = activeTheme ? buildPrd(activeTheme, signals, workspaceName) : null;

  const handleCopy = async () => {
    if (!prd) return;
    try {
      await navigator.clipboard.writeText(prd.markdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard denial
    }
  };

  const handleDownload = () => {
    if (!prd) return;
    const blob = new Blob([prd.markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${prd.themeId}-prd.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Left Selector */}
      <div className="rounded-xl border border-white/8 bg-[#151518] p-4 lg:col-span-4 lg:self-start">
        <p className="text-[13px] font-medium text-[#F4F4F5]">Select roadmap theme</p>
        <p className="mt-0.5 text-[12px] text-[#71717A]">
          Synthesizes linked quotes and RICE inputs into a 1-page spec
        </p>

        <div className="mt-4 space-y-1.5">
          {ranked.map((theme, idx) => {
            const active = activeTheme?.id === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => onSelectTheme(theme.id)}
                className={`w-full rounded-lg border p-3 text-left transition-colors duration-150 ${
                  active
                    ? 'border-[#3B82F6]/45 bg-[#1C1C21]'
                    : 'border-white/6 bg-[#0E0E10] hover:border-white/14'
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[11px] tabular-nums">
                  <span className={active ? 'text-[#3B82F6]' : 'text-[#71717A]'}>
                    0{idx + 1} · RICE {theme.rice.toLocaleString()}
                  </span>
                  <span className="text-[#71717A]">{theme.quoteCount} quotes</span>
                </div>
                <p className="mt-1.5 text-[13px] font-medium text-[#F4F4F5]">{theme.title}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Document */}
      {prd && (
        <div className="rounded-xl border border-white/8 bg-[#151518] lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/8 p-6">
            <div>
              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-[#71717A] tabular-nums">
                <span className="text-[#3B82F6]">RICE {prd.riceScore.toLocaleString()}</span>
                {prd.arrAtRisk > 0 && (
                  <span className="text-[#E5484D]">{formatArr(prd.arrAtRisk)} ARR at risk</span>
                )}
                <span>Generated {prd.generatedAt}</span>
              </div>
              <h2 className="mt-2 text-[20px] font-medium tracking-[-0.015em] text-[#F4F4F5]">
                PRD: {prd.title}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#1C1C21] px-3 py-2 text-[12px] font-medium text-[#F4F4F5] transition-colors duration-150 hover:border-white/20"
              >
                {copied ? <Check size={14} strokeWidth={1.5} /> : <Copy size={14} strokeWidth={1.5} />}
                <span>{copied ? 'Copied' : 'Copy markdown'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#F4F4F5] px-3 py-2 text-[12px] font-medium text-[#0E0E10] transition-colors duration-150 hover:bg-[#E4E4E7]"
              >
                <Download size={14} strokeWidth={1.5} />
                <span>Export .md</span>
              </button>
            </div>
          </div>

          <div className="space-y-6 p-6 text-[13px] leading-[1.6] text-[#D4D4D8]">
            <section>
              <h3 className="text-[13px] font-medium text-[#F4F4F5]">1. Problem statement</h3>
              <p className="mt-1.5 text-[#A1A1AA]">{prd.problemStatement}</p>
            </section>

            <section>
              <h3 className="text-[13px] font-medium text-[#F4F4F5]">
                2. Target users and business impact
              </h3>
              <p className="mt-1.5 text-[#A1A1AA]">{prd.targetUsers}</p>
            </section>

            <section>
              <h3 className="text-[13px] font-medium text-[#F4F4F5]">
                3. Voice of customer evidence
              </h3>
              <div className="mt-2 space-y-2.5">
                {prd.linkedSignals.map((sig) => (
                  <blockquote
                    key={sig.id}
                    className="rounded-lg border border-white/6 border-l-2 border-l-[#3B82F6] bg-[#0E0E10] px-4 py-3"
                  >
                    <p className="text-[#E4E4E7]">“{sig.quote}”</p>
                    <footer className="mt-1 font-mono text-[11px] text-[#71717A] tabular-nums">
                      {sig.author} · {sig.role} · {sig.plan}
                    </footer>
                  </blockquote>
                ))}
              </div>
            </section>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <section className="rounded-lg border border-white/8 bg-[#0E0E10] p-4">
                <h3 className="text-[13px] font-medium text-[#F4F4F5]">
                  4. Proposed solution (MVP)
                </h3>
                <ul className="mt-2 space-y-1.5 text-[#A1A1AA]">
                  {prd.mvpBullets.map((b) => (
                    <li key={b}>• {b}</li>
                  ))}
                  <li>
                    • Instrument funnel events:{' '}
                    <span className="mt-1 inline-flex flex-wrap gap-1.5">
                      {prd.telemetryEvents.map((ev) => (
                        <code
                          key={ev}
                          className="rounded bg-white/8 px-1.5 py-0.5 font-mono text-[11px] text-[#E4E4E7]"
                        >
                          {ev}
                        </code>
                      ))}
                    </span>
                  </li>
                </ul>
              </section>

              <section className="rounded-lg border border-white/8 bg-[#0E0E10] p-4">
                <h3 className="text-[13px] font-medium text-[#F4F4F5]">5. Core user stories</h3>
                <ul className="mt-2 space-y-2 text-[#A1A1AA]">
                  {prd.userStories.map((story) => (
                    <li key={story}>• {story}</li>
                  ))}
                </ul>
              </section>
            </div>

            <section className="rounded-lg border border-white/8 bg-[#0E0E10] p-4">
              <h3 className="text-[13px] font-medium text-[#F4F4F5]">
                6. Success and guardrail metrics
              </h3>
              <p className="mt-2 text-[#F4F4F5]">
                <span className="text-[#3B82F6] font-medium">North star:</span> {prd.northStar}
              </p>
              <ul className="mt-2 space-y-1 text-[#A1A1AA]">
                {prd.guardrails.map((g) => (
                  <li key={g}>• {g}</li>
                ))}
              </ul>
            </section>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <section className="rounded-lg border border-white/8 bg-[#0E0E10] p-4">
                <h3 className="text-[13px] font-medium text-[#F4F4F5]">7. Trade-offs and risks</h3>
                <ul className="mt-2 space-y-1.5 text-[#A1A1AA]">
                  {prd.risks.map((r) => (
                    <li key={r}>• {r}</li>
                  ))}
                </ul>
              </section>

              <section className="rounded-lg border border-white/8 bg-[#0E0E10] p-4">
                <h3 className="text-[13px] font-medium text-[#F4F4F5]">
                  8. Rollout and experiment plan
                </h3>
                <ul className="mt-2 space-y-1.5 text-[#A1A1AA]">
                  {prd.rolloutPlan.map((step) => (
                    <li key={step.week}>
                      <span className="font-mono text-[12px] text-[#F4F4F5]">{step.week}:</span>{' '}
                      {step.detail}
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
