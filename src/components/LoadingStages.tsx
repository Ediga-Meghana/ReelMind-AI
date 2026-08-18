import React from 'react';
import { LoadingStage } from '../types';
import { Zap, AlertTriangle } from 'lucide-react';

const STAGES: { id: LoadingStage; label: string; detail?: string }[] = [
  { id: 'analyzing_reel', label: 'Analyzing Reel context...', detail: 'Parsing content signals & metadata' },
  { id: 'extracting_signals', label: 'Extracting interest signals...', detail: 'Sending to Gemini AI →' },
  { id: 'comparing_patterns', label: 'Comparing interaction patterns...', detail: 'Gemini processing history' },
  { id: 'inferring_interests', label: 'Inferring broader interests...', detail: 'Gemini semantic analysis' },
  { id: 'evaluating_quality', label: 'Evaluating recommendation quality...', detail: 'Post-processing AI response' },
  { id: 'filtering_hype', label: 'Filtering hype and clickbait...', detail: 'Quality gate applied' },
  { id: 'generating_recommendation', label: 'Generating personalized recommendation...', detail: 'Finalizing result' },
];

const STAGE_ORDER = STAGES.map(s => s.id);

interface LoadingStagesProps {
  currentStage: LoadingStage;
  isFallback: boolean;
}

export const LoadingStages: React.FC<LoadingStagesProps> = ({ currentStage, isFallback }) => {
  const currentIndex = STAGE_ORDER.indexOf(currentStage);

  return (
    <div className="rounded-2xl p-6" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="flex items-center gap-2 mb-5">
        <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
        <span className="text-sm font-medium text-indigo-400">
          {isFallback ? 'Fallback Analysis Running' : 'Live Gemini AI Running'}
        </span>
        {!isFallback ? (
          <span className="ml-auto flex items-center gap-1 text-xs text-emerald-400/70">
            <Zap size={10} />
            Live
          </span>
        ) : (
          <span className="ml-auto flex items-center gap-1 text-xs text-amber-400/70">
            <AlertTriangle size={10} />
            Fallback
          </span>
        )}
      </div>
      <div className="space-y-3">
        {STAGES.map((stage, i) => {
          const isDone = i < currentIndex;
          const isActive = i === currentIndex;
          // Highlight the "Sending to Gemini" stage specially
          const isGeminiStage = stage.id === 'extracting_signals';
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
              <div className="flex-1 min-w-0">
                <span className={`text-sm ${
                  isActive ? 'text-white font-medium' :
                  isDone ? 'text-slate-400' : 'text-slate-600'
                }`}>
                  {stage.label}
                </span>
                {isActive && stage.detail && (
                  <p className={`text-xs mt-0.5 ${isGeminiStage ? 'text-indigo-400/70' : 'text-slate-600'}`}>
                    {stage.detail}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
