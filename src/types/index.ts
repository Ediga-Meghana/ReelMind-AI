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
