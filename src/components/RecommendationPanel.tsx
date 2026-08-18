import React from 'react';
import { Sparkles, BookOpen, BarChart3, ChevronRight, Tag } from 'lucide-react';
import { AIRecommendationResult, ConfidenceLevel, DifficultyLevel, RecommendationCategory } from '../types';

interface RecommendationPanelProps {
  result: AIRecommendationResult;
}

const categoryColors: Record<RecommendationCategory, { bg: string; text: string; border: string }> = {
  AI: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/30' },
  DSA: { bg: 'bg-violet-500/10', text: 'text-violet-400', border: 'border-violet-500/30' },
  Java: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/30' },
  HLD: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/30' },
  Cybersecurity: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/30' },
  Cloud: { bg: 'bg-sky-500/10', text: 'text-sky-400', border: 'border-sky-500/30' },
  Hardware: { bg: 'bg-slate-500/10', text: 'text-slate-400', border: 'border-slate-500/30' },
  Career: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/30' },
  Other: { bg: 'bg-gray-500/10', text: 'text-gray-400', border: 'border-gray-500/30' },
};

const difficultyBadge: Record<DifficultyLevel, { label: string; color: string }> = {
  Beginner: { label: 'Beginner', color: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30' },
  Intermediate: { label: 'Intermediate', color: 'text-amber-400 bg-amber-400/10 border-amber-400/30' },
  Advanced: { label: 'Advanced', color: 'text-red-400 bg-red-400/10 border-red-400/30' },
};

const confidenceBadge: Record<ConfidenceLevel, { color: string }> = {
  High: { color: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30' },
  Medium: { color: 'text-amber-400 bg-amber-400/10 border-amber-400/30' },
  Low: { color: 'text-slate-400 bg-slate-400/10 border-slate-400/30' },
};

export const RecommendationPanel: React.FC<RecommendationPanelProps> = ({ result }) => {
  const { recommended_reel, broader_interest, confidence, current_reel_title } = result;
  const catColors = categoryColors[recommended_reel.category];
  const diff = difficultyBadge[recommended_reel.difficulty];
  const conf = confidenceBadge[confidence];

  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.25)' }}>
      {/* Header */}
      <div className="px-5 pt-5 pb-4 border-b border-white/5">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles size={16} className="text-indigo-400" />
          <span className="text-sm font-semibold text-white">AI Recommendation</span>
          <span className={`ml-auto text-xs px-2 py-0.5 rounded-full border font-medium ${conf.color}`}>
            {confidence} Confidence
          </span>
        </div>
        <div className="text-xs text-slate-500 mb-1">Current Reel</div>
        <p className="text-sm text-slate-300 font-medium">{current_reel_title}</p>
      </div>

      {/* Interest detected */}
      <div className="px-5 py-4 border-b border-white/5">
        <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Interest Detected</div>
        <p className="text-base font-bold text-white">{broader_interest.primary_interest}</p>
        <p className="text-xs text-slate-400 mt-1 leading-relaxed">{broader_interest.reasoning}</p>
      </div>

      {/* Recommended reel */}
      <div className="px-5 py-4">
        <div className="text-xs text-slate-500 uppercase tracking-wider mb-3">Recommended Tech Reel</div>
        
        <div className="rounded-xl p-4 mb-4" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shrink-0">
              <BookOpen size={16} className="text-white" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-bold text-white leading-tight mb-2">{recommended_reel.title}</h4>
              <div className="flex flex-wrap gap-1.5 mb-2">
                <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${catColors.text} ${catColors.bg} ${catColors.border}`}>
                  <Tag size={10} className="inline mr-1" />
                  {recommended_reel.category}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${diff.color}`}>
                  {diff.label}
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{recommended_reel.description}</p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <BarChart3 size={12} className="text-indigo-400" />
              <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">Why This Recommendation</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{recommended_reel.why_recommendation}</p>
          </div>
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <ChevronRight size={12} className="text-slate-500" />
              <span className="text-xs text-slate-500 uppercase tracking-wider">Connection to Interest</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">{recommended_reel.connection_to_interest}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
