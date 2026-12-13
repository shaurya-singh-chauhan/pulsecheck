import {
  FeatureTheme,
  FeedbackCategory,
  FeedbackItem,
  FeedbackSource,
  GeneratedPRD,
  Sentiment,
  UserSegment,
} from "./types";

export function computeRiceScore(theme: Pick<FeatureTheme, "reach" | "impact" | "confidence" | "effort">): number {
  const safeEffort = Math.max(theme.effort, 0.25);
  const raw = (theme.reach * theme.impact * (theme.confidence / 100)) / safeEffort;
  return Math.round(raw);
}

export function formatCurrency(amount: number): string {
  if (amount >= 1000000) return `$${(amount / 1000000).toFixed(1)}M`;
  if (amount >= 1000) return `$${Math.round(amount / 1000)}k`;
  return `$${amount}`;
}

export function getThemeMetrics(themeId: string, feedback: FeedbackItem[]) {
  const items = feedback.filter((f) => f.themeId === themeId);
  const count = items.length;
  const avgSentiment =
    count > 0
      ? Number((items.reduce((acc, i) => acc + i.sentimentScore, 0) / count).toFixed(2))
      : 0;
  const churnSignals = items.filter((i) => i.category === "Churn Risk").length;
  const arrAtRisk = items
    .filter((i) => i.sentiment === "negative" || i.category === "Churn Risk")
    .reduce((acc, i) => acc + i.arrImpact, 0);

  return { items, count, avgSentiment, churnSignals, arrAtRisk };
}

const NEGATIVE_KEYWORDS = [
  "crash",
  "froze",
  "bug",
  "broken",
  "slow",
  "hate",
  "terrible",
  "worst",
  "cancel",
  "churn",
  "switching",
  "evaluating",
  "lost",
  "wiped",
  "annoying",
  "missing",
  "wrong",
  "hallucinated",
  "manual",
  "waste",
  "blocker",
];

const POSITIVE_KEYWORDS = [
  "love",
  "great",
  "awesome",
  "fast",
  "clean",
  "best",
  "super",
  "10/10",
  "helpful",
  "crisp",
  "smooth",
];

const CHURN_KEYWORDS = [
  "cancel",
  "churn",
  "renewal",
  "switching",
  "evaluating",
  "moving back",
  "escalating",
  "leave",
];

const BUG_KEYWORDS = ["crash", "froze", "bug", "error", "wiped", "broken", "overwrote", "fail"];
const FRICTION_KEYWORDS = ["manual", "takes", "dropdown", "confusing", "friction", "eyeball", "hard to", "re-read"];

