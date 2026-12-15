export type FeedbackCategory =
  | 'Churn Risk'
  | 'Bug'
  | 'UX Friction'
  | 'Feature Request'
  | 'Praise';

export type SentimentLabel = 'Negative' | 'Neutral' | 'Positive';

export type HorizonStatus = 'Now' | 'Next' | 'Later' | 'Icebox';

export interface FeedbackSignal {
  id: string;
  quote: string;
  author: string;
  role: string;
  source: 'App Store' | 'Zendesk' | 'User Interview' | 'NPS Survey' | 'Slack Community';
  category: FeedbackCategory;
  sentimentScore: number; // -1.0 to +1.0
  plan: 'Enterprise' | 'Pro' | 'Power User' | 'Free';
  arrAtRisk: number; // USD
  date: string; // YYYY-MM-DD
  themeId: string;
}

export interface RoadmapTheme {
  id: string;
  title: string;
  summary: string;
  category: FeedbackCategory;
  status: HorizonStatus;
  reach: number; // users/qtr
  impact: number; // 3, 2, 1, 0.5, 0.25
  confidence: number; // 10..100
  effort: number; // person-months
  northStar: string;
  mvpScope: string[];
  risks: string[];
}

export interface WorkspacePreset {
  id: 'flowpay' | 'novadocs';
  name: string;
  subtitle: string;
  signals: FeedbackSignal[];
  themes: RoadmapTheme[];
}

export interface TelemetryEvent {
  id: string;
  name: string;
  timestamp: string;
  payload: Record<string, string | number | boolean>;
}

export function getSentimentLabel(score: number): SentimentLabel {
  if (score <= -0.2) return 'Negative';
  if (score >= 0.2) return 'Positive';
  return 'Neutral';
}

export function computeRiceScore(theme: Pick<RoadmapTheme, 'reach' | 'impact' | 'confidence' | 'effort'>): number {
  if (theme.effort <= 0) return 0;
  return Math.round((theme.reach * theme.impact * (theme.confidence / 100)) / theme.effort);
}

export function formatArr(amount: number): string {
  if (amount <= 0) return '$0';
  if (amount >= 1000) return `$${Math.round(amount / 1000)}k`;
  return `$${amount}`;
}

export function formatLocalTime(date = new Date()): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(date);
}

function articleFor(word: string): 'an' | 'a' {
  return /^[aeiou]/i.test(word.trim()) ? 'an' : 'a';
}

export interface GeneratedPrd {
  themeId: string;
  title: string;
  generatedAt: string;
  riceScore: number;
  arrAtRisk: number;
  linkedSignals: FeedbackSignal[];
  problemStatement: string;
  targetUsers: string;
  mvpBullets: string[];
  telemetryEvents: string[];
  userStories: string[];
  northStar: string;
  guardrails: string[];
  risks: string[];
  rolloutPlan: { week: string; detail: string }[];
  markdown: string;
}

