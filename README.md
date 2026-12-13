# PulseCheck — AI User Feedback & Roadmap Prioritizer

> **Turn scattered customer feedback into RICE-prioritized roadmaps and evidence-backed 1-page PRDs in seconds.**

🚀 **Live Demo:** [https://pulsecheck-alpha-lake.vercel.app](https://pulsecheck-alpha-lake.vercel.app/)

Built as an end-to-end **Product Management + AI Engineering** portfolio project by **Shaurya Singh Chauhan** (B.Tech CS — AI & ML, VIT-AP).

---

## The Problem
Product Managers at fast-growing SaaS startups receive customer feedback across **5+ fragmented channels** (Zendesk tickets, App Store reviews, Slack communities, NPS surveys, and user interview notes). Every sprint planning cycle, PMs spend **4–6 hours** manually tagging spreadsheets, guessing which requests threaten revenue, and writing PRDs from scratch—often relying on the loudest stakeholder instead of quantified customer evidence.

## The Solution
**PulseCheck** closes the loop from raw voice-of-customer (VoC) to execution-ready specs in one workspace:
1. **Signal Overview & Revenue Risk:** Surfaces total customer signals, **ARR at risk** from churn escalations, sentiment distribution, and the #1 RICE priority at a glance.
2. **Feedback Inbox & Live Ingestion:** Paste raw customer quotes or upload `.csv`/`.txt` exports. PulseCheck automatically classifies category (`Churn Risk`, `Bug`, `UX Friction`, `Feature Request`, `Praise`), scores sentiment, and clusters quotes into roadmap themes.
3. **Interactive RICE Prioritization Matrix:** Live sliders for **Reach, Impact, Confidence, and Effort** that dynamically re-rank the roadmap while keeping direct traceability to the underlying customer quotes.
4. **AI PRD Studio:** Generates structured, executive-ready **1-page PRDs** (Problem Statement, Voice of Customer Quotes, User Stories, North Star & Guardrail Metrics, Trade-offs, and Phased Rollout) with 1-click Markdown copy/export.
5. **Built-in Product Telemetry Stream:** Tracks live PM product events (`feedback_ingested`, `rice_parameter_updated`, `prd_generated`, `prd_exported`) in a real-time Event Log drawer.

---

## Product Documentation (PM Artifacts)
This repository is structured like a real product team's workspace:
- 📄 **[Product Requirements Document (`docs/PRD.md`)](./docs/PRD.md)** — Problem statement, target personas, MVP vs. non-goals, trade-offs, and phased rollout plan.
- 📊 **[Metrics & A/B Experimentation Spec (`docs/METRICS_AND_EXPERIMENTS.md`)](./docs/METRICS_AND_EXPERIMENTS.md)** — North Star Metric, AARRR funnel, event taxonomy, and 2 A/B test hypotheses.
- 🔍 **[User Research & JTBD (`docs/USER_RESEARCH.md`)](./docs/USER_RESEARCH.md)** — PM workflow audit, Jobs-to-be-Done, and key insights that shaped the UI.

---

## Key Product Decisions & Trade-offs
| Decision | Why We Chose It | Trade-off Accepted |
| :--- | :--- | :--- |
| **Dual-Mode AI Engine (Gemini 2.5 Flash + Local NLP Fallback)** | Recruiters, founders, and PMs testing the live demo get an instant, zero-friction experience without needing an API key, while self-hosters can plug in `GEMINI_API_KEY` for live LLM synthesis. | Local fallback uses deterministic keyword clustering rather than semantic embeddings. |
| **ARR-at-Risk Weighting alongside RICE** | Pure ticket volume biases toward free users; surfacing ARR-at-risk prevents Enterprise churn signals from getting buried. | Requires CRM/segment metadata during ingestion (simulated via segment defaults in MVP). |
| **1-Page PRD Export to Markdown** | PMs already live in Notion, Linear, and Confluence—forcing a proprietary doc editor creates adoption friction. | No collaborative rich-text editing inside PulseCheck v1. |

---

## Tech Stack
- **Framework:** Next.js (App Router) + React + TypeScript
- **Styling & Icons:** Tailwind CSS + Lucide React
- **Data Visualization:** Recharts
- **AI Engine:** Google Gemini 2.5 Flash REST API (with automatic deterministic local fallback)

---

## Running Locally

```bash
# 1. Clone the repository
git clone https://github.com/shaurya-singh-chauhan/pulsecheck.git
cd pulsecheck

# 2. Install dependencies
npm install

# 3. (Optional) Configure Gemini API key
cp .env.example .env.local
# Add GEMINI_API_KEY=your_key_here to .env.local (optional — works without it!)

# 4. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to explore the **FlowPay** and **NovaDocs** workspaces.

---

## Roadmap (v2 Ideas)
- Direct OAuth integrations with Zendesk, Intercom, and Linear.
- Semantic vector clustering using embeddings for 1,000+ ticket batches.
- Slack digest bot for weekly executive VoC summaries.
