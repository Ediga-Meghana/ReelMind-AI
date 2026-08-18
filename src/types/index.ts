export interface Reel {
  id: string;
  title: string;
  description: string;
  category: ReelCategory;
  tags: string[];
  signals: string[];
  thumbnail_emoji: string;
  thumbnail_gradient: string;
  interacted: boolean;
  interaction_type: 'watched' | 'liked' | 'shared' | 'saved';
  duration: string;
  views: string;
}

export type ReelCategory =
  | 'Programming'
  | 'Career'
  | 'AI'
  | 'Hardware'
  | 'Gaming'
  | 'Cybersecurity'
  | 'Entertainment'
  | 'News';

export interface SemanticAnalysis {
  primary_topic: string;
  secondary_topics: string[];
  broader_domain: string;
  context: string;
  entertainment_value: number;
  educational_value: number;
  interaction_signal: string;
}

export interface InterestSignal {
  name: string;
  confidence: number;
  evidence: string[];
}

export interface BroaderInterest {
  primary_interest: string;
  supporting_interests: InterestSignal[];
  overall_confidence: 'High' | 'Medium' | 'Low';
  reasoning: string;
}

export type RecommendationCategory =
  | 'AI'
  | 'DSA'
  | 'Java'
  | 'HLD'
  | 'Cybersecurity'
  | 'Cloud'
  | 'Hardware'
  | 'Career'
  | 'Other';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type ConfidenceLevel = 'High' | 'Medium' | 'Low';

export interface RecommendedReel {
  title: string;
  category: RecommendationCategory;
  difficulty: DifficultyLevel;
  description: string;
  why_recommendation: string;
  connection_to_interest: string;
}

export interface RejectedRecommendation {
  title: string;
  reason: string;
  hype_risk: 'High' | 'Medium' | 'Low';
  educational_value: 'High' | 'Medium' | 'Low';
  specificity: 'High' | 'Medium' | 'Low';
}

export interface QualityEvaluation {
  relevance: number;
  educational_value: number;
  practical_value: number;
  specificity: number;
  credibility: number;
  clickbait_risk: number;
  hype_risk: number;
  passed: boolean;
}

export interface AIRecommendationResult {
  current_reel_title: string;
  semantic_analysis: SemanticAnalysis;
  broader_interest: BroaderInterest;
  recommended_reel: RecommendedReel;
  confidence: ConfidenceLevel;
  rejected_recommendation: RejectedRecommendation;
  evidence_signals: string[];
  is_fallback: boolean;
  /** Reason fallback was triggered — only present when is_fallback is true */
  fallback_reason?: 'no_api_key' | 'api_failure' | 'network_failure' | 'rate_limit' | 'invalid_response';
}

export type LoadingStage =
  | 'idle'
  | 'analyzing_reel'
  | 'extracting_signals'
  | 'comparing_patterns'
  | 'inferring_interests'
  | 'evaluating_quality'
  | 'filtering_hype'
  | 'generating_recommendation'
  | 'complete'
  | 'error';

/** Typed error thrown by geminiService for proper fallback classification */
export interface GeminiError extends Error {
  readonly isGeminiError: true;
  readonly kind: AIRecommendationResult['fallback_reason'];
}

export function makeGeminiError(
  message: string,
  kind: AIRecommendationResult['fallback_reason']
): GeminiError {
  const err = new Error(message) as GeminiError;
  (err as unknown as Record<string, unknown>).isGeminiError = true;
  (err as unknown as Record<string, unknown>).kind = kind;
  err.name = 'GeminiError';
  return err;
}

export function isGeminiError(err: unknown): err is GeminiError {
  return (
    typeof err === 'object' &&
    err !== null &&
    (err as Record<string, unknown>).isGeminiError === true
  );
}
