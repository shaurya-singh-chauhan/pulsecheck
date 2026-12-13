"use client";

import React, { useState } from "react";
import {
  Check,
  Copy,
  Download,
  FileText,
  Loader2,
  Sparkles,
  Target,
  ShieldAlert,
  Rocket,
  Quote,
} from "lucide-react";
import { FeatureTheme, FeedbackItem, GeneratedPRD } from "@/lib/types";
import { computeRiceScore } from "@/lib/analyzer";

interface PrdStudioTabProps {
  themes: FeatureTheme[];
  feedback: FeedbackItem[];
  activePrd: GeneratedPRD | null;
  selectedThemeId: string | null;
  isGenerating: boolean;
  onGeneratePrd: (themeId: string) => Promise<void>;
  onExportPrd: (themeTitle: string, format: "copy" | "download") => void;
}

export function PrdStudioTab({
  themes,
  feedback,
  activePrd,
  selectedThemeId,
  isGenerating,
  onGeneratePrd,
  onExportPrd,
}: PrdStudioTabProps) {
  const [copied, setCopied] = useState(false);

  const rankedThemes = [...themes]
    .map((t) => ({ ...t, rice: computeRiceScore(t) }))
    .sort((a, b) => b.rice - a.rice);

  const handleCopy = async () => {
    if (!activePrd) return;
    await navigator.clipboard.writeText(activePrd.markdown);
    setCopied(true);
    onExportPrd(activePrd.title, "copy");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!activePrd) return;
    const blob = new Blob([activePrd.markdown], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `PRD-${activePrd.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.md`;
    a.click();
    URL.revokeObjectURL(url);
    onExportPrd(activePrd.title, "download");
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Theme Selector */}
      <div className="space-y-3 lg:col-span-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900">Select Roadmap Theme</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Generate an executive 1-page PRD grounded in linked customer quotes & RICE scores.
          </p>

          <div className="mt-4 space-y-2">
            {rankedThemes.map((theme, idx) => {
              const count = feedback.filter((f) => f.themeId === theme.id).length;
              const isSelected = selectedThemeId === theme.id;

              return (
                <button
                  key={theme.id}
                  onClick={() => onGeneratePrd(theme.id)}
                  disabled={isGenerating}
                  className={`w-full rounded-lg border p-3 text-left transition ${
                    isSelected
                      ? "border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-indigo-600">
                      #{idx + 1} • RICE {theme.rice.toLocaleString()}
                    </span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                      {count} quotes
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-bold text-slate-900">{theme.title}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: PRD Document Viewer */}
      <div className="lg:col-span-8">
        {isGenerating ? (
          <div className="flex h-96 flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-8 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            <p className="mt-3 text-sm font-semibold text-slate-900">
              Synthesizing Customer Evidence & Drafting PRD...
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Extracting user stories, North Star metrics, guardrails, and rollout phases
            </p>
          </div>
        ) : activePrd ? (
          <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
            {/* Document Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/70 px-6 py-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                    <Sparkles className="h-3 w-3" />
                    {activePrd.mode === "gemini" ? "Gemini 2.5 Flash" : "PulseCheck Smart Engine"}
                  </span>
                  <span className="text-xs text-slate-500">Generated at {activePrd.generatedAt}</span>
                </div>
                <h2 className="mt-1 text-lg font-extrabold text-slate-900">
                  PRD: {activePrd.title}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Copied MD
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Markdown
                    </>
                  )}
                </button>
                <button
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export .MD
                </button>
              </div>
            </div>

            {/* PRD Body */}
            <div className="space-y-6 p-6 text-sm text-slate-700">
              <section>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  1. Problem Statement
                </h3>
                <p className="mt-1.5 leading-relaxed text-slate-800">{activePrd.problemStatement}</p>
              </section>

              <section>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  2. Target Users & Business Impact
                </h3>
                <p className="mt-1.5 leading-relaxed text-slate-800">{activePrd.targetUsers}</p>
              </section>

              {activePrd.userEvidence.length > 0 && (
                <section>
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                    <Quote className="h-3.5 w-3.5" />
                    3. Voice of Customer (Evidence)
                  </h3>
                  <div className="mt-2 space-y-2">
                    {activePrd.userEvidence.map((ev, i) => (
                      <blockquote
                        key={i}
                        className="rounded-lg border-l-3 border-indigo-500 bg-slate-50 p-3 text-xs"
                      >
                        <p className="italic text-slate-800">&ldquo;{ev.quote}&rdquo;</p>
                        <footer className="mt-1 font-semibold text-slate-500">
                          — {ev.author} • {ev.segment}
                        </footer>
                      </blockquote>
                    ))}
                  </div>
                </section>
              )}

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <section className="rounded-lg border border-slate-100 bg-slate-50/60 p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    4. Proposed Solution (MVP)
                  </h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700">
                    {activePrd.proposedSolution.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </section>

                <section className="rounded-lg border border-slate-100 bg-slate-50/60 p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    5. Core User Stories
                  </h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700">
                    {activePrd.userStories.map((story, i) => (
                      <li key={i}>{story}</li>
                    ))}
                  </ul>
                </section>
              </div>

              <section className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-4">
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800">
                  <Target className="h-3.5 w-3.5" />
                  6. Success & Guardrail Metrics
                </h3>
                <p className="mt-2 text-xs font-semibold text-slate-900">
                  North Star: <span className="font-normal text-slate-700">{activePrd.northStarMetric}</span>
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
                  {activePrd.guardrailMetrics.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </section>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <section className="rounded-lg border border-amber-200 bg-amber-50/40 p-4">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    7. Trade-offs & Risks
                  </h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700">
                    {activePrd.tradeoffsAndRisks.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </section>

                <section className="rounded-lg border border-indigo-200 bg-indigo-50/40 p-4">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-800">
                    <Rocket className="h-3.5 w-3.5" />
                    8. Rollout & Experiment Plan
                  </h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700">
                    {activePrd.rolloutPlan.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ul>
                </section>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex h-96 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <FileText className="h-10 w-10 text-slate-300" />
            <h3 className="mt-3 text-sm font-bold text-slate-900">No PRD Draft Selected</h3>
            <p className="mt-1 max-w-sm text-xs text-slate-500">
              Select any prioritized feature theme on the left to generate a structured 1-page PRD
              complete with customer quotes, metrics, and rollout plan.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
