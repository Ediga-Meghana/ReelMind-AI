import {
  Reel,
  AIRecommendationResult,
  RecommendedReel,
  GeminiError,
  makeGeminiError,
} from '../types';
import { RECOMMENDATION_POOL, HYPE_RECOMMENDATIONS } from '../data/recommendations';

// ─────────────────────────────────────────────────────────────────────────────
// System instruction sent as a dedicated system_instruction field (Gemini 1.5+)
// ─────────────────────────────────────────────────────────────────────────────
const SYSTEM_INSTRUCTION = `You are an interest intelligence and responsible educational content recommendation agent for a short-form video platform.

Your job is to infer the BROADER underlying interest from a student's Reel interaction history — not just match keywords.

## Core Analysis Rules

1. Analyze the COMBINATION of all reels — look for patterns across topics, not isolated keywords.
2. Do NOT use simple keyword frequency as the primary reasoning method.
3. Understand the semantic relationship between reels (e.g., Java meme + SE lifestyle + interview meme + laptop comparison = Software Engineering identity, not just "Java").
4. The recommended reel must follow naturally from the inferred broader interest, not just match the current reel's surface keyword.

## The Java Trap (CRITICAL)
If the interaction history contains: Java meme + Software engineer lifestyle + Coding interview + Laptop comparison:
- PRIMARY INTEREST must be: "Software Engineering & Technology" (NOT "Java")
- Do NOT recommend "Learn Java" or another Java reel
- DO recommend something that expands SE knowledge: system design, HLD, career prep, cloud, developer tools, etc.

## Anti-Repetition
- Do not recommend content from the exact same surface category as the current reel unless it genuinely adds depth
- Prefer recommendations that connect the current reel to the broader interest pattern

## Quality Filter
Explicitly reject one piece of clickbait/hype content in your response to demonstrate filtering.
Examples of hype to reject: "10 Tools That Will Get You a Job!", "Learn Java in 24 Hours", "5 Tricks Senior Devs Don't Want You to Know"

## Output
Return ONLY valid JSON, no markdown fences, no explanation text outside the JSON.`;