export function buildPrd(
  theme: RoadmapTheme,
  signals: FeedbackSignal[],
  workspaceName: string
): GeneratedPrd {
  const linkedSignals = signals.filter((s) => s.themeId === theme.id);
  const riceScore = computeRiceScore(theme);
  const arrAtRisk = linkedSignals.reduce((acc, s) => acc + s.arrAtRisk, 0);
  const generatedAt = formatLocalTime();

  const leadRole = linkedSignals[0]?.role ?? 'Product User';
  const secondRole = linkedSignals[1]?.role ?? 'Finance Admin';

  const problemStatement = `${theme.summary} Across ${linkedSignals.length} verified customer signals in ${workspaceName}, this friction directly impacts adoption and accounts for ${formatArr(arrAtRisk)} in at-risk ARR.`;
  const targetUsers = `Primary: ${leadRole} and ${secondRole} personas on Pro and Enterprise plans. Estimated quarterly reach: ${theme.reach.toLocaleString()} users at ${theme.confidence}% confidence.`;

  const telemetryEvents = [
    'feature_viewed',
    'workflow_started',
    'workflow_completed',
    'error_encountered',
  ];

  const userStories = [
    `As ${articleFor(leadRole)} ${leadRole}, I want ${theme.title} so that I can finish core workflows without manual rework.`,
    `As ${articleFor(secondRole)} ${secondRole}, I want clear status feedback and auditability so that month-end review requires fewer escalations.`,
    `As a Product Manager, I want funnel telemetry on completion rate and latency so that we can verify impact within 30 days.`,
  ];

  const guardrails = [
    'P95 interaction latency stays under 400 ms on mobile and desktop',
    'Zero regression in existing expense submission completion rate',
    'Support ticket volume for this workflow drops by at least 35% within 45 days',
  ];

  const rolloutPlan = [
    { week: 'Week 1', detail: 'Internal dogfooding with 15% of FlowPay staff and schema validation.' },
    { week: 'Week 2', detail: 'Opt-in beta for 10 Enterprise accounts with active churn flags.' },
    { week: 'Week 3', detail: 'General availability behind feature flag with automated rollback guardrails.' },
  ];

  const markdown = [
    `# PRD: ${theme.title}`,
    ``,
    `- **Workspace:** ${workspaceName}`,
    `- **Generated:** ${generatedAt}`,
    `- **RICE Score:** ${riceScore.toLocaleString()} (Reach ${theme.reach.toLocaleString()} × Impact ${theme.impact}x × Confidence ${theme.confidence}% ÷ Effort ${theme.effort} PM)`,
    `- **ARR at Risk:** ${formatArr(arrAtRisk)}`,
    ``,
    `## 1. Problem Statement`,
    problemStatement,
    ``,
    `## 2. Target Users & Business Impact`,
    targetUsers,
    ``,
    `## 3. Voice of Customer`,
    ...linkedSignals.map((s) => `> "${s.quote}" — ${s.author}, ${s.role} (${s.plan})`),
    ``,
    `## 4. Proposed Solution (MVP)`,
    ...theme.mvpScope.map((item) => `- ${item}`),
    `- Instrument core funnel events: ${telemetryEvents.map((e) => `\`${e}\``).join(', ')}`,
    ``,
    `## 5. Core User Stories`,
    ...userStories.map((s) => `- ${s}`),
    ``,
    `## 6. Success & Guardrail Metrics`,
    `- **North Star:** ${theme.northStar}`,
    ...guardrails.map((g) => `- ${g}`),
    ``,
    `## 7. Trade-offs & Risks`,
    ...theme.risks.map((r) => `- ${r}`),
    ``,
    `## 8. Rollout Plan`,
    ...rolloutPlan.map((r) => `- **${r.week}:** ${r.detail}`),
  ].join('\n');

  return {
    themeId: theme.id,
    title: theme.title,
    generatedAt,
    riceScore,
    arrAtRisk,
    linkedSignals,
    problemStatement,
    targetUsers,
    mvpBullets: theme.mvpScope,
    telemetryEvents,
    userStories,
    northStar: theme.northStar,
    guardrails,
    risks: theme.risks,
    rolloutPlan,
    markdown,
  };
}

