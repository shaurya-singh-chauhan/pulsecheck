"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  CartesianGrid,
} from "recharts";
import {
  AlertTriangle,
  ArrowRight,
  DollarSign,
  MessageSquare,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { FeatureTheme, FeedbackItem } from "@/lib/types";
import { computeRiceScore, formatCurrency, getThemeMetrics } from "@/lib/analyzer";

interface OverviewTabProps {
  productName: string;
  feedback: FeedbackItem[];
  themes: FeatureTheme[];
  onGeneratePrdForTheme: (themeId: string) => void;
  onJumpToRoadmap: () => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  "Churn Risk": "#ef4444",
  Bug: "#f97316",
  "UX Friction": "#eab308",
  "Feature Request": "#6366f1",
  Praise: "#10b981",
};

export function OverviewTab({
  productName,
  feedback,
  themes,
  onGeneratePrdForTheme,
  onJumpToRoadmap,
}: OverviewTabProps) {
  const totalSignals = feedback.length;
  const churnSignals = feedback.filter((f) => f.category === "Churn Risk");
  const totalArrAtRisk = feedback
    .filter((f) => f.sentiment === "negative" || f.category === "Churn Risk")
    .reduce((acc, f) => acc + f.arrImpact, 0);

  const avgSentiment =
    totalSignals > 0
      ? Number((feedback.reduce((a, b) => a + b.sentimentScore, 0) / totalSignals).toFixed(2))
      : 0;

  const rankedThemes = [...themes]
    .map((t) => ({
      ...t,
      rice: computeRiceScore(t),
      metrics: getThemeMetrics(t.id, feedback),
    }))
    .sort((a, b) => b.rice - a.rice);

  const topTheme = rankedThemes[0];
  const topChurnTheme = [...rankedThemes].sort(
    (a, b) => b.metrics.arrAtRisk - a.metrics.arrAtRisk
  )[0];

  const categories = ["Churn Risk", "Bug", "UX Friction", "Feature Request", "Praise"];
  const categoryData = categories.map((cat) => ({
    name: cat,
    count: feedback.filter((f) => f.category === cat).length,
    color: CATEGORY_COLORS[cat],
  }));

  const riceChartData = rankedThemes.slice(0, 6).map((t) => ({
    name: t.title.length > 26 ? `${t.title.slice(0, 26)}…` : t.title,
    rice: t.rice,
    status: t.status,
  }));

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Customer Signals
            </span>
            <MessageSquare className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">{totalSignals}</p>
          <p className="mt-1 text-xs text-slate-500">
            Clustered into <span className="font-semibold text-slate-700">{themes.length}</span>{" "}
            roadmap themes
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">
              ARR at Risk
            </span>
            <DollarSign className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-rose-600">
            {formatCurrency(totalArrAtRisk)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            <span className="font-semibold text-rose-600">{churnSignals.length}</span> explicit
            churn escalations
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Avg Sentiment
            </span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <p
            className={`mt-2 text-3xl font-bold ${
              avgSentiment >= 0.15
                ? "text-emerald-600"
                : avgSentiment <= -0.15
                  ? "text-amber-600"
                  : "text-slate-900"
            }`}
          >
            {avgSentiment > 0 ? `+${avgSentiment}` : avgSentiment}
          </p>
          <p className="mt-1 text-xs text-slate-500">Scale: -1.0 (critical) to +1.0 (delight)</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">
              #1 RICE Score
            </span>
            <Sparkles className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-indigo-600">
            {topTheme ? topTheme.rice.toLocaleString() : "—"}
          </p>
          <p className="mt-1 truncate text-xs text-slate-500">
            {topTheme ? topTheme.title : "No themes yet"}
          </p>
        </div>
      </div>

      {/* Executive Action Brief */}
      {topTheme && topChurnTheme && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-700">
              <Sparkles className="h-4 w-4" />
              Highest-Leverage Roadmap Bet ({productName})
            </div>
            <h3 className="mt-2 text-lg font-bold text-slate-900">{topTheme.title}</h3>
            <p className="mt-1 text-sm text-slate-600">{topTheme.summary}</p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-3 text-xs font-medium text-slate-700">
                <span>RICE: {topTheme.rice.toLocaleString()}</span>
                <span>•</span>
                <span>{topTheme.metrics.count} user quotes</span>
                <span>•</span>
                <span>Effort: {topTheme.effort} PMs</span>
              </div>
              <button
                onClick={() => onGeneratePrdForTheme(topTheme.id)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
              >
                Draft 1-Page PRD
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-700">
              <AlertTriangle className="h-4 w-4" />
              Top Revenue / Churn Risk
            </div>
            <h3 className="mt-2 text-lg font-bold text-slate-900">{topChurnTheme.title}</h3>
            <p className="mt-1 text-sm text-slate-600">{topChurnTheme.summary}</p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-3 text-xs font-medium text-slate-700">
                <span className="text-rose-700 font-semibold">
                  {formatCurrency(topChurnTheme.metrics.arrAtRisk)} ARR at risk
                </span>
                <span>•</span>
                <span>{topChurnTheme.metrics.churnSignals} churn flags</span>
              </div>
              <button
                onClick={onJumpToRoadmap}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
              >
                Review in RICE Matrix
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900">Feedback Signals by Category</h3>
          <p className="text-xs text-slate-500">
            Distribution of incoming voice-of-customer tickets and interviews
          </p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#475569" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#475569" }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {categoryData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900">RICE Priority Leaderboard</h3>
          <p className="text-xs text-slate-500">
            Ranked by (Reach × Impact × Confidence) ÷ Effort
          </p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={riceChartData}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: "#475569" }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={150}
                  tick={{ fontSize: 11, fill: "#334155" }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="rice" fill="#4f46e5" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
