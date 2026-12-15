'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  computeRiceScore,
  formatArr,
  type FeedbackSignal,
  type HorizonStatus,
  type RoadmapTheme,
} from '@/lib/pulsecheckData';

interface RoadmapTabProps {
  themes: RoadmapTheme[];
  signals: FeedbackSignal[];
  onUpdateTheme: (id: string, patch: Partial<RoadmapTheme>) => void;
  onDraftPrd: (themeId: string) => void;
}

const HORIZONS: ('All' | HorizonStatus)[] = ['All', 'Now', 'Next', 'Later', 'Icebox'];
const IMPACT_OPTIONS = [
  { value: 3, label: '3x Massive' },
  { value: 2, label: '2x High' },
  { value: 1, label: '1x Medium' },
  { value: 0.5, label: '0.5x Low' },
  { value: 0.25, label: '0.25x Minimal' },
];

export function RoadmapTab({ themes, signals, onUpdateTheme, onDraftPrd }: RoadmapTabProps) {
  const [horizon, setHorizon] = useState<'All' | HorizonStatus>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const ranked = [...themes]
    .map((theme) => {
      const linked = signals.filter((s) => s.themeId === theme.id);
      return {
        ...theme,
        rice: computeRiceScore(theme),
        linked,
        arrAtRisk: linked.reduce((sum, s) => sum + s.arrAtRisk, 0),
      };
    })
    .sort((a, b) => b.rice - a.rice);

  const visible = horizon === 'All' ? ranked : ranked.filter((t) => t.status === horizon);

  return (
    <div className="space-y-4">
      {/* Control Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/8 bg-[#151518] p-4">
        <div>
          <h2 className="text-[15px] font-medium text-[#F4F4F5]">RICE prioritization matrix</h2>
          <p className="mt-0.5 text-[12px] text-[#71717A]">
            Adjust sliders to re-rank live using{' '}
            <code className="rounded bg-white/6 px-1.5 py-0.5 font-mono text-[11px] text-[#D4D4D8]">
              (Reach × Impact × Confidence) ÷ Effort
            </code>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-white/8 bg-[#0E0E10] p-1">
          {HORIZONS.map((h) => {
            const active = horizon === h;
            return (
              <button
                key={h}
                type="button"
                onClick={() => setHorizon(h)}
                className={`rounded-md px-3 py-1.5 text-[12px] font-medium transition-colors duration-150 ${
                  active
                    ? 'bg-[#1C1C21] text-[#F4F4F5]'
                    : 'text-[#71717A] hover:text-[#D4D4D8]'
                }`}
              >
                {h}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Ranked Cards */}
      <div className="space-y-3">
        {visible.map((theme, idx) => {
          const isLeader = idx === 0 && horizon === 'All';
          const isExpanded = expandedId === theme.id;

          return (
            <div
              key={theme.id}
              className={`rounded-xl border bg-[#151518] p-5 transition-colors duration-150 ${
                isLeader ? 'border-[#3B82F6]/35' : 'border-white/8'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`font-mono text-[12px] tabular-nums ${
                        isLeader ? 'text-[#3B82F6] font-medium' : 'text-[#71717A]'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <h3 className="text-[15px] font-medium text-[#F4F4F5]">{theme.title}</h3>
                    <select
                      value={theme.status}
                      onChange={(e) =>
                        onUpdateTheme(theme.id, { status: e.target.value as HorizonStatus })
                      }
                      aria-label={`Horizon for ${theme.title}`}
                      className="rounded-md border border-white/10 bg-[#0E0E10] px-2 py-0.5 text-[12px] text-[#D4D4D8] focus:border-[#3B82F6] focus:outline-none"
                    >
                      <option value="Now">Now</option>
                      <option value="Next">Next</option>
                      <option value="Later">Later</option>
                      <option value="Icebox">Icebox</option>
                    </select>
                  </div>

                  <p className="mt-2 max-w-[74ch] text-[13px] leading-[1.55] text-[#A1A1AA]">
                    {theme.summary}
                  </p>

                  <div className="mt-2.5 flex flex-wrap items-center gap-4 font-mono text-[12px] text-[#71717A] tabular-nums">
                    <span>{theme.linked.length} linked signals</span>
                    {theme.arrAtRisk > 0 && (
                      <span className="text-[#E5484D]">{formatArr(theme.arrAtRisk)} ARR at risk</span>
                    )}
                    <span>{theme.category}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-[11px] text-[#71717A]">RICE score</p>
                    <p
                      className={`font-mono text-[22px] font-medium tabular-nums ${
                        isLeader ? 'text-[#3B82F6]' : 'text-[#F4F4F5]'
                      }`}
                    >
                      {theme.rice.toLocaleString()}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDraftPrd(theme.id)}
                    className="rounded-lg bg-[#F4F4F5] px-3 py-2 text-[12px] font-medium text-[#0E0E10] transition-colors duration-150 hover:bg-[#E4E4E7]"
                  >
                    Draft PRD
                  </button>
                </div>
              </div>

              {/* Custom Dark Sliders Tray */}
              <div className="mt-4 grid grid-cols-1 gap-4 rounded-lg border border-white/6 bg-[#0E0E10] p-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-[#A1A1AA]">Reach (users/qtr)</span>
                    <span className="font-mono text-[#F4F4F5] tabular-nums">
                      {theme.reach.toLocaleString()}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={500}
                    max={15000}
                    step={100}
                    value={theme.reach}
                    onChange={(e) => onUpdateTheme(theme.id, { reach: Number(e.target.value) })}
                    className="rice-slider mt-2.5"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-[#A1A1AA]">Impact</span>
                    <span className="font-mono text-[#F4F4F5] tabular-nums">{theme.impact}x</span>
                  </div>
                  <select
                    value={theme.impact}
                    onChange={(e) => onUpdateTheme(theme.id, { impact: Number(e.target.value) })}
                    className="mt-1.5 w-full rounded-md border border-white/10 bg-[#151518] px-2.5 py-1 text-[12px] text-[#F4F4F5] focus:border-[#3B82F6] focus:outline-none"
                  >
                    {IMPACT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-[#A1A1AA]">Confidence</span>
                    <span className="font-mono text-[#F4F4F5] tabular-nums">
                      {theme.confidence}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    step={5}
                    value={theme.confidence}
                    onChange={(e) =>
                      onUpdateTheme(theme.id, { confidence: Number(e.target.value) })
                    }
                    className="rice-slider mt-2.5"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-[#A1A1AA]">Effort (person-mo)</span>
                    <span className="font-mono text-[#F4F4F5] tabular-nums">{theme.effort}</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={8}
                    step={0.5}
                    value={theme.effort}
                    onChange={(e) => onUpdateTheme(theme.id, { effort: Number(e.target.value) })}
                    className="rice-slider mt-2.5"
                  />
                </div>
              </div>

              {/* Expandable Evidence Quotes */}
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : theme.id)}
                  className="inline-flex items-center gap-1.5 text-[12px] text-[#A1A1AA] transition-colors duration-150 hover:text-[#F4F4F5]"
                >
                  {isExpanded ? (
                    <ChevronUp size={14} strokeWidth={1.5} />
                  ) : (
                    <ChevronDown size={14} strokeWidth={1.5} />
                  )}
                  <span>
                    {isExpanded ? 'Hide linked quotes' : `Show ${theme.linked.length} linked quotes`}
                  </span>
                </button>

                {isExpanded && (
                  <div className="mt-3 space-y-2 border-l border-white/10 pl-4">
                    {theme.linked.map((sig) => (
                      <div key={sig.id} className="text-[13px]">
                        <p className="text-[#D4D4D8]">“{sig.quote}”</p>
                        <p className="mt-0.5 font-mono text-[11px] text-[#71717A] tabular-nums">
                          {sig.author} · {sig.role} · {sig.source}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
