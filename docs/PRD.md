# PRD: PulseCheck (v1.0 MVP)

- **Author:** Shaurya Singh Chauhan
- **Status:** Shipped (MVP)
- **Target Audience:** Startup PMs, Founding PMs, and Heads of Product (Seed – Series B SaaS)

---

## 1. Problem Statement
Early- and growth-stage SaaS PMs struggle to synthesize qualitative customer feedback into objective roadmap decisions. Feedback lives across Zendesk, App Store reviews, Slack, and interview transcripts. Because manual tagging takes hours, PMs either rely on recency bias or spend half their sprint planning justifying priorities to executives without linked customer evidence.

## 2. Target Persona
**"Priya" — Senior PM at a 50-person B2B SaaS Startup**
- Manages 1 engineering squad (6 engineers, 1 designer).
- Reviews 40–100 support tickets and user quotes every two weeks.
- Needs to defend roadmap trade-offs to the CEO/VP Sales using customer quotes + revenue impact, then turn approved bets into crisp 1-page PRDs.

## 3. Goals & Non-Goals (MVP Scope)
### In Scope (MVP)
- Multi-source feedback inbox with category, sentiment, and ARR-at-risk metadata.
- Raw text & `.csv`/`.txt` ingestion with automated classification and theme clustering.
- Interactive RICE prioritization matrix with live re-ranking and linked customer quotes.
- 1-click 1-page PRD generation with Markdown copy and `.md` file download.
- Built-in product telemetry event log for activation funnel verification.

### Non-Goals (Explicitly Deferred to v2)
- Live two-way Zendesk/Jira webhooks (high engineering overhead before validating core synthesis value).
- Multi-user real-time collaborative PRD editing (users prefer exporting Markdown into Notion/Linear).
- User authentication & billing (removed from MVP to maximize Time-to-First-Value in portfolio & beta demos).

## 4. Core User Stories
1. **Ingest:** As a PM, I want to paste raw customer quotes or upload a CSV and automatically see them categorized and clustered so I save 3+ hours of manual tagging.
2. **Prioritize:** As a PM, I want to adjust Reach, Impact, Confidence, and Effort sliders and immediately see how our roadmap re-ranks so I can run objective prioritization meetings.
3. **Trace Evidence:** As a PM, I want to expand any roadmap item to read the exact customer quotes and ARR at risk behind it so stakeholders trust the ranking.
4. **Execute:** As a PM, I want to generate a structured 1-page PRD (with metrics, guardrails, and rollout plan) from my top-ranked theme and export it to Markdown in one click.

## 5. Success & Guardrail Metrics
- **North Star Metric:** **Weekly PRDs Exported (`prd_exported`)** — measures end-to-end value delivery from raw feedback to actionable spec.
- **Activation Metric:** % of new sessions that complete `feedback_ingested` OR `rice_parameter_updated` AND `prd_generated` within their first 5 minutes.
- **Guardrail Metrics:**
  - API analysis & PRD generation latency P95 < 3 seconds (fallback engine < 200ms).
  - Zero failed ingestion states when `GEMINI_API_KEY` is absent or rate-limited.

## 6. Risks & Mitigations
- **LLM Hallucination Risk:** AI might invent customer pain points not present in the data.
  - *Mitigation:* Every generated PRD explicitly embeds verbatim customer quotes with author and segment attribution in Section 3.
- **Cold-Start / Empty State Risk:** First-time users rarely have a clean CSV ready during evaluation.
  - *Mitigation:* Ship with two realistic pre-loaded SaaS workspaces (**FlowPay** and **NovaDocs**) plus 1-click sample feedback lines.

## 7. Phased Rollout Plan
- **Phase 1 (Launch & Dogfood):** Deploy live on Vercel; gather qualitative feedback from 10 student/startup PM peers.
- **Phase 2 (Instrumentation & Iteration):** Connect telemetry events to PostHog; identify drop-off between `rice_parameter_updated` and `prd_generated`.
- **Phase 3 (Integrations):** Add CSV column mapping and direct Notion/Linear export webhooks based on beta feedback.
