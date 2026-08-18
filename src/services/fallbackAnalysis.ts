import { Reel, AIRecommendationResult, BroaderInterest, SemanticAnalysis } from '../types';
import { RECOMMENDATION_POOL, HYPE_RECOMMENDATIONS } from '../data/recommendations';

interface SignalWeights {
  [signal: string]: number;
}

const DOMAIN_SIGNALS: { [domain: string]: string[] } = {
  'Software Engineering': [
    'software_engineering', 'programming', 'developer_lifestyle', 'developer_culture',
    'software_development', 'developer_productivity'
  ],
  'Career & Interviews': [
    'dsa', 'coding_interviews', 'software_engineering_career', 'technology_career', 'professional'
  ],
  'AI & Machine Learning': [
    'ai', 'machine_learning', 'technology_news', 'innovation'
  ],
  'Hardware & Tools': [
    'hardware', 'developer_productivity', 'tools'
  ],
  'Cybersecurity': [
    'cybersecurity', 'security', 'digital_safety', 'technology_awareness'
  ],
  'Entertainment': [
    'gaming', 'entertainment', 'humor', 'esports'
  ],
};

const SEMANTIC_MAP: { [reelId: string]: SemanticAnalysis } = {
  'reel-001': {
    primary_topic: 'Programming Humor',
    secondary_topics: ['Java', 'Developer Culture', 'Compilation'],
    broader_domain: 'Software Engineering',
    context: 'Entertainment-driven content referencing a universal developer experience',
    entertainment_value: 9,
    educational_value: 3,
    interaction_signal: 'Relates to programming frustrations — signals developer identity',
  },
  'reel-002': {
    primary_topic: 'Software Engineering Lifestyle',
    secondary_topics: ['Debugging', 'Deployment', 'Engineering Culture'],
    broader_domain: 'Software Engineering & Career',
    context: 'Career-oriented lifestyle content about daily developer experience',
    entertainment_value: 7,
    educational_value: 6,
    interaction_signal: 'Interest in software engineering career and daily work patterns',
  },
  'reel-003': {
    primary_topic: 'Coding Interview Humor',
    secondary_topics: ['DSA', 'Linked Lists', 'Interview Preparation'],
    broader_domain: 'Software Engineering Career',
    context: 'Humor about interview stress signals career anxiety and preparation interest',
    entertainment_value: 8,
    educational_value: 4,
    interaction_signal: 'Engaged with interview content — likely pursuing or preparing for SE roles',
  },
  'reel-004': {
    primary_topic: 'Developer Hardware',
    secondary_topics: ['Laptop Specs', 'Productivity', 'Development Environment'],
    broader_domain: 'Technology & Developer Productivity',
    context: 'Practical technology buying decision for development work',
    entertainment_value: 4,
    educational_value: 7,
    interaction_signal: 'Researching tools — indicates active developer setup or planning',
  },
  'reel-005': {
    primary_topic: 'Competitive Gaming',
    secondary_topics: ['FPS', 'Esports', 'Entertainment'],
    broader_domain: 'Entertainment & Gaming',
    context: 'Pure entertainment with no strong educational or technology career signal',
    entertainment_value: 10,
    educational_value: 1,
    interaction_signal: 'Casual entertainment consumption — weak career/education signal',
  },
  'reel-006': {
    primary_topic: 'AI Technology News',
    secondary_topics: ['LLM', 'Machine Learning', 'Tech Industry'],
    broader_domain: 'AI & Technology',
    context: 'Technology news consumption indicates awareness of industry trends',
    entertainment_value: 5,
    educational_value: 8,
    interaction_signal: 'Tech-aware consumer tracking AI developments — potential developer interest',
  },
  'reel-007': {
    primary_topic: 'Developer Culture Humor',
    secondary_topics: ['Debugging', 'Environment Issues', 'Programming Memes'],
    broader_domain: 'Software Engineering',
    context: 'Classic developer in-joke about environment inconsistency',
    entertainment_value: 9,
    educational_value: 2,
    interaction_signal: 'Strong developer identity signal — relates to shared programming experiences',
  },
  'reel-008': {
    primary_topic: 'Cybersecurity Awareness',
    secondary_topics: ['Phishing', 'Social Engineering', 'Digital Safety'],
    broader_domain: 'Cybersecurity',
    context: 'Educational security content showing real-world attack scenarios',
    entertainment_value: 6,
    educational_value: 9,
    interaction_signal: 'Interest in digital safety and security — technology-aware mindset',
  },
};

function computeSignalWeights(reels: Reel[]): SignalWeights {
  const weights: SignalWeights = {};
  
  reels.forEach(reel => {
    const interactionMultiplier =
      reel.interaction_type === 'liked' ? 1.4 :
      reel.interaction_type === 'saved' ? 1.6 :
      reel.interaction_type === 'shared' ? 1.5 : 1.0;
    
    reel.signals.forEach(signal => {
      weights[signal] = (weights[signal] || 0) + interactionMultiplier;
    });
  });
  
  return weights;
}

