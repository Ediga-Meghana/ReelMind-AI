import { Reel, AIRecommendationResult, BroaderInterest, SemanticAnalysis, RecommendedReel, RejectedRecommendation } from '../types';
import { RECOMMENDATION_POOL, HYPE_RECOMMENDATIONS } from '../data/recommendations';

const GEMINI_API_BASE = '/api/gemini'; // Proxy endpoint — never expose key in browser

const SYSTEM_INSTRUCTION = `You are an interest intelligence and responsible educational content recommendation agent.

Your job is to infer broader underlying interests from multiple short-form content (Reel) interactions.

Do NOT use simple keyword frequency as the primary reasoning method.

Analyze:
- semantic topic and context of each Reel
- relationships between multiple interactions
- apparent recurring interests and patterns
- broader domains that connect individual signals

Distinguish between:
- a specific technology mentioned in one Reel (e.g., Java)
- an underlying broader interest demonstrated across multiple Reels (e.g., Software Engineering)

CRITICAL RULE — The Java Trap:
If a student has interacted with: Java meme + Software engineer lifestyle + Coding interview meme + Laptop comparison
Do NOT infer "Java" as the primary interest.
Do NOT recommend another Java Reel.
Infer the BROADER interest: Software Engineering and Technology.
Recommend something useful and adjacent like system design, developer tools, or career preparation.

Prioritize useful, engaging, specific, educational technology recommendations.

Avoid:
- generic clickbait ("10 tools that will get you a job")
- exaggerated job guarantees
- shallow hype
- repetitive recommendations
- recommendations based only on the current Reel keyword

Always return valid JSON matching the exact structure requested.`;

export async function analyzeWithGemini(
  currentReel: Reel,
  interactedReels: Reel[]
): Promise<AIRecommendationResult> {
  const apiKey = (import.meta as any).env?.VITE_GEMINI_API_KEY;
  
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    throw new Error('No API key configured');
  }

  const prompt = buildAnalysisPrompt(currentReel, interactedReels);

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }]
        },
        contents: [{
          parts: [{ text: prompt }]
        }],
        generationConfig: {
          temperature: 0.4,
          topP: 0.9,
          maxOutputTokens: 2048,
          responseMimeType: 'application/json',
        }
      })
    }
  );

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(`Gemini API error: ${response.status} — ${JSON.stringify(error)}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  
  if (!text) {
    throw new Error('Empty response from Gemini');
  }

  const parsed = JSON.parse(text);
  return mapGeminiResponse(parsed, currentReel, false);
}

function buildAnalysisPrompt(currentReel: Reel, interactedReels: Reel[]): string {
  const reelsSummary = interactedReels.map((r, i) =>
    `${i + 1}. "${r.title}"
   Description: ${r.description}
   Tags: ${r.tags.join(', ')}
   Signals: ${r.signals.join(', ')}
   Category: ${r.category}
   Interaction: ${r.interaction_type}`
  ).join('\n\n');

  const poolSummary = RECOMMENDATION_POOL.map(r =>
    `ID: ${r.id} | Title: "${r.title}" | Category: ${r.category} | Difficulty: ${r.difficulty} | Domains: ${r.broader_domains.join(', ')}`
  ).join('\n');

  return `Analyze the following student Reel interaction data and return a JSON recommendation.

CURRENT REEL (just selected by student):
Title: "${currentReel.title}"
Description: ${currentReel.description}
Tags: ${currentReel.tags.join(', ')}
Signals: ${currentReel.signals.join(', ')}

COMPLETE INTERACTION HISTORY (all Reels the student has interacted with):
${reelsSummary}

AVAILABLE RECOMMENDATION POOL (choose one ID from this list):
${poolSummary}

IMPORTANT ANTI-TRAP REMINDER:
Do NOT just match keywords. If interactions include Java meme + software engineer content + coding interview content + laptop comparison, the broader interest is SOFTWARE ENGINEERING AND TECHNOLOGY, not just Java. Recommend system design, career prep, or adjacent technical content — not another Java reel.

Return EXACTLY this JSON structure (no markdown, pure JSON):
{
  "semantic_analysis": {
    "primary_topic": "string",
    "secondary_topics": ["string"],
    "broader_domain": "string",
    "context": "string",
    "entertainment_value": 0-10,
    "educational_value": 0-10,
    "interaction_signal": "string"
  },
  "broader_interest": {
    "primary_interest": "string",
    "supporting_interests": [
      { "name": "string", "confidence": 0-100, "evidence": ["string"] }
    ],
    "overall_confidence": "High" | "Medium" | "Low",
    "reasoning": "string"
  },
  "recommended_reel_id": "string (ID from the pool above)",
  "recommended_reel": {
    "title": "string",
    "category": "AI" | "DSA" | "Java" | "HLD" | "Cybersecurity" | "Cloud" | "Hardware" | "Career" | "Other",
    "difficulty": "Beginner" | "Intermediate" | "Advanced",
    "description": "string",
    "why_recommendation": "string",
    "connection_to_interest": "string"
  },
  "confidence": "High" | "Medium" | "Low",
  "rejected_recommendation": {
    "title": "string",
    "reason": "string",
    "hype_risk": "High" | "Medium" | "Low",
    "educational_value": "High" | "Medium" | "Low",
    "specificity": "High" | "Medium" | "Low"
  },
  "evidence_signals": ["string"]
}`;
}

function mapGeminiResponse(
  parsed: any,
  currentReel: Reel,
  isFallback: boolean
): AIRecommendationResult {
  // Try to match recommended_reel_id to pool
  const poolMatch = RECOMMENDATION_POOL.find(r => r.id === parsed.recommended_reel_id);
  const recommendedReel: RecommendedReel = poolMatch || parsed.recommended_reel || {
    title: 'How a Backend Handles Thousands of User Requests',
    category: 'HLD',
    difficulty: 'Intermediate',
    description: 'From a single API call to load balancers, queues, and databases — how modern backends scale.',
    why_recommendation: 'Natural progression from programming fundamentals to system-level thinking.',
    connection_to_interest: 'Expands software engineering understanding beyond individual code to system architecture.',
  };

  return {
    current_reel_title: currentReel.title,
    semantic_analysis: parsed.semantic_analysis,
    broader_interest: parsed.broader_interest,
    recommended_reel: recommendedReel,
    confidence: parsed.confidence || 'Medium',
    rejected_recommendation: parsed.rejected_recommendation || HYPE_RECOMMENDATIONS[0],
    evidence_signals: parsed.evidence_signals || [],
    is_fallback: isFallback,
  };
}