// ─────────────────────────────────────────────────────────────────────────────
// Prompt builder
// ─────────────────────────────────────────────────────────────────────────────
function buildPrompt(currentReel: Reel, history: Reel[]): string {
  const historySummary = history.map((r, i) =>
    `${i + 1}. "${r.title}"
   Category: ${r.category}
   Description: ${r.description}
   Tags: ${r.tags.join(', ')}
   Interaction: ${r.interaction_type} (${r.interaction_type === 'saved' ? 'weight: high' : r.interaction_type === 'liked' ? 'weight: medium-high' : r.interaction_type === 'shared' ? 'weight: medium' : 'weight: low'})`
  ).join('\n\n');

  const poolSummary = RECOMMENDATION_POOL.map(r =>
    `  id: "${r.id}" | "${r.title}" | ${r.category} | ${r.difficulty}`
  ).join('\n');

  const hypeSummary = HYPE_RECOMMENDATIONS.map((h, i) =>
    `  ${i + 1}. "${h.title}"`
  ).join('\n');

  return `Analyze this student's Reel interaction data and return a recommendation.

## CURRENT REEL (just selected by the student)
Title: "${currentReel.title}"
Category: ${currentReel.category}
Description: ${currentReel.description}
Tags: ${currentReel.tags.join(', ')}
Interaction: ${currentReel.interaction_type}

## FULL INTERACTION HISTORY (${history.length} reels the student has interacted with)
${historySummary}

## AVAILABLE RECOMMENDATION POOL (you MUST pick one id from this list)
${poolSummary}

## HYPE CONTENT TO REJECT (pick one to explicitly reject)
${hypeSummary}

## INSTRUCTIONS
- Infer the BROADER interest pattern from ALL interactions combined
- Apply the Java Trap rule if applicable  
- Choose the most appropriate reel id from the pool above
- Reject one piece of hype content with a clear reason

Return EXACTLY this JSON structure (pure JSON, no markdown):
{
  "semantic_analysis": {
    "primary_topic": "string — the core topic of the CURRENT reel",
    "secondary_topics": ["string"],
    "broader_domain": "string — the overarching domain of the current reel",
    "context": "string — what this reel signals about the student's interests",
    "entertainment_value": <0-10 integer>,
    "educational_value": <0-10 integer>,
    "interaction_signal": "string — what the interaction type reveals"
  },
  "broader_interest": {
    "primary_interest": "string — the inferred BROADER interest (e.g. 'Software Engineering & Technology', NOT just 'Java')",
    "supporting_interests": [
      { "name": "string", "confidence": <0-100 integer>, "evidence": ["string — which reel shows this"] }
    ],
    "overall_confidence": "High" | "Medium" | "Low",
    "reasoning": "string — explain WHY this broader interest was inferred from the combination of reels"
  },
  "recommended_reel_id": "string — MUST be one of the ids from the pool above",
  "recommended_reel": {
    "title": "string",
    "category": "AI" | "DSA" | "Java" | "HLD" | "Cybersecurity" | "Cloud" | "Hardware" | "Career" | "Other",
    "difficulty": "Beginner" | "Intermediate" | "Advanced",
    "description": "string",
    "why_recommendation": "string — explain why this fits the BROADER inferred interest",
    "connection_to_interest": "string — how this connects to the student's pattern"
  },
  "confidence": "High" | "Medium" | "Low",
  "rejected_recommendation": {
    "title": "string — the hype content being rejected",
    "reason": "string — why it fails quality standards",
    "hype_risk": "High" | "Medium" | "Low",
    "educational_value": "High" | "Medium" | "Low",
    "specificity": "High" | "Medium" | "Low"
  },
  "evidence_signals": ["string — 5-8 specific signals extracted from the interaction history"]
}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Response validator — catches malformed Gemini output before it reaches the UI
// ─────────────────────────────────────────────────────────────────────────────
function validateGeminiResponse(parsed: unknown): asserts parsed is Record<string, unknown> {
  if (!parsed || typeof parsed !== 'object') {
    throw makeGeminiError('Response is not an object', 'invalid_response');
  }
  const p = parsed as Record<string, unknown>;
  const required = ['semantic_analysis', 'broader_interest', 'recommended_reel', 'confidence', 'rejected_recommendation', 'evidence_signals'];
  for (const field of required) {
    if (!(field in p)) {
      throw makeGeminiError(`Missing required field: ${field}`, 'invalid_response');
    }
  }
  const bi = p.broader_interest as Record<string, unknown>;
  if (!bi?.primary_interest || typeof bi.primary_interest !== 'string') {
    throw makeGeminiError('broader_interest.primary_interest missing or not a string', 'invalid_response');
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Response mapper — merges pool lookup with Gemini's reel description
// ─────────────────────────────────────────────────────────────────────────────
function mapResponse(parsed: Record<string, unknown>, currentReel: Reel): AIRecommendationResult {
  // Try to match recommended_reel_id against pool for canonical data
  const poolMatch = RECOMMENDATION_POOL.find(r => r.id === (parsed.recommended_reel_id as string));
  
  const geminiReel = parsed.recommended_reel as Partial<RecommendedReel> | undefined;
  const recommendedReel: RecommendedReel = poolMatch
    ? {
        // Use pool data as base but allow Gemini to override why_recommendation and connection
        ...poolMatch,
        why_recommendation: (geminiReel?.why_recommendation as string) || poolMatch.why_recommendation,
        connection_to_interest: (geminiReel?.connection_to_interest as string) || poolMatch.connection_to_interest,
      }
    : (geminiReel as RecommendedReel) ?? {
        title: 'How a Backend Handles Thousands of User Requests',
        category: 'HLD',
        difficulty: 'Intermediate',
        description: 'From a single API call to load balancers, queues, and databases — how modern backends scale.',
        why_recommendation: 'Natural next step from programming fundamentals to system-level thinking.',
        connection_to_interest: 'Expands software engineering understanding beyond individual code.',
      };

  const broaderInterest = parsed.broader_interest as AIRecommendationResult['broader_interest'];
  const semanticAnalysis = parsed.semantic_analysis as AIRecommendationResult['semantic_analysis'];
  const rejectedRec = parsed.rejected_recommendation as AIRecommendationResult['rejected_recommendation']
    ?? HYPE_RECOMMENDATIONS[0];

  // Normalize confidence/overall_confidence values to valid union types
  const normalize = (val: unknown): 'High' | 'Medium' | 'Low' => {
    if (val === 'High' || val === 'Medium' || val === 'Low') return val;
    return 'Medium';
  };

  return {
    current_reel_title: currentReel.title,
    semantic_analysis: {
      ...semanticAnalysis,
      entertainment_value: Math.min(10, Math.max(0, Number(semanticAnalysis?.entertainment_value) || 5)),
      educational_value: Math.min(10, Math.max(0, Number(semanticAnalysis?.educational_value) || 5)),
    },
    broader_interest: {
      ...broaderInterest,
      overall_confidence: normalize(broaderInterest?.overall_confidence),
      supporting_interests: Array.isArray(broaderInterest?.supporting_interests)
        ? broaderInterest.supporting_interests.map(si => ({
            name: String(si.name),
            confidence: Math.min(100, Math.max(0, Number(si.confidence) || 50)),
            evidence: Array.isArray(si.evidence) ? si.evidence.map(String) : [],
          }))
        : [],
    },
    recommended_reel: recommendedReel,
    confidence: normalize(parsed.confidence),
    rejected_recommendation: rejectedRec,
    evidence_signals: Array.isArray(parsed.evidence_signals)
      ? (parsed.evidence_signals as unknown[]).map(String).slice(0, 10)
      : [],
    is_fallback: false,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Public API
// ─────────────────────────────────────────────────────────────────────────────

/** Extract text from a Gemini API response, handling both JSON-mode and text-mode */
function extractText(data: unknown): string {
  const d = data as Record<string, unknown>;
  const candidates = d?.candidates as Array<Record<string, unknown>> | undefined;
  const parts = candidates?.[0]?.content as Record<string, unknown> | undefined;
  const partsArr = (parts?.parts as Array<Record<string, unknown>>) ?? [];
  return (partsArr[0]?.text as string) ?? '';
}

export async function analyzeWithGemini(
  currentReel: Reel,
  history: Reel[]
): Promise<AIRecommendationResult> {
  const apiKey = (import.meta as { env?: Record<string, string> }).env?.VITE_GEMINI_API_KEY;

  if (!apiKey || apiKey.trim() === '' || apiKey === 'your_gemini_api_key_here') {
    throw makeGeminiError('No Gemini API key configured', 'no_api_key');
  }

  const prompt = buildPrompt(currentReel, history);

  let response: Response;
  try {
    response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: SYSTEM_INSTRUCTION }],
          },
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.35,
            topP: 0.9,
            maxOutputTokens: 2048,
            responseMimeType: 'application/json',
          },
        }),
      }
    );
  } catch (err) {
    // fetch() itself threw — network failure (offline, DNS, etc.)
    throw makeGeminiError(
      `Network failure: ${err instanceof Error ? err.message : String(err)}`,
      'network_failure'
    );
  }

  if (response.status === 429) {
    throw makeGeminiError('Gemini rate limit exceeded (429)', 'rate_limit');
  }

  if (!response.ok) {
    let body = '';
    try { body = await response.text(); } catch { /* ignore */ }
    throw makeGeminiError(
      `Gemini API error ${response.status}: ${body.slice(0, 200)}`,
      'api_failure'
    );
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw makeGeminiError('Failed to parse Gemini response as JSON', 'invalid_response');
  }

  const text = extractText(data);
  if (!text || text.trim() === '') {
    throw makeGeminiError('Gemini returned an empty response', 'invalid_response');
  }

  let parsed: unknown;
  try {
    // Gemini may wrap in ```json … ``` even with responseMimeType — strip if present
    const clean = text.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
    parsed = JSON.parse(clean);
  } catch {
    throw makeGeminiError(`JSON parse error. Response was: ${text.slice(0, 300)}`, 'invalid_response');
  }

  validateGeminiResponse(parsed);
  return mapResponse(parsed as Record<string, unknown>, currentReel);
}
