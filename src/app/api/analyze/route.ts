import { NextRequest, NextResponse } from "next/server";
import { classifyFeedbackLocally } from "@/lib/analyzer";
import { FeatureTheme, FeedbackSource, UserSegment } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const lines: string[] = Array.isArray(body.lines) ? body.lines : [];
    const existingThemes: FeatureTheme[] = Array.isArray(body.existingThemes)
      ? body.existingThemes
      : [];
    const source: FeedbackSource = body.source || "User Interview";
    const segment: UserSegment = body.segment || "Pro";

    if (lines.length === 0) {
      return NextResponse.json({ error: "No feedback lines provided." }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey) {
      try {
        const prompt = `You are a Principal Product Manager analyzing raw customer feedback.
Existing themes (use existing themeId when relevant, or create a new kebab-case id like "theme-new-1"):
${JSON.stringify(existingThemes.map((t) => ({ id: t.id, title: t.title })))}

Raw feedback lines:
${JSON.stringify(lines)}

Return STRICT JSON with this shape:
{
  "items": [
    {
      "text": "original line",
      "category": "Feature Request" | "Bug" | "UX Friction" | "Churn Risk" | "Praise",
      "sentiment": "positive" | "neutral" | "negative",
      "sentimentScore": number between -1 and 1,
      "themeId": "existing id or new id",
      "newThemeTitle": "only if new id",
      "newThemeSummary": "only if new id",
      "newThemeSolution": "only if new id"
    }
  ]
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
            if (Array.isArray(parsed.items)) {
              const existingIds = new Set(existingThemes.map((t) => t.id));
              const newThemesMap = new Map<string, FeatureTheme>();
              const arrMap: Record<UserSegment, number> = {
                Enterprise: 55000,
                Pro: 18000,
                "Power User": 22000,
                Free: 0,
              };

              const newFeedback = parsed.items.map(
                (
                  item: {
                    text: string;
                    category: string;
                    sentiment: string;
                    sentimentScore: number;
                    themeId: string;
                    newThemeTitle?: string;
                    newThemeSummary?: string;
                    newThemeSolution?: string;
                  },
                  idx: number
                ) => {
                  if (!existingIds.has(item.themeId) && !newThemesMap.has(item.themeId)) {
                    newThemesMap.set(item.themeId, {
                      id: item.themeId,
                      title: item.newThemeTitle || "Emerging Customer Signal",
                      summary: item.newThemeSummary || item.text.slice(0, 140),
                      category: (item.category as FeatureTheme["category"]) || "Feature Request",
                      status:
                        item.category === "Churn Risk" || item.category === "Bug" ? "Now" : "Next",
                      reach: segment === "Enterprise" ? 4500 : 2500,
                      impact: item.category === "Churn Risk" ? 3 : 2,
                      confidence: 75,
                      effort: 2,
                      proposedSolution:
                        item.newThemeSolution ||
                        "Scope MVP solution with design partners and instrument funnel metrics.",
                    });
                  }
                  return {
                    id: `fb-gemini-${Date.now()}-${idx}`,
                    source,
                    author: `Ingested User #${idx + 1}`,
                    role: segment === "Enterprise" ? "Stakeholder" : "End User",
                    segment,
                    arrImpact: arrMap[segment],
                    date: new Date().toISOString().slice(0, 10),
                    text: item.text,
                    category: item.category || "Feature Request",
                    sentiment: item.sentiment || "neutral",
                    sentimentScore:
                      typeof item.sentimentScore === "number" ? item.sentimentScore : 0,
                    themeId: item.themeId,
                  };
                }
              );

              return NextResponse.json({
                mode: "gemini",
                newFeedback,
                newThemes: Array.from(newThemesMap.values()),
              });
            }
          }
        }
      } catch {
        // Fall through cleanly to local engine
      }
    }

    const result = classifyFeedbackLocally(lines, existingThemes, source, segment);
    return NextResponse.json({
      mode: "smart-engine",
      ...result,
    });
  } catch {
    return NextResponse.json({ error: "Failed to analyze feedback." }, { status: 500 });
  }
}
