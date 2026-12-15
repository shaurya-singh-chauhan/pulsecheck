'use client';

import { useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import {
  formatArr,
  getSentimentLabel,
  type FeedbackCategory,
  type FeedbackSignal,
  type RoadmapTheme,
  type SentimentLabel,
} from '@/lib/pulsecheckData';

interface InboxTabProps {
  signals: FeedbackSignal[];
  themes: RoadmapTheme[];
  onAddSignal: (signal: Omit<FeedbackSignal, 'id' | 'date'>) => void;
  onJumpToTheme: (themeId: string) => void;
}

const CATEGORIES: FeedbackCategory[] = [
  'Churn Risk',
  'Bug',
  'UX Friction',
  'Feature Request',
  'Praise',
];

export function InboxTab({ signals, themes, onAddSignal, onJumpToTheme }: InboxTabProps) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | FeedbackCategory>('All');
  const [sentimentFilter, setSentimentFilter] = useState<'All' | SentimentLabel>('All');
  const [ingestOpen, setIngestOpen] = useState(false);

  const [newQuote, setNewQuote] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newCategory, setNewCategory] = useState<FeedbackCategory>('UX Friction');
  const [newThemeId, setNewThemeId] = useState(themes[0]?.id ?? '');
  const [newArr, setNewArr] = useState('0');

  const themeMap = new Map(themes.map((t) => [t.id, t.title]));

  const filtered = signals.filter((s) => {
    const label = getSentimentLabel(s.sentimentScore);
    if (categoryFilter !== 'All' && s.category !== categoryFilter) return false;
    if (sentimentFilter !== 'All' && label !== sentimentFilter) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      const themeTitle = (themeMap.get(s.themeId) ?? '').toLowerCase();
      return (
        s.quote.toLowerCase().includes(q) ||
        s.author.toLowerCase().includes(q) ||
        s.role.toLowerCase().includes(q) ||
        themeTitle.includes(q)
      );
    }
    return true;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuote.trim() || !newAuthor.trim()) return;
    const score =
      newCategory === 'Praise' ? 0.8 : newCategory === 'Churn Risk' ? -0.85 : -0.45;
    onAddSignal({
      quote: newQuote.trim(),
      author: newAuthor.trim(),
      role: newRole.trim() || 'Customer',
      source: 'User Interview',
      category: newCategory,
      sentimentScore: score,
      plan: Number(newArr) >= 30000 ? 'Enterprise' : 'Pro',
      arrAtRisk: Math.max(0, Number(newArr) || 0),
      themeId: newThemeId || themes[0]?.id || '',
    });
    setNewQuote('');
    setNewAuthor('');
    setNewRole('');
    setNewArr('0');
    setIngestOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#151518] p-3">
        <div className="flex flex-1 flex-wrap items-center gap-2.5 min-w-[240px]">
          <div className="relative flex-1 min-w-[200px]">
            <Search
              size={15}
              strokeWidth={1.5}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search quotes, authors, or themes"
              className="w-full rounded-lg border border-white/10 bg-[#0E0E10] py-2 pl-9 pr-3 text-[13px] text-[#F4F4F5] placeholder:text-[#71717A] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'All' | FeedbackCategory)}
            aria-label="Filter by category"
            className="rounded-lg border border-white/10 bg-[#0E0E10] px-3 py-2 text-[13px] text-[#D4D4D8] focus:border-[#3B82F6] focus:outline-none"
          >
            <option value="All">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={sentimentFilter}
            onChange={(e) => setSentimentFilter(e.target.value as 'All' | SentimentLabel)}
            aria-label="Filter by sentiment"
            className="rounded-lg border border-white/10 bg-[#0E0E10] px-3 py-2 text-[13px] text-[#D4D4D8] focus:border-[#3B82F6] focus:outline-none"
          >
            <option value="All">All sentiment</option>
            <option value="Negative">Negative</option>
            <option value="Neutral">Neutral</option>
            <option value="Positive">Positive</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => setIngestOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#F4F4F5] px-3.5 py-2 text-[13px] font-medium text-[#0E0E10] transition-colors duration-150 hover:bg-[#E4E4E7]"
        >
          {ingestOpen ? <X size={15} strokeWidth={1.5} /> : <Plus size={15} strokeWidth={1.5} />}
          <span>{ingestOpen ? 'Close' : 'Ingest feedback'}</span>
        </button>
      </div>

      {/* Inline Ingest Form */}
      {ingestOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-white/12 bg-[#151518] p-5 space-y-4"
        >
          <p className="text-[14px] font-medium text-[#F4F4F5]">Add customer signal</p>
          <textarea
            required
            rows={2}
            value={newQuote}
            onChange={(e) => setNewQuote(e.target.value)}
            placeholder="Paste raw customer quote or support ticket excerpt"
            className="w-full rounded-lg border border-white/10 bg-[#0E0E10] p-3 text-[13px] text-[#F4F4F5] placeholder:text-[#71717A] focus:border-[#3B82F6] focus:outline-none"
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <input
              required
              type="text"
              value={newAuthor}
              onChange={(e) => setNewAuthor(e.target.value)}
              placeholder="Author name"
              className="rounded-lg border border-white/10 bg-[#0E0E10] px-3 py-2 text-[13px] text-[#F4F4F5] placeholder:text-[#71717A] focus:border-[#3B82F6] focus:outline-none"
            />
            <input
              type="text"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              placeholder="Role (e.g. VP Finance)"
              className="rounded-lg border border-white/10 bg-[#0E0E10] px-3 py-2 text-[13px] text-[#F4F4F5] placeholder:text-[#71717A] focus:border-[#3B82F6] focus:outline-none"
            />
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as FeedbackCategory)}
              className="rounded-lg border border-white/10 bg-[#0E0E10] px-3 py-2 text-[13px] text-[#D4D4D8] focus:border-[#3B82F6] focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={newThemeId}
              onChange={(e) => setNewThemeId(e.target.value)}
              className="rounded-lg border border-white/10 bg-[#0E0E10] px-3 py-2 text-[13px] text-[#D4D4D8] focus:border-[#3B82F6] focus:outline-none"
            >
              {themes.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
            <input
              type="number"
              min="0"
              step="1000"
              value={newArr}
              onChange={(e) => setNewArr(e.target.value)}
              placeholder="ARR at risk ($)"
              className="rounded-lg border border-white/10 bg-[#0E0E10] px-3 py-2 font-mono text-[13px] text-[#F4F4F5] placeholder:text-[#71717A] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-lg bg-[#F4F4F5] px-4 py-2 text-[13px] font-medium text-[#0E0E10] transition-colors duration-150 hover:bg-[#E4E4E7]"
            >
              Save signal
            </button>
          </div>
        </form>
      )}

      <p className="font-mono text-[12px] text-[#71717A] tabular-nums">
        Showing {filtered.length} of {signals.length} signals
      </p>

      {/* Clean hairline list — no 6-pill clutter */}
      <div className="divide-y divide-white/8 overflow-hidden rounded-xl border border-white/8 bg-[#151518]">
        {filtered.map((signal) => {
          const sentiment = getSentimentLabel(signal.sentimentScore);
          const dotColor =
            sentiment === 'Negative'
              ? 'bg-[#E5484D]'
              : sentiment === 'Positive'
                ? 'bg-[#30A46C]'
                : 'bg-[#71717A]';

          return (
            <div key={signal.id} className="p-5 transition-colors duration-150 hover:bg-white/[0.02]">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`font-medium ${
                      signal.category === 'Churn Risk' ? 'text-[#E5484D]' : 'text-[#D4D4D8]'
                    }`}
                  >
                    {signal.category}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[#A1A1AA] tabular-nums">
                    <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
                    {sentiment} ({signal.sentimentScore.toFixed(2)})
                  </span>
                  <span className="text-[#71717A]">{signal.source}</span>
                </div>

                <div className="flex items-center gap-3 font-mono text-[#71717A] tabular-nums">
                  <span>{signal.plan}</span>
                  {signal.arrAtRisk > 0 && (
                    <span className="text-[#E5484D]">{formatArr(signal.arrAtRisk)} ARR</span>
                  )}
                  <span>{signal.date}</span>
                </div>
              </div>

              <p className="mt-3 text-[14px] leading-[1.6] text-[#F4F4F5]">“{signal.quote}”</p>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px]">
                <span className="text-[#A1A1AA]">
                  {signal.author} <span className="text-[#71717A]">— {signal.role}</span>
                </span>
                <button
                  type="button"
                  onClick={() => onJumpToTheme(signal.themeId)}
                  className="text-[#3B82F6] transition-colors duration-150 hover:text-[#60A5FA]"
                >
                  Cluster: {themeMap.get(signal.themeId) ?? 'Unassigned'}
                </button>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="p-8 text-center text-[13px] text-[#71717A]">
            No customer signals match the current filters.
          </div>
        )}
      </div>
    </div>
  );
}
