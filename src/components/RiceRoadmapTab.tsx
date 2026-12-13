"use client";

import React, { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  FileText,
  MessageSquareQuote,
  SlidersHorizontal,
} from "lucide-react";
import { FeatureTheme, FeedbackItem, RoadmapStatus } from "@/lib/types";
import { computeRiceScore, formatCurrency, getThemeMetrics } from "@/lib/analyzer";

interface RiceRoadmapTabProps {
  themes: FeatureTheme[];
  feedback: FeedbackItem[];
  onUpdateTheme: (themeId: string, patch: Partial<FeatureTheme>) => void;
  onGeneratePrd: (themeId: string) => void;
}

const IMPACT_OPTIONS: { value: FeatureTheme["impact"]; label: string }[] = [
  { value: 3, label: "3x (Massive)" },
  { value: 2, label: "2x (High)" },
  { value: 1, label: "1x (Medium)" },
  { value: 0.5, label: "0.5x (Low)" },
  { value: 0.25, label: "0.25x (Minimal)" },
];

const STATUS_STYLES: Record<RoadmapStatus, string> = {
  Now: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Next: "bg-indigo-100 text-indigo-800 border-indigo-200",
  Later: "bg-amber-100 text-amber-800 border-amber-200",
  Icebox: "bg-slate-100 text-slate-700 border-slate-200",
};

export function RiceRoadmapTab({
  themes,
  feedback,
  onUpdateTheme,
  onGeneratePrd,
}: RiceRoadmapTabProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("All");

  const ranked = [...themes]
    .map((t) => ({
      theme: t,
      rice: computeRiceScore(t),
      metrics: getThemeMetrics(t.id, feedback),
    }))
    .filter((entry) => statusFilter === "All" || entry.theme.status === statusFilter)
    .sort((a, b) => b.rice - a.rice);

  return (
    <div className="space-y-5">
      {/* Header Explanation */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
            <SlidersHorizontal className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Interactive RICE Prioritization Matrix
            </h3>
            <p className="text-xs text-slate-500">
              Adjust Reach, Impact, Confidence, or Effort to test prioritization trade-offs. Rows
              automatically re-rank by{" "}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px]">
                (Reach × Impact × Confidence%) / Effort
              </code>
              .
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {(["All", "Now", "Next", "Later", "Icebox"] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === st
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Ranked Cards */}
      <div className="space-y-3">
        {ranked.map(({ theme, rice, metrics }, idx) => {
          const isExpanded = expandedId === theme.id;

          return (
            <div
              key={theme.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-200"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                {/* Left: Rank + Info */}
                <div className="flex items-start gap-3.5 lg:max-w-xl">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
                    #{idx + 1}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-base font-bold text-slate-900">{theme.title}</h4>
                      <select
                        value={theme.status}
                        onChange={(e) =>
                          onUpdateTheme(theme.id, { status: e.target.value as RoadmapStatus })
                        }
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold outline-none ${STATUS_STYLES[theme.status]}`}
                      >
                        <option value="Now">Now</option>
                        <option value="Next">Next</option>
                        <option value="Later">Later</option>
                        <option value="Icebox">Icebox</option>
                      </select>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{theme.summary}</p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="font-medium text-slate-700">
                        {metrics.count} linked signals
                      </span>
                      {metrics.arrAtRisk > 0 && (
                        <>
                          <span>•</span>
                          <span className="font-semibold text-rose-600">
                            {formatCurrency(metrics.arrAtRisk)} ARR at risk
                          </span>
                        </>
                      )}
                      <span>•</span>
                      <span>Category: {theme.category}</span>
                    </div>
                  </div>
                </div>

                {/* Right: Score + Actions */}
                <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 lg:border-t-0 lg:pt-0">
                  <div className="text-left lg:text-right">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      RICE Score
                    </span>
                    <p className="text-2xl font-extrabold text-indigo-600">
                      {rice.toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onGeneratePrd(theme.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Draft PRD
                    </button>
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : theme.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                      title="View linked customer quotes"
                    >
                      <MessageSquareQuote className="h-3.5 w-3.5" />
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Interactive RICE Sliders */}
              <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3.5 sm:grid-cols-4">
                <div>
                  <label className="flex justify-between text-[11px] font-semibold text-slate-600">
                    <span>Reach (users/qtr)</span>
                    <span className="text-slate-900">{theme.reach.toLocaleString()}</span>
                  </label>
                  <input
                    type="range"
                    min={500}
                    max={15000}
                    step={100}
                    value={theme.reach}
                    onChange={(e) => onUpdateTheme(theme.id, { reach: Number(e.target.value) })}
                    className="mt-1.5 w-full accent-indigo-600"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600">Impact</label>
                  <select
                    value={theme.impact}
                    onChange={(e) =>
                      onUpdateTheme(theme.id, {
                        impact: Number(e.target.value) as FeatureTheme["impact"],
                      })
                    }
                    className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-800 outline-none"
                  >
                    {IMPACT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="flex justify-between text-[11px] font-semibold text-slate-600">
                    <span>Confidence</span>
                    <span className="text-slate-900">{theme.confidence}%</span>
                  </label>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    step={5}
                    value={theme.confidence}
                    onChange={(e) =>
                      onUpdateTheme(theme.id, { confidence: Number(e.target.value) })
                    }
                    className="mt-1.5 w-full accent-indigo-600"
                  />
                </div>

                <div>
                  <label className="flex justify-between text-[11px] font-semibold text-slate-600">
                    <span>Effort (person-mo)</span>
                    <span className="text-slate-900">{theme.effort}</span>
                  </label>
                  <input
                    type="range"
                    min={0.5}
                    max={8}
                    step={0.5}
                    value={theme.effort}
                    onChange={(e) => onUpdateTheme(theme.id, { effort: Number(e.target.value) })}
                    className="mt-1.5 w-full accent-indigo-600"
                  />
                </div>
              </div>

              {/* Linked Customer Evidence */}
              {isExpanded && (
                <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Linked Voice-of-Customer Evidence ({metrics.items.length})
                  </p>
                  {metrics.items.map((fb) => (
                    <div
                      key={fb.id}
                      className="rounded-lg border border-slate-100 bg-slate-50/70 p-3 text-xs text-slate-700"
                    >
                      <p className="italic">&ldquo;{fb.text}&rdquo;</p>
                      <p className="mt-1 text-[11px] text-slate-500">
                        — <strong>{fb.author}</strong> ({fb.role}, {fb.segment}) via {fb.source}
                      </p>
                    </div>
                  ))}
                  {metrics.items.length === 0 && (
                    <p className="text-xs text-slate-400">No linked quotes yet.</p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
