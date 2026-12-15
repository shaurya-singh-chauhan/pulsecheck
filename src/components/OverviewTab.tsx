'use client';

import { ArrowRight } from 'lucide-react';
import {
  computeRiceScore,
  formatArr,
  type FeedbackCategory,
  type FeedbackSignal,
  type RoadmapTheme,
} from '@/lib/pulsecheckData';

interface OverviewTabProps {
  workspaceName: string;
  signals: FeedbackSignal[];
  themes: RoadmapTheme[];
  onDraftPrd: (themeId: string) => void;
  onOpenRoadmap: () => void;
}

const CATEGORIES: FeedbackCategory[] = [
  'Feature Request',
  'UX Friction',
  'Churn Risk',
  'Praise',
  'Bug',
];

export function OverviewTab({
  workspaceName,
  signals,
  themes,
  onDraftPrd,
  onOpenRoadmap,
}: OverviewTabProps) {
  const rankedThemes = [...themes]
    .map((theme) => {
      const linked = signals.filter((s) => s.themeId === theme.id);
      return {
        ...theme,
        rice: computeRiceScore(theme),
        signalCount: linked.length,
        arrAtRisk: linked.reduce((sum, s) => sum + s.arrAtRisk, 0),
        churnCount: linked.filter((s) => s.category === 'Churn Risk').length,
      };
    })
    .sort((a, b) => b.rice - a.rice);

  const topBet = rankedThemes[0];
  const topChurn =
    [...rankedThemes].sort((a, b) => b.arrAtRisk - a.arrAtRisk)[0] ?? rankedThemes[0];

  const totalArrAtRisk = signals.reduce((sum, s) => sum + s.arrAtRisk, 0);
  const churnEscalations = signals.filter((s) => s.category === 'Churn Risk').length;
  const avgSentiment =
    signals.length > 0
      ? signals.reduce((sum, s) => sum + s.sentimentScore, 0) / signals.length
      : 0;

  const maxRice = Math.max(...rankedThemes.map((t) => t.rice), 1);

  const categoryCounts = CATEGORIES.map((cat) => ({
    category: cat,
    count: signals.filter((s) => s.category === cat).length,
  })).sort((a, b) => b.count - a.count);

  const maxCategoryCount = Math.max(...categoryCounts.map((c) => c.count), 1);

  return (
    <div className="space-y-6">
      {/* KPI Row — clean neutral numbers, no decorative icons, no rainbow hues */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-white/8 bg-[#151518] p-5">
          <p className="text-[13px] text-[#A1A1AA]">Customer signals</p>
          <p className="mt-2 font-mono text-[28px] font-medium tracking-tight text-[#F4F4F5] tabular-nums">
            {signals.length}
          </p>
          <p className="mt-1 text-[12px] text-[#71717A]">
            Clustered into {themes.length} roadmap themes
          </p>
        </div>

        <div className="rounded-xl border border-white/8 bg-[#151518] p-5">
          <p className="text-[13px] text-[#A1A1AA]">ARR at risk</p>
          <p className="mt-2 font-mono text-[28px] font-medium tracking-tight text-[#E5484D] tabular-nums">
            {formatArr(totalArrAtRisk)}
          </p>
          <p className="mt-1 text-[12px] text-[#71717A]">
            {churnEscalations} explicit churn escalations
          </p>
        </div>

        <div className="rounded-xl border border-white/8 bg-[#151518] p-5">
          <p className="text-[13px] text-[#A1A1AA]">Average sentiment</p>
          <p className="mt-2 font-mono text-[28px] font-medium tracking-tight text-[#F4F4F5] tabular-nums">
            {avgSentiment >= 0 ? `+${avgSentiment.toFixed(2)}` : avgSentiment.toFixed(2)}
          </p>
          <p className="mt-1 text-[12px] text-[#71717A]">Scale -1.0 critical to +1.0 delight</p>
        </div>

        <div className="rounded-xl border border-white/8 bg-[#151518] p-5">
          <p className="text-[13px] text-[#A1A1AA]">Top RICE score</p>
          <p className="mt-2 font-mono text-[28px] font-medium tracking-tight text-[#3B82F6] tabular-nums">
            {topBet ? topBet.rice.toLocaleString() : '0'}
          </p>
          <p className="mt-1 truncate text-[12px] text-[#71717A]">
            {topBet ? topBet.title : 'No themes'}
          </p>
        </div>
      </div>

      {/* Asymmetric Action Row — primary roadmap bet (7 cols) + churn risk callout (5 cols) */}
      {topBet && topChurn && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#151518] p-6 lg:col-span-7">
            <div>
              <div className="flex items-center gap-2 text-[12px] text-[#A1A1AA]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
                <span>Highest-leverage roadmap bet · {workspaceName}</span>
              </div>
              <h2 className="mt-3 text-[18px] font-medium tracking-[-0.01em] text-[#F4F4F5]">
                {topBet.title}
              </h2>
              <p className="mt-2 text-[14px] leading-[1.6] text-[#A1A1AA]">{topBet.summary}</p>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/8 pt-4">
              <div className="flex flex-wrap items-center gap-4 font-mono text-[12px] text-[#A1A1AA] tabular-nums">
                <span className="text-[#3B82F6]">RICE {topBet.rice.toLocaleString()}</span>
                <span>{topBet.signalCount} quotes</span>
                <span>Effort {topBet.effort} PM</span>
              </div>
              <button
                type="button"
                onClick={() => onDraftPrd(topBet.id)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#F4F4F5] px-3.5 py-2 text-[13px] font-medium text-[#0E0E10] transition-colors duration-150 hover:bg-[#E4E4E7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6]"
              >
                <span>Draft 1-page PRD</span>
                <ArrowRight size={15} strokeWidth={1.5} />
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-white/8 bg-[#151518] p-6 lg:col-span-5">
            <div>
              <div className="flex items-center gap-2 text-[12px] text-[#E5484D]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E5484D]" />
                <span>Top revenue and churn risk</span>
              </div>
              <h2 className="mt-3 text-[18px] font-medium tracking-[-0.01em] text-[#F4F4F5]">
                {topChurn.title}
              </h2>
              <p className="mt-2 text-[14px] leading-[1.6] text-[#A1A1AA]">{topChurn.summary}</p>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/8 pt-4">
              <div className="flex items-center gap-3 font-mono text-[12px] tabular-nums">
                <span className="text-[#E5484D]">{formatArr(topChurn.arrAtRisk)} ARR at risk</span>
                <span className="text-[#71717A]">{topChurn.churnCount} churn flags</span>
              </div>
              <button
                type="button"
                onClick={onOpenRoadmap}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#1C1C21] px-3 py-2 text-[13px] font-medium text-[#F4F4F5] transition-colors duration-150 hover:border-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6]"
              >
                <span>Review in RICE</span>
                <ArrowRight size={15} strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Asymmetric Data Row — Primary wide RICE Leaderboard (8 cols) + Ranked Category Breakdown (4 cols) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-white/8 bg-[#151518] p-6 lg:col-span-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 className="text-[15px] font-medium text-[#F4F4F5]">RICE priority leaderboard</h3>
              <p className="mt-0.5 text-[12px] text-[#71717A]">
                Ranked by (Reach × Impact × Confidence) ÷ Effort
              </p>
            </div>
            <span className="font-mono text-[11px] text-[#71717A]">Top bet highlighted</span>
          </div>

          <div className="mt-6 space-y-4">
            {rankedThemes.map((theme, idx) => {
              const pct = Math.max((theme.rice / maxRice) * 100, 3);
              const isLeader = idx === 0;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => onDraftPrd(theme.id)}
                  className="group block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3B82F6]"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="flex items-baseline gap-2.5 min-w-0">
                      <span
                        className={`font-mono text-[12px] tabular-nums ${
                          isLeader ? 'text-[#3B82F6]' : 'text-[#71717A]'
                        }`}
                      >
                        0{idx + 1}
                      </span>
                      <span className="text-[13px] text-[#F4F4F5] transition-colors duration-150 group-hover:text-[#3B82F6]">
                        {theme.title}
                      </span>
                    </div>
                    <span
                      className={`shrink-0 font-mono text-[12px] tabular-nums ${
                        isLeader ? 'text-[#3B82F6] font-medium' : 'text-[#A1A1AA]'
                      }`}
                    >
                      {theme.rice.toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/6">
                    <div
                      className={`h-full rounded-full transition-colors duration-150 ${
                        isLeader
                          ? 'bg-[#3B82F6]'
                          : 'bg-[#52525B] group-hover:bg-[#71717A]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-white/8 bg-[#151518] p-6 lg:col-span-4">
          <h3 className="text-[15px] font-medium text-[#F4F4F5]">Signals by category</h3>
          <p className="mt-0.5 text-[12px] text-[#71717A]">
            Distribution across {signals.length} tickets and interviews
          </p>

          <div className="mt-6 space-y-4">
            {categoryCounts.map((item) => {
              const pct = Math.max((item.count / maxCategoryCount) * 100, item.count > 0 ? 6 : 0);
              const isChurn = item.category === 'Churn Risk';
              return (
                <div key={item.category}>
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="text-[#D4D4D8]">{item.category}</span>
                    <span className="font-mono text-[12px] text-[#A1A1AA] tabular-nums">
                      {item.count}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/6">
                    <div
                      className={`h-full rounded-full ${
                        isChurn ? 'bg-[#E5484D]' : 'bg-[#71717A]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
