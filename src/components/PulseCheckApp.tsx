"use client";

import React, { useState } from "react";
import {
  Activity,
  BarChart3,
  FileText,
  Inbox,
  Layers,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { DATASET_PRESETS } from "@/lib/sampleData";
import {
  FeatureTheme,
  FeedbackItem,
  FeedbackSource,
  GeneratedPRD,
  TelemetryEvent,
  UserSegment,
} from "@/lib/types";
import { OverviewTab } from "./OverviewTab";
import { InboxTab } from "./InboxTab";
import { RiceRoadmapTab } from "./RiceRoadmapTab";
import { PrdStudioTab } from "./PrdStudioTab";
import { TelemetryDrawer } from "./TelemetryDrawer";

type TabId = "overview" | "inbox" | "roadmap" | "prd";

export function PulseCheckApp() {
  const [presetId, setPresetId] = useState<string>(DATASET_PRESETS[0].id);
  const currentPreset = DATASET_PRESETS.find((p) => p.id === presetId) || DATASET_PRESETS[0];

  const [feedback, setFeedback] = useState<FeedbackItem[]>(currentPreset.feedback);
  const [themes, setThemes] = useState<FeatureTheme[]>(currentPreset.themes);
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  const [selectedThemeId, setSelectedThemeId] = useState<string | null>(null);
  const [activePrd, setActivePrd] = useState<GeneratedPRD | null>(null);
  const [isGeneratingPrd, setIsGeneratingPrd] = useState(false);

  const [telemetryOpen, setTelemetryOpen] = useState(false);
  const [events, setEvents] = useState<TelemetryEvent[]>([
    {
      id: "evt-init",
      timestamp: "session start",
      name: "workspace_loaded",
      properties: { preset: DATASET_PRESETS[0].productName, signals: DATASET_PRESETS[0].feedback.length },
    },
  ]);

  const trackEvent = (name: string, properties: Record<string, string | number | boolean>) => {
    setEvents((prev) => [
      {
        id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
        name,
        properties,
      },
      ...prev,
    ]);
  };

  const handleSwitchPreset = (newId: string) => {
    const found = DATASET_PRESETS.find((p) => p.id === newId);
    if (!found) return;
    setPresetId(newId);
    setFeedback(found.feedback);
    setThemes(found.themes);
    setActivePrd(null);
    setSelectedThemeId(null);
    trackEvent("dataset_switched", {
      product: found.productName,
      signals: found.feedback.length,
      themes: found.themes.length,
    });
  };

  const handleIngestFeedback = async (
    lines: string[],
    source: FeedbackSource,
    segment: UserSegment
  ) => {
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lines, existingThemes: themes, source, segment }),
    });
    const data = await res.json();
    if (Array.isArray(data.newThemes) && data.newThemes.length > 0) {
      setThemes((prev) => [...data.newThemes, ...prev]);
    }
    if (Array.isArray(data.newFeedback) && data.newFeedback.length > 0) {
      setFeedback((prev) => [...data.newFeedback, ...prev]);
    }
    trackEvent("feedback_ingested", {
      count: lines.length,
      source,
      segment,
      engine: data.mode || "smart-engine",
      newThemesCreated: data.newThemes?.length || 0,
    });
  };

  const handleUpdateTheme = (themeId: string, patch: Partial<FeatureTheme>) => {
    setThemes((prev) => prev.map((t) => (t.id === themeId ? { ...t, ...patch } : t)));
    const changedKey = Object.keys(patch)[0] || "field";
    const changedVal = Object.values(patch)[0];
    trackEvent("rice_parameter_updated", {
      themeId,
      field: changedKey,
      value: String(changedVal),
    });
  };

  const handleGeneratePrd = async (themeId: string) => {
    const target = themes.find((t) => t.id === themeId);
    if (!target) return;
    setSelectedThemeId(themeId);
    setActiveTab("prd");
    setIsGeneratingPrd(true);
    try {
      const linkedFeedback = feedback.filter((f) => f.themeId === themeId);
      const res = await fetch("/api/generate-prd", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName: currentPreset.productName,
          theme: target,
          linkedFeedback,
        }),
      });
      const prd: GeneratedPRD = await res.json();
      setActivePrd(prd);
      trackEvent("prd_generated", {
        themeTitle: target.title,
        linkedQuotes: linkedFeedback.length,
        engine: prd.mode,
      });
    } finally {
      setIsGeneratingPrd(false);
    }
  };

  const navItems: { id: TabId; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: "overview", label: "Signal Overview", icon: <BarChart3 className="h-4 w-4" /> },
    {
      id: "inbox",
      label: "Feedback Inbox",
      icon: <Inbox className="h-4 w-4" />,
      badge: feedback.length,
    },
    {
      id: "roadmap",
      label: "RICE Roadmap",
      icon: <SlidersHorizontal className="h-4 w-4" />,
      badge: themes.length,
    },
    { id: "prd", label: "AI PRD Studio", icon: <FileText className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold tracking-tight text-slate-900">
                  PulseCheck
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700">
                  <Sparkles className="h-2.5 w-2.5" />
                  AI PM Hub
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Customer Feedback → RICE Prioritization → 1-Page PRDs
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Dataset Preset Switcher */}
            <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs">
              <span className="font-medium text-slate-500">Workspace:</span>
              <select
                value={presetId}
                onChange={(e) => handleSwitchPreset(e.target.value)}
                className="bg-transparent font-bold text-slate-800 outline-none"
              >
                {DATASET_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.productName} ({p.feedback.length} signals)
                  </option>
                ))}
              </select>
            </div>

            {/* Telemetry Button */}
            <button
              onClick={() => setTelemetryOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Activity className="h-3.5 w-3.5 text-emerald-600" />
              Events ({events.length})
            </button>
          </div>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <nav className="flex gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    trackEvent("tab_viewed", { tab: item.id });
                  }}
                  className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold transition ${
                    isActive
                      ? "border-indigo-600 text-indigo-600"
                      : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800"
                  }`}
                >
                  {item.icon}
                  {item.label}
                  {typeof item.badge === "number" && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                        isActive
                          ? "bg-indigo-100 text-indigo-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Workspace Context Bar */}
      <div className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs sm:px-6">
          <p className="text-slate-600">
            <strong className="text-slate-900">{currentPreset.productName}</strong> —{" "}
            {currentPreset.tagline}
          </p>
          <span className="text-[11px] text-slate-400">
            Built by Shaurya Singh Chauhan • Product Management Portfolio Project
          </span>
        </div>
      </div>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {activeTab === "overview" && (
          <OverviewTab
            productName={currentPreset.productName}
            feedback={feedback}
            themes={themes}
            onGeneratePrdForTheme={handleGeneratePrd}
            onJumpToRoadmap={() => setActiveTab("roadmap")}
          />
        )}

        {activeTab === "inbox" && (
          <InboxTab
            feedback={feedback}
            themes={themes}
            onIngestFeedback={handleIngestFeedback}
          />
        )}

        {activeTab === "roadmap" && (
          <RiceRoadmapTab
            themes={themes}
            feedback={feedback}
            onUpdateTheme={handleUpdateTheme}
            onGeneratePrd={handleGeneratePrd}
          />
        )}

        {activeTab === "prd" && (
          <PrdStudioTab
            themes={themes}
            feedback={feedback}
            activePrd={activePrd}
            selectedThemeId={selectedThemeId}
            isGenerating={isGeneratingPrd}
            onGeneratePrd={handleGeneratePrd}
            onExportPrd={(themeTitle, format) =>
              trackEvent("prd_exported", { themeTitle, format })
            }
          />
        )}
      </main>

      <TelemetryDrawer
        open={telemetryOpen}
        events={events}
        onClose={() => setTelemetryOpen(false)}
      />
    </div>
  );
}