export function classifyFeedbackLocally(
  rawLines: string[],
  existingThemes: FeatureTheme[],
  defaultSource: FeedbackSource = "User Interview",
  defaultSegment: UserSegment = "Pro"
): { newFeedback: FeedbackItem[]; newThemes: FeatureTheme[] } {
  const newFeedback: FeedbackItem[] = [];
  const createdThemes: FeatureTheme[] = [];
  const allThemes = [...existingThemes];

  rawLines
    .map((l) => l.trim())
    .filter((l) => l.length > 8)
    .forEach((line, idx) => {
      const lower = line.toLowerCase();

      // Sentiment scoring
      const negHits = NEGATIVE_KEYWORDS.filter((k) => lower.includes(k)).length;
      const posHits = POSITIVE_KEYWORDS.filter((k) => lower.includes(k)).length;
      let sentiment: Sentiment = "neutral";
      let sentimentScore = 0;
      if (negHits > posHits) {
        sentiment = "negative";
        sentimentScore = Math.max(-0.95, Number((-0.35 - negHits * 0.18).toFixed(2)));
      } else if (posHits > negHits) {
        sentiment = "positive";
        sentimentScore = Math.min(0.95, Number((0.35 + posHits * 0.18).toFixed(2)));
      }

      // Category classification
      let category: FeedbackCategory = "Feature Request";
      if (CHURN_KEYWORDS.some((k) => lower.includes(k))) {
        category = "Churn Risk";
      } else if (BUG_KEYWORDS.some((k) => lower.includes(k))) {
        category = "Bug";
      } else if (FRICTION_KEYWORDS.some((k) => lower.includes(k))) {
        category = "UX Friction";
      } else if (sentiment === "positive" && negHits === 0) {
        category = "Praise";
      }

      // Match to closest existing theme by keyword overlap
      let bestThemeId = "";
      let bestScore = 0;
      const lineWords = new Set(lower.split(/[^a-z0-9]+/).filter((w) => w.length > 3));

      for (const t of allThemes) {
        const themeText = `${t.title} ${t.summary} ${t.proposedSolution}`.toLowerCase();
        const themeWords = themeText.split(/[^a-z0-9]+/).filter((w) => w.length > 3);
        let overlap = 0;
        for (const tw of themeWords) {
          if (lineWords.has(tw)) overlap++;
        }
        if (overlap > bestScore) {
          bestScore = overlap;
          bestThemeId = t.id;
        }
      }

      // If no strong match, create a fresh theme cluster
      if (bestScore < 2) {
        const newId = `theme-custom-${Date.now()}-${idx}`;
        const snippetTitle = line
          .replace(/^[^a-zA-Z0-9]+/, "")
          .split(/[.!?]/)[0]
          .slice(0, 52)
          .trim();
        const newTheme: FeatureTheme = {
          id: newId,
          title: snippetTitle.length > 10 ? snippetTitle : "Emerging Customer Signal",
          summary: `Auto-clustered from newly ingested feedback: "${line.slice(0, 140)}${line.length > 140 ? "..." : ""}"`,
          category,
          status: category === "Churn Risk" || category === "Bug" ? "Now" : "Next",
          reach: defaultSegment === "Enterprise" ? 4500 : 2500,
          impact: category === "Churn Risk" ? 3 : category === "Bug" ? 2 : 1,
          confidence: 70,
          effort: 2,
          proposedSolution:
            "Validate root cause with 5 impacted users, scope an MVP fix, and instrument activation + retention telemetry.",
        };
        createdThemes.push(newTheme);
        allThemes.push(newTheme);
        bestThemeId = newId;
      }

      const arrMap: Record<UserSegment, number> = {
        Enterprise: 55000,
        Pro: 18000,
        "Power User": 22000,
        Free: 0,
      };

      newFeedback.push({
        id: `fb-custom-${Date.now()}-${idx}`,
        source: defaultSource,
        author: `Ingested User #${idx + 1}`,
        role: defaultSegment === "Enterprise" ? "Stakeholder" : "End User",
        segment: defaultSegment,
        arrImpact: arrMap[defaultSegment],
        date: new Date().toISOString().slice(0, 10),
        text: line,
        category,
        sentiment,
        sentimentScore,
        themeId: bestThemeId,
      });
    });

  return { newFeedback, newThemes: createdThemes };
}

