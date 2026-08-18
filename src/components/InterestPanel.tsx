import React from 'react';
import { TrendingUp, Target } from 'lucide-react';
import { BroaderInterest, ConfidenceLevel } from '../types';

interface InterestPanelProps {
  interest: BroaderInterest;
  confidence: ConfidenceLevel;
}

const confidenceColors = {
  High: { text: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/30' },
  Medium: { text: 'text-amber-400', bg: 'bg-amber-400/10', border: 'border-amber-400/30' },
  Low: { text: 'text-slate-400', bg: 'bg-slate-400/10', border: 'border-slate-400/30' },
};

export const InterestPanel: React.FC<InterestPanelProps> = ({ interest, confidence }) => {
  const colors = confidenceColors[confidence];

  return (
    <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp size={16} className="text-indigo-400" />
        <h3 className="text-sm font-semibold text-white">AI Interest Intelligence</h3>
        <span className={`ml-auto text-xs px-2 py-0.5 rounded-full border font-medium ${colors.text} ${colors.bg} ${colors.border}`}>
          {confidence} Confidence
        </span>
      </div>

      {/* Primary interest */}
      <div className="mb-4 p-3 rounded-xl" style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)' }}>
        <div className="flex items-center gap-2 mb-1">
          <Target size={13} className="text-indigo-400" />
          <span className="text-xs text-indigo-400 font-medium uppercase tracking-wider">Primary Interest</span>
        </div>
        <p className="text-base font-bold text-white">{interest.primary_interest}</p>
        <p className="text-xs text-slate-400 mt-1 leading-relaxed">{interest.reasoning}</p>
      </div>

      {/* Supporting interests with bars */}
      <div className="space-y-2.5">
        {interest.supporting_interests.slice(0, 5).map((si, i) => (
          <div key={i}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-slate-300 font-medium">{si.name}</span>
              <span className="text-xs text-indigo-400 font-semibold">{si.confidence}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-1000"
                style={{ width: `${si.confidence}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
