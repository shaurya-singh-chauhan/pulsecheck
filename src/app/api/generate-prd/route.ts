import { NextRequest, NextResponse } from "next/server";
import { computeRiceScore, generateLocalPRD } from "@/lib/analyzer";
import { FeatureTheme, FeedbackItem } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const productName: string = body.productName || "Product";
    const theme: FeatureTheme = body.theme;
    const linkedFeedback: FeedbackItem[] = Array.isArray(body.linkedFeedback)
      ? body.linkedFeedback
      : [];

    if (!theme) {
      return NextResponse.json({ error: "Missing feature theme." }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey) {
      try {
        const rice = computeRiceScore(theme);
        const prompt = `You are a Principal Product Manager writing a crisp 1-page PRD for ${productName}.
Feature Theme: ${theme.title}
Summary: ${theme.summary}
Category: ${theme.category}
RICE Score: ${rice} (Reach: ${theme.reach}, Impact: ${theme.impact}, Confidence: ${theme.confidence}%, Effort: ${theme.effort} person-months)
Customer Quotes:
${linkedFeedback.map((f) => `- "${f.text}" (${f.author}, ${f.role}, ${f.segment})`).join("\n")}

Return STRICT JSON:
{
  "problemStatement": "2-3 concise sentences",
  "targetUsers": "1-2 sentences",
  "proposedSolution": ["3 crisp bullet points"],
  "userStories": ["3 'As a..., I want..., so that...' stories"],
  "northStarMetric": "1 measurable primary metric",
  "guardrailMetrics": ["3 guardrail metrics"],
  "tradeoffsAndRisks": ["3 concrete trade-offs or risks"],
  "rolloutPlan": ["3 phased rollout steps"]
}`;

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { responseMimeType: "application/json" },
            }),
          }
        );

        if (res.ok) {
          const data = await res.json();
          const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawText) {
            const parsed = JSON.parse(rawText);
            const fallback = generateLocalPRD(productName, theme, linkedFeedback);
            const merged = {
              ...fallback,
              ...parsed,
              mode: "gemini" as const,
            };
            merged.markdown = `# PRD: ${theme.title}
**Product:** ${productName} | **Status:** ${theme.status} | **RICE Score:** ${rice}

## 1. Problem Statement
${merged.problemStatement}

## 2. Target Users & Business Impact
${merged.targetUsers}

## 3. Voice of the Customer
${merged.userEvidence.map((e: { quote: string; author: string; segment: string }) => `> "${e.quote}" — **${e.author}** (${e.segment})`).join("\n\n")}

## 4. Proposed Solution (MVP)
${merged.proposedSolution.map((s: string) => `- ${s}`).join("\n")}

## 5. Core User Stories
${merged.userStories.map((s: string) => `- ${s}`).join("\n")}

## 6. Success & Guardrail Metrics
- **North Star Metric:** ${merged.northStarMetric}
${merged.guardrailMetrics.map((m: string) => `- **Guardrail:** ${m}`).join("\n")}

## 7. Trade-offs & Risks
${merged.tradeoffsAndRisks.map((r: string) => `- ${r}`).join("\n")}

## 8. Rollout & Experimentation Plan
${merged.rolloutPlan.map((p: string) => `- ${p}`).join("\n")}
`;
            return NextResponse.json(merged);
          }
        }
      } catch {
        // Fallback cleanly to deterministic PRD engine
      }
    }

    const localPrd = generateLocalPRD(productName, theme, linkedFeedback);
    return NextResponse.json(localPrd);
  } catch {
    return NextResponse.json({ error: "Failed to generate PRD." }, { status: 500 });
  }
}
