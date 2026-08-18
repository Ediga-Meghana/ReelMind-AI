import { Reel, AIRecommendationResult, BroaderInterest, SemanticAnalysis } from '../types';
import { RECOMMENDATION_POOL, HYPE_RECOMMENDATIONS } from '../data/recommendations';

interface SignalWeights {
  [signal: string]: number;
}

const DOMAIN_SIGNALS: { [domain: string]: string[] } = {
  'Software Engineering': [
    'software_engineering', 'programming', 'developer_lifestyle', 'developer_culture',
    'software_development', 'developer_productivity',
  ],
  'Career & Interviews': [
    'dsa', 'coding_interviews', 'software_engineering_career', 'technology_career', 'professional',
  ],
  'AI & Machine Learning': [
    'ai', 'machine_learning', 'technology_news', 'innovation',
  ],
  'Hardware & Tools': [
    'hardware', 'developer_productivity', 'tools',
  ],
  'Cybersecurity': [
    'cybersecurity', 'security', 'digital_safety', 'technology_awareness',
  ],
  'Entertainment': [
    'gaming', 'entertainment', 'humor', 'esports',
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

  const maxScore = Math.max(...Object.values(domainScores), 1);

  const sortedDomains = Object.entries(domainScores)
    .sort(([, a], [, b]) => b - a)
    .filter(([, score]) => score > 0);

  const primaryDomain = sortedDomains[0]?.[0] || 'Technology';

  // Build supporting interests dynamically from actual signal weights
  const allSignalNames: { name: string; signalKeys: string[]; evidenceLabels: string[] }[] = [
    { name: 'Programming', signalKeys: ['programming', 'java', 'software_engineering'], evidenceLabels: ['Programming content interactions', 'Developer culture engagement'] },
    { name: 'Developer Career', signalKeys: ['software_engineering_career', 'technology_career', 'professional'], evidenceLabels: ['Career-oriented content', 'Interview preparation signals'] },
    { name: 'Coding Interviews', signalKeys: ['coding_interviews', 'dsa'], evidenceLabels: ['DSA content engagement', 'Interview-related humor'] },
    { name: 'Hardware & Tools', signalKeys: ['hardware', 'developer_productivity', 'tools'], evidenceLabels: ['Hardware comparison content', 'Developer productivity signals'] },
    { name: 'AI & Technology', signalKeys: ['ai', 'machine_learning', 'technology_news'], evidenceLabels: ['AI news consumption', 'Technology trend tracking'] },
    { name: 'Cybersecurity', signalKeys: ['cybersecurity', 'security', 'digital_safety'], evidenceLabels: ['Security awareness content', 'Phishing education engagement'] },
    { name: 'Entertainment', signalKeys: ['gaming', 'entertainment', 'esports'], evidenceLabels: ['Gaming content', 'Entertainment signals'] },
  ];

  const supportingInterests = allSignalNames
    .map(({ name, signalKeys, evidenceLabels }) => {
      const score = signalKeys.reduce((sum, k) => sum + (signalWeights[k] || 0), 0);
      const confidence = Math.min(100, Math.round((score / maxScore) * 100));
      const evidenceReels = reels
        .filter(r => r.signals.some(s => signalKeys.includes(s)))
        .map(r => `"${r.title}"`)
        .slice(0, 2);
      return {
        name,
        confidence,
        evidence: evidenceReels.length > 0 ? evidenceReels : evidenceLabels.slice(0, 2),
      };
    })
    .filter(i => i.confidence > 10)
    .sort((a, b) => b.confidence - a.confidence);

  const primaryScore = sortedDomains[0]?.[1] || 0;
  const overallConfidence: 'High' | 'Medium' | 'Low' =
    primaryScore > maxScore * 0.6 ? 'High' :
    primaryScore > maxScore * 0.35 ? 'Medium' : 'Low';

  // Anti-trap logic: if SE signals dominate, override to broader interest
  const seSignals = ['software_engineering', 'programming', 'developer_culture', 'developer_lifestyle', 'coding_interviews', 'software_engineering_career'];
  const seScore = seSignals.reduce((sum, s) => sum + (signalWeights[s] || 0), 0);

  let primaryInterest = primaryDomain;
  let reasoning = `Fallback analysis of ${reels.length} Reel interactions reveals a consistent pattern across multiple signals.`;

  if (seScore > maxScore * 0.75) {
    primaryInterest = 'Software Engineering & Technology';
    reasoning = 'Fallback analysis: Multiple signals across programming humor, developer lifestyle, interview content, and productivity tools consistently point to a broader software engineering identity — not just interest in any single language or tool.';
  } else if (sortedDomains.length > 0) {
    reasoning = `Fallback analysis: The dominant signal cluster maps to "${primaryDomain}" based on weighted interaction signals across ${reels.length} reels.`;
  }

  return {
    primary_interest: primaryInterest,
    supporting_interests: supportingInterests,
    overall_confidence: overallConfidence,
    reasoning,
  };
}

function selectBestRecommendation(
  currentReel: Reel,
  broaderInterest: BroaderInterest,
  signalWeights: SignalWeights
): typeof RECOMMENDATION_POOL[0] {
  const scored = RECOMMENDATION_POOL.map(rec => {
    let score = 0;

    // Signal overlap with interaction history
    rec.target_signals.forEach(signal => {
      score += (signalWeights[signal] || 0) * 2;
    });

    // Domain alignment
    const primaryInterestLower = broaderInterest.primary_interest.toLowerCase();
    rec.broader_domains.forEach(domain => {
      if (
        primaryInterestLower.includes(domain.toLowerCase()) ||
        domain.toLowerCase().includes('software') ||
        domain.toLowerCase().includes('engineering')
      ) {
        score += 5;
      }
    });

    // Anti-trap: penalize Java rec when broader interest is SE not Java
    if (rec.category === 'Java' && broaderInterest.primary_interest.toLowerCase().includes('software engineering')) {
      score -= 10;
    }

    // Anti-repetition: don't recommend same category as current reel unless it deepens
    if (rec.category === currentReel.category) {
      score -= 3;
    }

    return { rec, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0].rec;
}

export function runFallbackAnalysis(
  currentReel: Reel,
  history: Reel[],
  fallbackReason?: AIRecommendationResult['fallback_reason']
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

  // Use history for signal computation; if empty, fall back to current reel signals
  const analysisReels = history.length > 0 ? history : [currentReel];
  const signalWeights = computeSignalWeights(analysisReels);
  const broaderInterest = inferBroaderInterest(analysisReels, signalWeights);
  const bestRec = selectBestRecommendation(currentReel, broaderInterest, signalWeights);

  const evidenceSignals = analysisReels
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
    rejected_recommendation: HYPE_RECOMMENDATIONS[0],
    evidence_signals: evidenceSignals,
    is_fallback: true,
    fallback_reason: fallbackReason,
  };
}
