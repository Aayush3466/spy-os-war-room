import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

async function scrapeUrl(url: string): Promise<string> {
  try {
    // Try Jina first with a 12s race timeout
    const fetchPromise = fetch(`https://r.jina.ai/${url}`, {
      headers: {
        Accept: "text/markdown",
        "X-Return-Format": "markdown",
        "X-Timeout": "10",
      },
    });

    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("TIMEOUT")), 12000)
    );

    let text = "";
    try {
      const res = await Promise.race([fetchPromise, timeoutPromise]);
      if (res.ok) text = await res.text();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "";
      if (msg === "TIMEOUT") {
        // Fallback: fetch raw HTML and strip tags
        try {
          const fallback = await fetch(url, {
            signal: AbortSignal.timeout(8000),
            headers: { "User-Agent": "Mozilla/5.0" },
          });
          const html = await fallback.text();
          text = html
            .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
            .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
            .replace(/<[^>]+>/g, " ")
            .replace(/\s+/g, " ")
            .trim();
        } catch {
          // If fallback also fails, let AI use domain knowledge
          text = `Website: ${url} — content unavailable due to size/timeout. Use your knowledge of this brand/company for analysis.`;
        }
      }
    }

    if (!text || text.length < 30) {
      return `Site: ${url} — minimal content extracted. Use your knowledge of this brand for analysis.`;
    }

    // Return whatever we got — partial is fine
    return text.slice(0, 4000);
  } catch {
    // Never hard-fail — always return something
    return `Site: ${url} — content unavailable. Analyze based on URL and domain name only.`;
  }
}

export async function POST(req: NextRequest) {
  try {
    const { urlA, urlB } = await req.json();

    if (!urlA?.startsWith("http") || !urlB?.startsWith("http")) {
      return NextResponse.json(
        { error: "Both URLs must start with http:// or https://" },
        { status: 400 }
      );
    }

    // Both scrapes run in parallel — neither can crash the request
    const [markdownA, markdownB] = await Promise.all([
      scrapeUrl(urlA),
      scrapeUrl(urlB),
    ]);

    const systemPrompt = `You are a ruthless market analysis AI that compares two competing products.
If website content is limited or unavailable, use your existing knowledge of the brand/company to fill in the analysis.
Return ONLY valid JSON matching this EXACT schema (no markdown fences, no preamble):
{
  "site_a": {
    "name": "string",
    "tagline": "string",
    "strengths": ["string", "string", "string"],
    "weaknesses": ["string", "string", "string"],
    "target_audience": "string",
    "pricing_model": "string"
  },
  "site_b": {
    "name": "string",
    "tagline": "string",
    "strengths": ["string", "string", "string"],
    "weaknesses": ["string", "string", "string"],
    "target_audience": "string",
    "pricing_model": "string"
  },
  "head_to_head": [
    { "category": "string", "winner": "A", "reason": "string" },
    { "category": "string", "winner": "B", "reason": "string" },
    { "category": "string", "winner": "TIE", "reason": "string" },
    { "category": "string", "winner": "A", "reason": "string" },
    { "category": "string", "winner": "B", "reason": "string" }
  ],
  "market_gaps": [
    { "gap": "string", "why_neither_solves_it": "string", "opportunity_size": "HUGE" },
    { "gap": "string", "why_neither_solves_it": "string", "opportunity_size": "LARGE" },
    { "gap": "string", "why_neither_solves_it": "string", "opportunity_size": "MEDIUM" }
  ],
  "new_product_blueprint": {
    "name_idea": "string",
    "one_liner": "string",
    "core_differentiator": "string",
    "must_have_features": ["string", "string", "string", "string"],
    "go_to_market": "string",
    "unfair_advantage": "string"
  },
  "overall_winner": "A",
  "verdict": "string"
}`;

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: `Compare these two competitors.\n\nSITE A: ${urlA}\n---\n${markdownA}\n\nSITE B: ${urlB}\n---\n${markdownB}\n\nReturn ONLY the JSON.`,
        },
      ],
      temperature: 0.4,
      max_tokens: 2000,
      response_format: { type: "json_object" },
    });

    const comparison = JSON.parse(
      completion.choices[0]?.message?.content ?? "{}"
    );
    return NextResponse.json({ comparison });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    if (message.includes("429") || message.includes("rate_limit")) {
      return NextResponse.json(
        { error: "⚡ Rate limit hit. Wait 30 seconds." },
        { status: 429 }
      );
    }
    if (message.includes("JSON")) {
      return NextResponse.json(
        { error: "AI returned malformed data. Please try again." },
        { status: 500 }
      );
    }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}