export const WORKSPACE_PRESETS: WorkspacePreset[] = [
  {
    id: 'flowpay',
    name: 'FlowPay',
    subtitle: 'B2B Expense & Corporate Card Platform (Series B)',
    themes: [
      {
        id: 'ocr',
        title: 'Instant Receipt OCR & Auto-Categorization',
        summary:
          'Employees spend 4+ minutes manually typing GST/tax amounts and merchant names on mobile receipts, causing week-end submission bottlenecks.',
        category: 'UX Friction',
        status: 'Now',
        reach: 8400,
        impact: 3,
        confidence: 90,
        effort: 2,
        northStar: 'Reduce median receipt submission time from 4m 12s to under 25s',
        mvpScope: [
          'On-device camera capture with automatic merchant, date, and GST split extraction',
          'Confidence threshold indicator with one-tap inline correction for low-confidence fields',
          'Auto-map extracted merchant category to company GL codes',
        ],
        risks: [
          'Thermal paper fading and crumpled cab receipts may drop OCR accuracy below 92%',
          'Multi-currency invoices require fallback manual tax override',
        ],
      },
      {
        id: 'ios-crash',
        title: 'Fix iOS Crash During Bulk Receipt Upload',
        summary:
          'Power users traveling for conferences hit memory crashes when attaching more than 5 receipts in one report, risking churn at renewal.',
        category: 'Churn Risk',
        status: 'Now',
        reach: 2100,
        impact: 3,
        confidence: 95,
        effort: 1,
        northStar: 'Bring iOS bulk upload crash-free session rate to 99.95%',
        mvpScope: [
          'Downsample HEIC/PNG attachments sequentially in a background worker queue',
          'Persist draft upload state locally so interrupted sessions resume automatically',
          'Add clear per-file progress indicators and retry controls',
        ],
        risks: [
          'Aggressive image compression could degrade downstream OCR legibility',
          'Older iOS 16 devices have tighter memory ceilings during background uploads',
        ],
      },
      {
        id: 'slack-approvals',
        title: 'One-Click Slack & WhatsApp Expense Approvals',
        summary:
          'Managers delay approving routine travel claims because they have to log into the web dashboard for every sub-$100 receipt.',
        category: 'Feature Request',
        status: 'Now',
        reach: 6200,
        impact: 2,
        confidence: 95,
        effort: 2,
        northStar: 'Cut median manager approval turnaround from 38 hours to under 4 hours',
        mvpScope: [
          'Interactive Slack Block Kit approval cards with merchant, amount, and policy status',
          'Signed one-tap Approve / Request Info actions synced with audit logs',
          'Daily digest batching for managers with more than 5 pending claims',
        ],
        risks: [
          'Workspace OAuth scopes may require IT admin re-approval for Enterprise accounts',
          'Policy violation edge cases still need a clean handoff to the web console',
        ],
      },
      {
        id: 'tally-sync',
        title: 'Two-Way Tally & QuickBooks Auto-Sync',
        summary:
          'Finance controllers export CSVs every Friday to reconcile corporate card settlements into Tally and QuickBooks.',
        category: 'Feature Request',
        status: 'Next',
        reach: 3200,
        impact: 2,
        confidence: 90,
        effort: 3,
        northStar: 'Eliminate manual CSV reconciliation for 80% of active finance teams',
        mvpScope: [
          'Scheduled nightly ledger sync with idempotent voucher matching',
          'Field-mapping screen for GST codes, cost centers, and vendor IDs',
          'Sync error queue with one-click retry and diff preview',
        ],
        risks: [
          'Tally desktop connector reliability varies across customer Windows servers',
          'Duplicate journal entries if finance teams continue manual imports during cutover',
        ],
      },
      {
        id: 'fx-per-diem',
        title: 'Real-Time FX Conversion & Per-Diem Rules',
        summary:
          'International travelers struggle with stale exchange rates and manual per-diem policy checks across EUR, GBP, and SGD.',
        category: 'Feature Request',
        status: 'Later',
        reach: 1400,
        impact: 1,
        confidence: 90,
        effort: 2.5,
        northStar: 'Auto-validate 95% of cross-border claims against live FX and per-diem caps',
        mvpScope: [
          'Lock settlement FX rate at card authorization timestamp',
          'City-tier per-diem rule builder for finance admins',
          'Transparent FX breakdown on employee claim receipts',
        ],
        risks: [
          'Card network settlement rates can drift slightly from authorization timestamps',
          'Country-specific tax deductibility rules add configuration complexity',
        ],
      },
    ],
    signals: [
      {
        id: 's1',
        quote: 'Why do I still have to manually type the merchant name and tax split from every cab receipt? It takes 5 minutes per Uber.',
        author: 'Rohan Mehta',
        role: 'Account Executive',
        source: 'App Store',
        category: 'UX Friction',
        sentimentScore: -0.75,
        plan: 'Pro',
        arrAtRisk: 14000,
        date: '2026-12-11',
        themeId: 'ocr',
      },
      {
        id: 's2',
        quote: 'Our sales reps had the iOS app crash 4 times trying to upload 8 receipts from an offsite. If this is not fixed before Q1 renewal, we are evaluating Ramp.',
        author: 'Priya Nair',
        role: 'VP Finance',
        source: 'Zendesk',
        category: 'Churn Risk',
        sentimentScore: -0.92,
        plan: 'Enterprise',
        arrAtRisk: 68000,
        date: '2026-12-10',
        themeId: 'ios-crash',
      },
      {
        id: 's3',
        quote: 'Managers never log into the web portal just to approve a $28 lunch. Give us a Slack button so reimbursements stop piling up.',
        author: 'Ananya Verma',
        role: 'Operations Lead',
        source: 'User Interview',
        category: 'Feature Request',
        sentimentScore: -0.45,
        plan: 'Enterprise',
        arrAtRisk: 42000,
        date: '2026-12-09',
        themeId: 'slack-approvals',
      },
      {
        id: 's4',
        quote: 'Uploading more than 5 photos on iPhone 15 Pro freezes the screen and wipes the draft report. Happened twice this week.',
        author: 'Kabir Sharma',
        role: 'Regional Director',
        source: 'App Store',
        category: 'Churn Risk',
        sentimentScore: -0.88,
        plan: 'Enterprise',
        arrAtRisk: 118000,
        date: '2026-12-08',
        themeId: 'ios-crash',
      },
      {
        id: 's5',
        quote: 'Manual GST entry is our biggest bottleneck on Friday evenings. Auto-reading the invoice total would save hours every month.',
        author: 'Sneha Kulkarni',
        role: 'Finance Controller',
        source: 'NPS Survey',
        category: 'UX Friction',
        sentimentScore: -0.62,
        plan: 'Pro',
        arrAtRisk: 0,
        date: '2026-12-07',
        themeId: 'ocr',
      },
      {
        id: 's6',
        quote: 'We spend every Friday afternoon exporting CSVs and re-importing into Tally. A direct two-way sync would justify upgrading to Enterprise.',
        author: 'Vikram Joshi',
        role: 'Head of Accounting',
        source: 'Zendesk',
        category: 'Feature Request',
        sentimentScore: -0.35,
        plan: 'Pro',
        arrAtRisk: 24000,
        date: '2026-12-06',
        themeId: 'tally-sync',
      },
      {
        id: 's7',
        quote: 'Card issuance and spend limits work reliably. Our team loves how fast virtual cards spin up for SaaS vendors.',
        author: 'Meera Iyer',
        role: 'Procurement Manager',
        source: 'NPS Survey',
        category: 'Praise',
        sentimentScore: 0.85,
        plan: 'Enterprise',
        arrAtRisk: 0,
        date: '2026-12-05',
        themeId: 'ocr',
      },
      {
        id: 's8',
        quote: 'Approving travel claims inside Slack or WhatsApp would cut our reimbursement cycle in half.',
        author: 'Dev Patel',
        role: 'Engineering Manager',
        source: 'Slack Community',
        category: 'Feature Request',
        sentimentScore: 0.15,
        plan: 'Pro',
        arrAtRisk: 0,
        date: '2026-12-04',
        themeId: 'slack-approvals',
      },
      {
        id: 's9',
        quote: 'Receipt photo upload still asks me to pick the merchant category manually even for recurring airline tickets.',
        author: 'Neha Gupta',
        role: 'Field Consultant',
        source: 'User Interview',
        category: 'UX Friction',
        sentimentScore: -0.4,
        plan: 'Power User',
        arrAtRisk: 0,
        date: '2026-12-03',
        themeId: 'ocr',
      },
      {
        id: 's10',
        quote: 'QuickBooks sync failed silently when a vendor name had an ampersand. Had to reconcile 40 rows by hand.',
        author: 'Arvind Rao',
        role: 'Senior Accountant',
        source: 'Zendesk',
        category: 'Bug',
        sentimentScore: -0.7,
        plan: 'Enterprise',
        arrAtRisk: 32000,
        date: '2026-12-02',
        themeId: 'tally-sync',
      },
      {
        id: 's11',
        quote: 'Our European team cannot tell which FX rate is applied until settlement posts 3 days later.',
        author: 'Claire Bennett',
        role: 'Travel Coordinator',
        source: 'User Interview',
        category: 'Feature Request',
        sentimentScore: -0.25,
        plan: 'Enterprise',
        arrAtRisk: 20000,
        date: '2026-12-01',
        themeId: 'fx-per-diem',
      },
      {
        id: 's12',
        quote: 'Policy flags are clear and the audit trail helped us breeze through our Series B diligence.',
        author: 'Siddharth Roy',
        role: 'CFO',
        source: 'NPS Survey',
        category: 'Praise',
        sentimentScore: 0.9,
        plan: 'Enterprise',
        arrAtRisk: 0,
        date: '2026-11-30',
        themeId: 'tally-sync',
      },
      {
        id: 's13',
        quote: 'If bulk upload crashes again after our Mumbai summit, our team is switching back to spreadsheets.',
        author: 'Tanvi Deshmukh',
        role: 'Events Lead',
        source: 'Slack Community',
        category: 'Churn Risk',
        sentimentScore: -0.82,
        plan: 'Pro',
        arrAtRisk: 0,
        date: '2026-11-29',
        themeId: 'ios-crash',
      },
      {
        id: 's14',
        quote: 'Per-diem caps for London and Singapore have to be checked manually by finance right now.',
        author: 'Raghav Menon',
        role: 'Finance Ops',
        source: 'Zendesk',
        category: 'Feature Request',
        sentimentScore: -0.2,
        plan: 'Pro',
        arrAtRisk: 0,
        date: '2026-11-28',
        themeId: 'fx-per-diem',
      },
      {
        id: 's15',
        quote: 'Typing 15-digit GST numbers on a phone keyboard is painful. Even basic OCR would be a huge relief.',
        author: 'Ishaan Kapoor',
        role: 'Sales Lead',
        source: 'App Store',
        category: 'UX Friction',
        sentimentScore: -0.68,
        plan: 'Free',
        arrAtRisk: 0,
        date: '2026-11-27',
        themeId: 'ocr',
      },
    ],
  },
  {
    id: 'novadocs',
    name: 'NovaDocs',
    subtitle: 'Collaborative Engineering Wiki & Spec Workspace (Series A)',
    themes: [
      {
        id: 'offline-sync',
        title: 'Offline Editing & Conflict-Free Reconnect',
        summary:
          'Engineers editing RFCs on flights lose unsaved paragraphs when Wi-Fi drops and reconnects.',
        category: 'Churn Risk',
        status: 'Now',
        reach: 4800,
        impact: 3,
        confidence: 90,
        effort: 2,
        northStar: 'Zero lost edits across offline-to-online reconnect sessions',
        mvpScope: [
          'IndexedDB local document persistence with CRDT merge on reconnect',
          'Quiet connection status indicator in the document header',
          'Conflict diff viewer when two authors edit the same block offline',
        ],
        risks: [
          'Large embedded tables can increase local IndexedDB storage footprint',
        ],
      },
      {
        id: 'github-embeds',
        title: 'Live GitHub PR & Linear Status Embeds',
        summary:
          'Specs go stale because linked PRs and Linear tickets show static text instead of live status.',
        category: 'Feature Request',
        status: 'Next',
        reach: 5200,
        impact: 2,
        confidence: 85,
        effort: 1.5,
        northStar: 'Increase spec-to-PR link adoption to 65% of active engineering docs',
        mvpScope: [
          'Paste any GitHub PR or Linear URL to render a compact live status chip',
          'Webhook-backed state refresh without manual page reload',
        ],
        risks: [
          'Private repo permissions must be respected per viewer',
        ],
      },
      {
        id: 'search-latency',
        title: 'Sub-100ms Full-Text Workspace Search',
        summary:
          'Workspaces with 5,000+ specs experience 1.8s search lag when filtering by author or tag.',
        category: 'UX Friction',
        status: 'Now',
        reach: 6400,
        impact: 2,
        confidence: 95,
        effort: 2,
        northStar: 'Reduce p95 command-palette search latency from 1,800 ms to under 100 ms',
        mvpScope: [
          'Prefix-indexed client cache for recent 500 docs plus edge search fallback',
          'Keyboard-first filter chips for author, team, and updated date',
        ],
        risks: [
          'Cache invalidation after bulk permission changes',
        ],
      },
    ],
    signals: [
      {
        id: 'n1',
        quote: 'Lost 30 minutes of architecture notes on a flight to Bengaluru when the tab refreshed.',
        author: 'Aarav Sen',
        role: 'Staff Engineer',
        source: 'Zendesk',
        category: 'Churn Risk',
        sentimentScore: -0.9,
        plan: 'Enterprise',
        arrAtRisk: 54000,
        date: '2026-12-10',
        themeId: 'offline-sync',
      },
      {
        id: 'n2',
        quote: 'Cmd+K search takes almost two seconds in our monorepo wiki. Feels sluggish compared to Linear.',
        author: 'Maya Lin',
        role: 'Engineering Manager',
        source: 'Slack Community',
        category: 'UX Friction',
        sentimentScore: -0.55,
        plan: 'Pro',
        arrAtRisk: 18000,
        date: '2026-12-08',
        themeId: 'search-latency',
      },
      {
        id: 'n3',
        quote: 'Would love live GitHub PR badges inside our RFCs so reviewers know what actually shipped.',
        author: 'Daniel Park',
        role: 'Tech Lead',
        source: 'User Interview',
        category: 'Feature Request',
        sentimentScore: 0.1,
        plan: 'Enterprise',
        arrAtRisk: 0,
        date: '2026-12-06',
        themeId: 'github-embeds',
      },
      {
        id: 'n4',
        quote: 'Cleanest markdown editor we have used. Onboarding new engineers took half a day.',
        author: 'Sonia Kapoor',
        role: 'VP Engineering',
        source: 'NPS Survey',
        category: 'Praise',
        sentimentScore: 0.88,
        plan: 'Enterprise',
        arrAtRisk: 0,
        date: '2026-12-05',
        themeId: 'github-embeds',
      },
      {
        id: 'n5',
        quote: 'Offline mode is a hard requirement before we roll NovaDocs out to our field engineers.',
        author: 'Liam O’Connor',
        role: 'Platform Lead',
        source: 'Zendesk',
        category: 'Churn Risk',
        sentimentScore: -0.78,
        plan: 'Enterprise',
        arrAtRisk: 40000,
        date: '2026-12-03',
        themeId: 'offline-sync',
      },
      {
        id: 'n6',
        quote: 'Filtering search results by team and date would save us digging through archived specs.',
        author: 'Kiran Das',
        role: 'Product Manager',
        source: 'User Interview',
        category: 'UX Friction',
        sentimentScore: -0.3,
        plan: 'Pro',
        arrAtRisk: 0,
        date: '2026-12-01',
        themeId: 'search-latency',
      },
    ],
  },
];
