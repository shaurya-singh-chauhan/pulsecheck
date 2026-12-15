'use client';

import { useEffect, useState } from 'react';
import { Activity, BarChart3, FileText, Inbox, Layers, SlidersHorizontal } from 'lucide-react';
import {
  WORKSPACE_PRESETS,
  formatLocalTime,
  type FeedbackSignal,
  type RoadmapTheme,
  type TelemetryEvent,
} from '@/lib/pulsecheckData';
import { OverviewTab } from './OverviewTab';
import { InboxTab } from './InboxTab';
import { RoadmapTab } from './RiceRoadmapTab';
import { PrdStudioTab } from './PrdStudioTab';
import { EventsDrawer } from './TelemetryDrawer';

type TabId = 'overview' | 'inbox' | 'roadmap' | 'prd';

export function PulseCheckApp() {
  const [workspaceId, setWorkspaceId] = useState<'flowpay' | 'novadocs'>('flowpay');
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [selectedPrdThemeId, setSelectedPrdThemeId] = useState<string | null>(null);
  const [eventsOpen, setEventsOpen] = useState(false);

  const [signalsByWorkspace, setSignalsByWorkspace] = useState<
    Record<'flowpay' | 'novadocs', FeedbackSignal[]>
  >({
    flowpay: WORKSPACE_PRESETS[0].signals,
    novadocs: WORKSPACE_PRESETS[1].signals,
  });

  const [themesByWorkspace, setThemesByWorkspace] = useState<
    Record<'flowpay' | 'novadocs', RoadmapTheme[]>
  >({
    flowpay: WORKSPACE_PRESETS[0].themes,
    novadocs: WORKSPACE_PRESETS[1].themes,
  });

  const [events, setEvents] = useState<TelemetryEvent[]>([]);

  useEffect(() => {
    setEvents([
      {
        id: 'ev-init',
        name: 'workspace_loaded',
        timestamp: formatLocalTime(),
        payload: { preset: 'FlowPay', signals: 15, themes: 5 },
      },
    ]);
  }, []);

  const workspace = WORKSPACE_PRESETS.find((w) => w.id === workspaceId) ?? WORKSPACE_PRESETS[0];
  const signals = signalsByWorkspace[workspaceId];
  const themes = themesByWorkspace[workspaceId];

  const logEvent = (name: string, payload: Record<string, string | number | boolean>) => {
    setEvents((prev) => [
      {
        id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name,
        timestamp: formatLocalTime(),
        payload,
      },
      ...prev,
    ]);
  };

  const handleWorkspaceChange = (nextId: 'flowpay' | 'novadocs') => {
    setWorkspaceId(nextId);
    setSelectedPrdThemeId(null);
    const nextPreset = WORKSPACE_PRESETS.find((w) => w.id === nextId)!;
    logEvent('workspace_switched', {
      preset: nextPreset.name,
      signals: signalsByWorkspace[nextId].length,
    });
  };

  const handleTabChange = (tab: TabId) => {
    setActiveTab(tab);
    logEvent('tab_viewed', { tab, workspace: workspace.name });
  };

  const handleDraftPrd = (themeId: string) => {
    setSelectedPrdThemeId(themeId);
    setActiveTab('prd');
    const theme = themes.find((t) => t.id === themeId);
    logEvent('prd_drafted', {
      theme_id: themeId,
      theme_title: theme?.title ?? themeId,
    });
  };

  const handleAddSignal = (input: Omit<FeedbackSignal, 'id' | 'date'>) => {
    const today = new Date().toISOString().slice(0, 10);
    const created: FeedbackSignal = {
      ...input,
      id: `sig-${Date.now()}`,
      date: today,
    };
    setSignalsByWorkspace((prev) => ({
      ...prev,
      [workspaceId]: [created, ...prev[workspaceId]],
    }));
    logEvent('feedback_ingested', {
      category: created.category,
      theme_id: created.themeId,
      arr_at_risk: created.arrAtRisk,
    });
  };

  const handleUpdateTheme = (id: string, patch: Partial<RoadmapTheme>) => {
    setThemesByWorkspace((prev) => ({
      ...prev,
      [workspaceId]: prev[workspaceId].map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
    logEvent('rice_updated', { theme_id: id, field: Object.keys(patch).join(',') });
  };

  const tabs: { id: TabId; label: string; count?: number; icon: typeof BarChart3 }[] = [
    { id: 'overview', label: 'Signal overview', icon: BarChart3 },
    { id: 'inbox', label: 'Feedback inbox', count: signals.length, icon: Inbox },
    { id: 'roadmap', label: 'RICE roadmap', count: themes.length, icon: SlidersHorizontal },
    { id: 'prd', label: 'PRD studio', icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-[#0E0E10] text-[#F4F4F5]">
      <header className="sticky top-0 z-30 border-b border-white/8 bg-[#0E0E10]/95 backdrop-blur-sm">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#151518] text-[#F4F4F5]">
                <Layers size={16} strokeWidth={1.5} />
              </div>
              <div>
                <h1 className="text-[15px] font-medium tracking-[-0.01em] text-[#F4F4F5]">
                  PulseCheck
                </h1>
                <p className="hidden text-[12px] text-[#71717A] sm:block">
                  Customer feedback to RICE prioritization and 1-page PRDs
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <label className="hidden text-[12px] text-[#71717A] sm:inline" htmlFor="ws-select">
                Workspace
              </label>
              <select
                id="ws-select"
                value={workspaceId}
                onChange={(e) => handleWorkspaceChange(e.target.value as 'flowpay' | 'novadocs')}
                className="rounded-lg border border-white/10 bg-[#151518] px-3 py-1.5 text-[13px] text-[#F4F4F5] focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="flowpay">
                  FlowPay ({signalsByWorkspace.flowpay.length} signals)
                </option>
                <option value="novadocs">
                  NovaDocs ({signalsByWorkspace.novadocs.length} signals)
                </option>
              </select>

              <button
                type="button"
                onClick={() => setEventsOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#151518] px-3 py-1.5 text-[13px] text-[#D4D4D8] transition-colors duration-150 hover:border-white/20 hover:text-[#F4F4F5]"
              >
                <Activity size={15} strokeWidth={1.5} className="text-[#3B82F6]" />
                <span>Events</span>
                <span className="font-mono text-[11px] text-[#71717A] tabular-nums">
                  {events.length}
                </span>
              </button>
            </div>
          </div>

          <nav aria-label="Workspace sections" className="-mb-px flex items-center gap-6 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabChange(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-2 border-b-2 py-3 text-[13px] font-medium transition-colors duration-150 ${
                    active
                      ? 'border-[#3B82F6] text-[#F4F4F5]'
                      : 'border-transparent text-[#A1A1AA] hover:text-[#F4F4F5]'
                  }`}
                >
                  <Icon size={15} strokeWidth={1.5} />
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span className="font-mono text-[11px] text-[#71717A] tabular-nums">
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <div className="border-b border-white/6 bg-[#121215]">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2 px-5 py-2.5 text-[12px] sm:px-8">
          <span className="text-[#D4D4D8]">
            {workspace.name} <span className="text-[#71717A]">— {workspace.subtitle}</span>
          </span>
          <span className="text-[#71717A]">
            Built by Shaurya Singh Chauhan · Product Management Portfolio Project
          </span>
        </div>
      </div>

      <main className="mx-auto max-w-[1280px] px-5 py-6 sm:px-8">
        {activeTab === 'overview' && (
          <OverviewTab
            workspaceName={workspace.name}
            signals={signals}
            themes={themes}
            onDraftPrd={handleDraftPrd}
            onOpenRoadmap={() => handleTabChange('roadmap')}
          />
        )}

        {activeTab === 'inbox' && (
          <InboxTab
            signals={signals}
            themes={themes}
            onAddSignal={handleAddSignal}
            onJumpToTheme={handleDraftPrd}
          />
        )}

        {activeTab === 'roadmap' && (
          <RoadmapTab
            themes={themes}
            signals={signals}
            onUpdateTheme={handleUpdateTheme}
            onDraftPrd={handleDraftPrd}
          />
        )}

        {activeTab === 'prd' && (
          <PrdStudioTab
            workspaceName={workspace.name}
            themes={themes}
            signals={signals}
            selectedThemeId={selectedPrdThemeId}
            onSelectTheme={(id) => {
              setSelectedPrdThemeId(id);
              logEvent('prd_selected', { theme_id: id });
            }}
          />
        )}
      </main>

      <EventsDrawer open={eventsOpen} events={events} onClose={() => setEventsOpen(false)} />
    </div>
  );
}
