import React from 'react';
import { LoadingStage } from '../types';

const STAGES: { id: LoadingStage; label: string }[] = [
  { id: 'analyzing_reel', label: 'Analyzing Reel context...' },
  { id: 'extracting_signals', label: 'Extracting interest signals...' },
  { id: 'comparing_patterns', label: 'Comparing interaction patterns...' },
  { id: 'inferring_interests', label: 'Inferring broader interests...' },
  { id: 'evaluating_quality', label: 'Evaluating recommendation quality...' },
  { id: 'filtering_hype', label: 'Filtering hype and clickbait...' },
  { id: 'generating_recommendation', label: 'Generating personalized recommendation...' },
];

const STAGE_ORDER = STAGES.map(s => s.id);

interface LoadingStagesProps {
  currentStage: LoadingStage;
}

export const LoadingStages: React.FC<LoadingStagesProps> = ({ currentStage }) => {
  const currentIndex = STAGE_ORDER.indexOf(currentStage);

  return (
    <div className="rounded-2xl p-6" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="flex items-center gap-2 mb-5">
        <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
        <span className="text-sm font-medium text-indigo-400">AI Analysis Running</span>
      </div>
      <div className="space-y-3">
        {STAGES.map((stage, i) => {
          const isDone = i < currentIndex;
          const isActive = i === currentIndex;
          return (
            <div key={stage.id} className={`flex items-center gap-3 transition-all duration-300 ${
              isActive ? 'opacity-100' : isDone ? 'opacity-60' : 'opacity-20'
            }`}>
              <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                isDone ? 'bg-emerald-500/20 border border-emerald-500/50' :
                isActive ? 'bg-indigo-500/20 border border-indigo-500/50' :
                'bg-white/5 border border-white/10'
              }`}>
                {isDone ? (
                  <span className="text-emerald-400 text-xs">✓</span>
                ) : isActive ? (
                  <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
                ) : null}
              </div>
              <span className={`text-sm ${
                isActive ? 'text-white font-medium' :
                isDone ? 'text-slate-400' : 'text-slate-600'
              }`}>
                {stage.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
