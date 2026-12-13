export type FeedbackSource =
  | "App Store"
  | "Zendesk"
  | "User Interview"
  | "Slack Community"
  | "NPS Survey";

export type FeedbackCategory =
  | "Feature Request"
  | "Bug"
  | "UX Friction"
  | "Churn Risk"
  | "Praise";

export type Sentiment = "positive" | "neutral" | "negative";

export type UserSegment = "Enterprise" | "Pro" | "Free" | "Power User";

export type RoadmapStatus = "Now" | "Next" | "Later" | "Icebox";

export interface FeedbackItem {
  id: string;
  source: FeedbackSource;
  author: string;
  role: string;
  segment: UserSegment;
  arrImpact: number; // Annual revenue tied to account (USD)
  date: string;
  text: string;
  category: FeedbackCategory;
  sentiment: Sentiment;
  sentimentScore: number; // -1.0 to 1.0
  themeId: string;
}

export interface FeatureTheme {
  id: string;
  title: string;
  summary: string;
  category: FeedbackCategory;
  status: RoadmapStatus;
  reach: number; // Estimated impacted users / quarter (e.g. 500 - 15000)
  impact: 0.25 | 0.5 | 1 | 2 | 3; // RICE standard scale
  confidence: number; // Percentage 10 - 100
  effort: number; // Person-months 0.5 - 12
  proposedSolution: string;
}

export interface GeneratedPRD {
  themeId: string;
  title: string;
  generatedAt: string;
  mode: "gemini" | "smart-engine";
  problemStatement: string;
  targetUsers: string;
  userEvidence: { quote: string; author: string; segment: UserSegment }[];
  proposedSolution: string[];
  userStories: string[];
  northStarMetric: string;
  guardrailMetrics: string[];
  tradeoffsAndRisks: string[];
  rolloutPlan: string[];
  markdown: string;
}

export interface TelemetryEvent {
  id: string;
  timestamp: string;
  name: string;
  properties: Record<string, string | number | boolean>;
}

export interface DatasetPreset {
  id: string;
  productName: string;
  tagline: string;
  feedback: FeedbackItem[];
  themes: FeatureTheme[];
}
