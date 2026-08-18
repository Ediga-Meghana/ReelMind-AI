import { Reel, AIRecommendationResult, LoadingStage } from '../types';
import { analyzeWithGemini } from './geminiService';
import { runFallbackAnalysis } from './fallbackAnalysis';

export async function orchestrateAnalysis(
  currentReel: Reel,
  interactedReels: Reel[],
  onStageChange: (stage: LoadingStage) => void
): Promise<AIRecommendationResult> {
  onStageChange('analyzing_reel');
  await delay(400);
  
  onStageChange('extracting_signals');
  await delay(500);
  
  onStageChange('comparing_patterns');
  await delay(400);
  
  onStageChange('inferring_interests');
  await delay(300);
  
  onStageChange('evaluating_quality');
  await delay(300);

  try {
    // Try Gemini first
    const result = await analyzeWithGemini(currentReel, interactedReels);
    
    onStageChange('filtering_hype');
    await delay(300);
    
    onStageChange('generating_recommendation');
    await delay(400);
    
    onStageChange('complete');
    return result;
  } catch (err) {
    // Graceful fallback
    console.info('Gemini unavailable, using fallback analysis:', err);
    
    onStageChange('filtering_hype');
    await delay(200);
    
    onStageChange('generating_recommendation');
    await delay(300);
    
    onStageChange('complete');
    return runFallbackAnalysis(currentReel, interactedReels);
  }
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
