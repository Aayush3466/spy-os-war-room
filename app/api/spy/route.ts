import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();

    if (!url || !url.startsWith("http")) {
      return NextResponse.json(
        { error: "Invalid URL. Must start with http:// or https://" },
        { status: 400 }
      );
    }

    // ── STEP 1: FREE SCRAPE via Jina AI Reader ──────────────────────────
    // No API key needed — just prefix any URL with https://r.jina.ai/
    const jinaEndpoint = `https://r.jina.ai/${url}`;
    const scrapeRes = await fetch(jinaEndpoint, {
      headers: {
        Accept: "text/markdown",
        "X-Return-Format": "markdown",
      },
      signal: AbortSignal.timeout(25000),
    });

    if (!scrapeRes.ok) {
      return NextResponse.json(
        { error: `Scrape failed: ${scrapeRes.statusText}. Try a different URL.` },
        { status: 502 }
      );
    }

    const rawMarkdown = await scrapeRes.text();

    if (!rawMarkdown || rawMarkdown.length < 100) {
      return NextResponse.json(
        { error: "Could not extract content from that URL. Try the homepage." },
        { status: 422 }
      );
    }

    // Trim to fit Groq context window (keep first 8000 chars)
    const markdown = rawMarkdown.slice(0, 8000);

    // ── STEP 2: ANALYZE via Groq (Free, Ultra-Fast Llama 3.3 70B) ────────
    const systemPrompt = `You are a ruthless competitive intelligence analyst.
Your job: dissect a competitor's website and expose every weakness, strategy, and opportunity.
Be clinical, direct, and brutally honest. No fluff. No filler.
Always respond ONLY with valid JSON matching this EXACT schema (no markdown fences, no preamble):
{
  "strategic_positioning": {
    "core_value_prop": "string",
    "target_audience": "string",
    "market_angle": "string"
  },
  "key_features": ["string", "string", "string", "string", "string"],
  "vulnerabilities": [
    { "weakness": "string", "exploit": "string" },
    { "weakness": "string", "exploit": "string" },
    { "weakness": "string", "exploit": "string" }
  ],
  "kill_switch_strategy": [
    { "step": "string", "action": "string", "impact": "HIGH" },
    { "step": "string", "action": "string", "impact": "MEDIUM" },
    { "step": "string", "action": "string", "impact": "LOW" }
  ],
  "threat_level": "CRITICAL",
  "one_line_verdict": "string"
}
threat_level must be one of: CRITICAL, HIGH, MEDIUM, LOW
impact must be one of: HIGH, MEDIUM, LOW`;

    const userPrompt = `Analyze this competitor website and return the JSON intelligence report.

TARGET URL: ${url}
---SCRAPED CONTENT---
${markdown}
---END CONTENT---

Return ONLY the JSON object. No markdown, no explanation, no code fences.`;

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.4,
      max_tokens: 1500,
      response_format: { type: "json_object" },
    });

    const rawContent = completion.choices[0]?.message?.content ?? "{}";
    const analysis = JSON.parse(rawContent);

    return NextResponse.json({
      analysis,
      scrapedLength: rawMarkdown.length,
      model: "llama-3.3-70b-versatile",
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";

    // Handle Groq rate limit gracefully
    if (message.includes("429") || message.includes("rate_limit")) {
      return NextResponse.json(
        {
          error:
            "⚡ Groq rate limit hit. Wait 30 seconds and retry — the free tier resets quickly.",
        },
        { status: 429 }
      );
    }

    // Handle JSON parse errors
    if (message.includes("JSON")) {
      return NextResponse.json(
        { error: "AI returned malformed data. Please try again." },
        { status: 500 }
      );
    }

    console.error("[SpyOS Error]", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