export function generateLocalPRD(
  productName: string,
  theme: FeatureTheme,
  linkedFeedback: FeedbackItem[]
): GeneratedPRD {
  const rice = computeRiceScore(theme);
  const arrAtRisk = linkedFeedback
    .filter((f) => f.sentiment === "negative" || f.category === "Churn Risk")
    .reduce((sum, f) => sum + f.arrImpact, 0);

  const segments = Array.from(new Set(linkedFeedback.map((f) => f.segment)));
  const targetUsers =
    segments.length > 0
      ? `${segments.join(", ")} customers on ${productName} (${linkedFeedback.length} verified feedback signals, ${formatCurrency(arrAtRisk)} ARR impacted).`
      : `Active ${productName} users impacted by ${theme.title}.`;

  const userEvidence = linkedFeedback.slice(0, 4).map((f) => ({
    quote: f.text,
    author: `${f.author} (${f.role})`,
    segment: f.segment,
  }));

  const proposedSolution = [
    theme.proposedSolution,
    "Design progressive disclosure UX so power users get speed without overwhelming first-time users.",
    "Instrument granular funnel events (`feature_viewed`, `workflow_started`, `workflow_completed`, `error_encountered`) in PostHog/Mixpanel from Day 1.",
  ];

  const userStories = [
    `As a ${linkedFeedback[0]?.role || "product user"}, I want ${theme.title.toLowerCase()} so that I eliminate repetitive manual work and finish my workflow in under 60 seconds.`,
    `As a ${linkedFeedback[0]?.segment || "Pro"} admin, I want clear visibility into status and failure states so I don't need to file support tickets.`,
    `As a Product Manager, I want real-time adoption and error telemetry so I can verify whether this release improves retention before 100% rollout.`,
  ];

  const northStarMetric =
    theme.category === "Churn Risk" || theme.category === "Bug"
      ? "Reduce workflow error/crash rate to <0.5% and cut related Zendesk tickets by 60% within 30 days."
      : "Increase weekly active workflow completion rate by +25% and cut median time-to-complete by 50%.";

  const guardrailMetrics = [
    "P95 API / UI latency remains under 400ms after rollout.",
    "Zero regression in core Day-7 user retention or support ticket volume.",
    "Feature adoption reaches ≥35% of eligible active accounts within 14 days of GA.",
  ];

  const tradeoffsAndRisks = [
    "Scope Trade-off: Deferring advanced edge-case customization to v2 to ship core value within the estimated effort window (" +
      theme.effort +
      " person-months).",
    "Adoption Risk: Existing users may stick to legacy habits—mitigate with an in-app contextual nudge and 1-click migration.",
    "Reliability Risk: Mitigate via feature flag gradual rollout (10% → 50% → 100%) with automated rollback alerts.",
  ];

  const rolloutPlan = [
    "Week 1 (Dogfood & Beta): Enable behind feature flag for internal team + 10 high-signal design-partner accounts.",
    "Week 2 (25% A/B Experiment): Measure primary workflow completion lift and guardrail latency vs. control cohort.",
    "Week 3 (100% GA): Ship to all eligible plans, publish changelog + in-app tooltip, and review 14-day retention impact.",
  ];

  const markdown = `# PRD: ${theme.title}
**Product:** ${productName} | **Status:** ${theme.status} | **RICE Score:** ${rice} (Reach: ${theme.reach}, Impact: ${theme.impact}, Confidence: ${theme.confidence}%, Effort: ${theme.effort} PMs)

## 1. Problem Statement
${theme.summary}

## 2. Target Users & Business Impact
${targetUsers}

## 3. Voice of the Customer (Evidence)
${userEvidence.map((e) => `> "${e.quote}" — **${e.author}** (${e.segment})`).join("\n\n")}

## 4. Proposed Solution (MVP)
${proposedSolution.map((s) => `- ${s}`).join("\n")}

## 5. Core User Stories
${userStories.map((s) => `- ${s}`).join("\n")}

## 6. Success & Guardrail Metrics
- **North Star Metric:** ${northStarMetric}
${guardrailMetrics.map((m) => `- **Guardrail:** ${m}`).join("\n")}

## 7. Trade-offs & Risks
${tradeoffsAndRisks.map((r) => `- ${r}`).join("\n")}

## 8. Rollout & Experimentation Plan
${rolloutPlan.map((p) => `- ${p}`).join("\n")}
`;

  return {
    themeId: theme.id,
    title: theme.title,
    generatedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    mode: "smart-engine",
    problemStatement: theme.summary,
    targetUsers,
    userEvidence,
    proposedSolution,
    userStories,
    northStarMetric,
    guardrailMetrics,
    tradeoffsAndRisks,
    rolloutPlan,
    markdown,
  };
}