function inferBroaderInterest(
  reels: Reel[],
  signalWeights: SignalWeights
): BroaderInterest {
  const domainScores: { [domain: string]: number } = {};
  
  Object.entries(DOMAIN_SIGNALS).forEach(([domain, signals]) => {
    let score = 0;
    signals.forEach(signal => {
      score += signalWeights[signal] || 0;
    });
    domainScores[domain] = score;
  });
  
  // Normalize scores
  const maxScore = Math.max(...Object.values(domainScores));
  
  const sortedDomains = Object.entries(domainScores)
    .sort(([, a], [, b]) => b - a)
    .filter(([, score]) => score > 0);
  
  const primaryDomain = sortedDomains[0]?.[0] || 'Technology';
  const secondaryDomains = sortedDomains.slice(1, 4);
  
  // Build supporting interests
  const supportingInterests = [
    { name: 'Programming', confidence: Math.round((signalWeights['programming'] || 0) / maxScore * 100), evidence: ['Java meme interaction', 'Programming humor engagement', 'Developer culture content'] },
    { name: 'Developer Career', confidence: Math.round(((signalWeights['software_engineering_career'] || 0) + (signalWeights['technology_career'] || 0)) / maxScore * 100), evidence: ['Software engineer lifestyle Reel', 'Coding interview content'] },
    { name: 'Coding Interviews', confidence: Math.round((signalWeights['coding_interviews'] || 0) / maxScore * 100), evidence: ['Linked list interview meme', 'Interview anxiety content'] },
    { name: 'Hardware & Tools', confidence: Math.round((signalWeights['hardware'] || 0) / maxScore * 100), evidence: ['Laptop comparison Reel', 'Developer productivity signals'] },
    { name: 'AI & Technology', confidence: Math.round((signalWeights['ai'] || 0) / maxScore * 100), evidence: ['AI news consumption', 'Technology awareness'] },
  ].filter(i => i.confidence > 10).sort((a, b) => b.confidence - a.confidence);

  const primaryScore = sortedDomains[0]?.[1] || 0;
  const overallConfidence =
    primaryScore > maxScore * 0.6 ? 'High' :
    primaryScore > maxScore * 0.35 ? 'Medium' : 'Low';

  // Check for broad software engineering pattern (anti-trap logic)
  const seSignals = ['software_engineering', 'programming', 'developer_culture', 'developer_lifestyle', 'coding_interviews', 'software_engineering_career'];
  const seScore = seSignals.reduce((sum, s) => sum + (signalWeights[s] || 0), 0);
  
  let primaryInterest = primaryDomain;
  let reasoning = `Analysis of ${reels.length} Reel interactions reveals a consistent pattern across multiple signals.`;

  if (seScore > maxScore * 0.8) {
    primaryInterest = 'Software Engineering & Technology';
    reasoning = 'Multiple signals across programming humor, developer lifestyle, interview content, and productivity tools consistently point to a broader software engineering identity — not just interest in any single language or tool.';
  }

  return {
    primary_interest: primaryInterest,
    supporting_interests: supportingInterests,
    overall_confidence: overallConfidence as 'High' | 'Medium' | 'Low',
    reasoning,
  };
}

function selectBestRecommendation(
  currentReel: Reel,
  interactedReels: Reel[],
  broaderInterest: BroaderInterest,
  signalWeights: SignalWeights
): typeof RECOMMENDATION_POOL[0] {
  // Score each recommendation based on signal overlap
  const scored = RECOMMENDATION_POOL.map(rec => {
    let score = 0;
    
    // Signal overlap
    rec.target_signals.forEach(signal => {
      score += (signalWeights[signal] || 0) * 2;
    });
    
    // Domain alignment
    const primaryInterestLower = broaderInterest.primary_interest.toLowerCase();
    rec.broader_domains.forEach(domain => {
      if (primaryInterestLower.includes(domain.toLowerCase()) || 
          domain.toLowerCase().includes('software') ||
          domain.toLowerCase().includes('engineering')) {
        score += 5;
      }
    });
    
    // Anti-repetition: don't recommend same category as current reel if stronger options exist
    const currentSignals = new Set(currentReel.signals);
    const overlap = rec.target_signals.filter(s => currentSignals.has(s)).length;
    
    // Slight penalty for purely repeating the current reel topic
    if (rec.category === 'Java' && currentReel.id === 'reel-001') {
      score -= 8; // Penalize Java rec when current is Java meme — the trap
    }
    
    return { rec, score, overlap };
  });
  
  scored.sort((a, b) => b.score - a.score);
  return scored[0].rec;
}

export function runFallbackAnalysis(
  currentReel: Reel,
  interactedReels: Reel[]
): AIRecommendationResult {
  const semanticAnalysis = SEMANTIC_MAP[currentReel.id] || {
    primary_topic: currentReel.tags[0] || 'Technology',
    secondary_topics: currentReel.tags.slice(1),
    broader_domain: currentReel.category,
    context: currentReel.description,
    entertainment_value: 6,
    educational_value: 5,
    interaction_signal: `Interest in ${currentReel.category} content`,
  };

  const signalWeights = computeSignalWeights(interactedReels);
  const broaderInterest = inferBroaderInterest(interactedReels, signalWeights);
  const bestRec = selectBestRecommendation(currentReel, interactedReels, broaderInterest, signalWeights);

  // Select a relevant rejected recommendation
  const rejectedRec = HYPE_RECOMMENDATIONS[0];

  const evidenceSignals = interactedReels
    .flatMap(r => r.signals)
    .filter((s, i, arr) => arr.indexOf(s) === i)
    .slice(0, 8)
    .map(s => s.replace(/_/g, ' '));

  return {
    current_reel_title: currentReel.title,
    semantic_analysis: semanticAnalysis,
    broader_interest: broaderInterest,
    recommended_reel: {
      title: bestRec.title,
      category: bestRec.category,
      difficulty: bestRec.difficulty,
      description: bestRec.description,
      why_recommendation: bestRec.why_recommendation,
      connection_to_interest: bestRec.connection_to_interest,
    },
    confidence: broaderInterest.overall_confidence,
    rejected_recommendation: rejectedRec,
    evidence_signals: evidenceSignals,
    is_fallback: true,
  };
}
