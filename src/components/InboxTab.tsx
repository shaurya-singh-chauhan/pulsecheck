"use client";

import React, { useState } from "react";
import {
  Filter,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import {
  FeatureTheme,
  FeedbackCategory,
  FeedbackItem,
  FeedbackSource,
  Sentiment,
  UserSegment,
} from "@/lib/types";
import { formatCurrency } from "@/lib/analyzer";

interface InboxTabProps {
  feedback: FeedbackItem[];
  themes: FeatureTheme[];
  onIngestFeedback: (
    lines: string[],
    source: FeedbackSource,
    segment: UserSegment
  ) => Promise<void>;
}

const SAMPLE_PASTE = `Our finance team keeps asking for SSO with Okta before we upgrade to 500 seats.
The receipt scanner still crashes whenever I attach 6+ photos from a business trip on iOS.
Love the clean dashboard! Adding a Slack button to approve reimbursements would save me 2 hours every Friday.`;

export function InboxTab({ feedback, themes, onIngestFeedback }: InboxTabProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [sentimentFilter, setSentimentFilter] = useState<string>("All");
  const [showIngest, setShowIngest] = useState(false);

  const [rawText, setRawText] = useState("");
  const [source, setSource] = useState<FeedbackSource>("User Interview");
  const [segment, setSegment] = useState<UserSegment>("Enterprise");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const themeMap = new Map(themes.map((t) => [t.id, t.title]));

  const filtered = feedback.filter((item) => {
    const matchesSearch =
      item.text.toLowerCase().includes(search.toLowerCase()) ||
      item.author.toLowerCase().includes(search.toLowerCase()) ||
      (themeMap.get(item.themeId) || "").toLowerCase().includes(search.toLowerCase());
    const matchesCat = categoryFilter === "All" || item.category === categoryFilter;
    const matchesSent = sentimentFilter === "All" || item.sentiment === sentimentFilter;
    return matchesSearch && matchesCat && matchesSent;
  });

  const handleAnalyze = async () => {
    const lines = rawText
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.length > 8);
    if (lines.length === 0) return;
    setIsAnalyzing(true);
    try {
      await onIngestFeedback(lines, source, segment);
      setRawText("");
      setShowIngest(false);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || "");
      // Basic CSV/TXT line extraction
      const lines = content
        .split(/\r?\n/)
        .map((l) => l.replace(/^"|"$/g, "").trim())
        .filter((l) => l.length > 8 && !l.toLowerCase().startsWith("feedback,"));
      setRawText(lines.join("\n"));
    };
    reader.readAsText(file);
  };

  const getCategoryStyle = (cat: FeedbackCategory) => {
    switch (cat) {
      case "Churn Risk":
        return "bg-rose-100 text-rose-700 border-rose-200";
      case "Bug":
        return "bg-orange-100 text-orange-700 border-orange-200";
      case "UX Friction":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "Feature Request":
        return "bg-indigo-100 text-indigo-700 border-indigo-200";
      case "Praise":
        return "bg-emerald-100 text-emerald-700 border-emerald-200";
    }
  };

  const getSentimentDot = (s: Sentiment) => {
    if (s === "positive") return "bg-emerald-500";
    if (s === "negative") return "bg-rose-500";
    return "bg-slate-400";
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search quotes, authors, or clustered themes..."
            className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Filter className="h-3.5 w-3.5" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-700 outline-none"
            >
              <option value="All">All Categories</option>
              <option value="Churn Risk">Churn Risk</option>
              <option value="Bug">Bug</option>
              <option value="UX Friction">UX Friction</option>
              <option value="Feature Request">Feature Request</option>
              <option value="Praise">Praise</option>
            </select>
          </div>

          <select
            value={sentimentFilter}
            onChange={(e) => setSentimentFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-700 outline-none"
          >
            <option value="All">All Sentiment</option>
            <option value="negative">Negative</option>
            <option value="neutral">Neutral</option>
            <option value="positive">Positive</option>
          </select>

          <button
            onClick={() => setShowIngest((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
          >
            {showIngest ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            {showIngest ? "Close" : "Ingest Feedback"}
          </button>
        </div>
      </div>

      {/* Ingestion Panel */}
      {showIngest && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <Sparkles className="h-4 w-4 text-indigo-600" />
                Ingest & Auto-Cluster Raw Customer Feedback
              </h3>
              <p className="text-xs text-slate-600">
                Paste one quote per line (from Zendesk, App Store, interviews, or CSV). PulseCheck
                automatically classifies sentiment, flags churn risk, and clusters into themes.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRawText(SAMPLE_PASTE)}
                className="rounded-md border border-indigo-200 bg-white px-2.5 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-50"
              >
                Load Sample Lines
              </button>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                <Upload className="h-3.5 w-3.5" />
                Upload .TXT / .CSV
                <input
                  type="file"
                  accept=".txt,.csv"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <textarea
            rows={4}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Paste raw customer feedback (one item per line)..."
            className="mt-3 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                Source:
                <select
                  value={source}
                  onChange={(e) => setSource(e.target.value as FeedbackSource)}
                  className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-slate-800"
                >
                  <option value="User Interview">User Interview</option>
                  <option value="Zendesk">Zendesk</option>
                  <option value="App Store">App Store</option>
                  <option value="Slack Community">Slack Community</option>
                  <option value="NPS Survey">NPS Survey</option>
                </select>
              </label>

              <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                Segment:
                <select
                  value={segment}
                  onChange={(e) => setSegment(e.target.value as UserSegment)}
                  className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-slate-800"
                >
                  <option value="Enterprise">Enterprise</option>
                  <option value="Pro">Pro</option>
                  <option value="Power User">Power User</option>
                  <option value="Free">Free</option>
                </select>
              </label>
            </div>

            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing || rawText.trim().length < 9}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Analyzing & Clustering...
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  Analyze & Cluster
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Feedback List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>
            Showing <strong className="text-slate-800">{filtered.length}</strong> of{" "}
            {feedback.length} customer signals
          </span>
        </div>

        {filtered.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-slate-300"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getCategoryStyle(
                    item.category
                  )}`}
                >
                  {item.category}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                  <span className={`h-2 w-2 rounded-full ${getSentimentDot(item.sentiment)}`} />
                  {item.sentiment} ({item.sentimentScore > 0 ? `+${item.sentimentScore}` : item.sentimentScore})
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                  {item.source}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-medium text-slate-700">{item.segment}</span>
                {item.arrImpact > 0 && (
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-700">
                    {formatCurrency(item.arrImpact)} ARR
                  </span>
                )}
                <span>• {item.date}</span>
              </div>
            </div>

            <p className="mt-2.5 text-sm leading-relaxed text-slate-800">&ldquo;{item.text}&rdquo;</p>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs">
              <span className="text-slate-500">
                <strong className="text-slate-700">{item.author}</strong> — {item.role}
              </span>
              <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700">
                Cluster: {themeMap.get(item.themeId) || "Unassigned"}
              </span>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            No customer feedback matches your current filters.
          </div>
        )}
      </div>
    </div>
  );
}
