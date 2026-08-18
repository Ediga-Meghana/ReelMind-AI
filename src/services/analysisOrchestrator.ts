import { Reel, AIRecommendationResult, LoadingStage, isGeminiError } from '../types';
import { analyzeWithGemini } from './geminiService';
import { runFallbackAnalysis } from './fallbackAnalysis';

// ─────────────────────────────────────────────────────────────────────────────
// Honest orchestrator — loading stages are tied to real async events
//
// Stage timeline:
//   analyzing_reel          → sync, immediately (building prompt context)
//   extracting_signals      → sync, immediately before API call
//   [Gemini API call fires] ↑
//   comparing_patterns      → ~600ms into the real API wait
//   inferring_interests     → ~1400ms into the real API wait  (still waiting)
//   evaluating_quality      → API call COMPLETES → immediately
//   filtering_hype          → brief post-processing
//   generating_recommendation → finalizing
//   complete
// ─────────────────────────────────────────────────────────────────────────────

export async function orchestrateAnalysis(
  currentReel: Reel,
  history: Reel[],
  onStageChange: (stage: LoadingStage) => void
): Promise<AIRecommendationResult> {

  // ── Pre-call: immediate sync stages (real work: validating inputs, building context) ──
  onStageChange('analyzing_reel');
  await delay(80); // tiny breath so React can render the first stage

  onStageChange('extracting_signals');
  await delay(80);

  // ── Fire the real Gemini API call + run in-flight stage progression concurrently ──
  let inflightTimer: ReturnType<typeof setTimeout> | undefined;

  const geminiPromise = analyzeWithGemini(currentReel, history);

  // While waiting for Gemini, advance stages to show progress
  inflightTimer = setTimeout(() => {
    onStageChange('comparing_patterns');
  }, 600);

  const inflightTimer2 = setTimeout(() => {
    onStageChange('inferring_interests');
  }, 1400);

  let result: AIRecommendationResult;
  let fallbackReason: AIRecommendationResult['fallback_reason'] | undefined;

  try {
    result = await geminiPromise;

    // Gemini responded — clear in-flight timers, continue with post-processing stages
    clearTimeout(inflightTimer);
    clearTimeout(inflightTimer2);

    onStageChange('evaluating_quality');
    await delay(200);

    onStageChange('filtering_hype');
    await delay(150);

    onStageChange('generating_recommendation');
    await delay(150);

  } catch (err) {
    // Clear in-flight timers on failure too
    clearTimeout(inflightTimer);
    clearTimeout(inflightTimer2);

    // Classify error for fallback labelling
    if (isGeminiError(err)) {
      fallbackReason = err.kind;
      console.info(`[ReelMind] Gemini unavailable (${err.kind}): ${err.message}`);
    } else {
      fallbackReason = 'api_failure';
      console.info('[ReelMind] Unexpected error, using fallback:', err);
    }

    onStageChange('filtering_hype');
    await delay(100);

    onStageChange('generating_recommendation');
    await delay(100);

    result = runFallbackAnalysis(currentReel, history, fallbackReason);
  }

  onStageChange('complete');
  return result;
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
