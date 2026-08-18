import React, { useState } from 'react';
import { Shield, XCircle, CheckCircle2, Eye, AlertTriangle, Zap } from 'lucide-react';
import { AIRecommendationResult } from '../types';

interface TransparencyPanelProps {
  result: AIRecommendationResult;
}

const FALLBACK_REASON_LABELS: Record<NonNullable<AIRecommendationResult['fallback_reason']>, string> = {
  no_api_key: 'No API key configured',
  api_failure: 'Gemini API error',
  network_failure: 'Network unavailable',
  rate_limit: 'Rate limit reached',
  invalid_response: 'Invalid AI response',
};

export const TransparencyPanel: React.FC<TransparencyPanelProps> = ({ result }) => {
  const [showRejected, setShowRejected] = useState(false);
  const { rejected_recommendation, evidence_signals, semantic_analysis, broader_interest, is_fallback, fallback_reason } = result;

  return (
    <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="flex items-center gap-2 mb-4">
        <Shield size={15} className="text-slate-400" />
        <h3 className="text-sm font-semibold text-white">AI Decision Transparency</h3>
        {is_fallback ? (
          <span className="ml-auto flex items-center gap-1 text-xs text-amber-400/80 bg-amber-400/10 border border-amber-400/20 px-2 py-0.5 rounded-full">
            <AlertTriangle size={10} />
            Fallback Intelligence
            {fallback_reason && (
              <span className="ml-1 opacity-70">— {FALLBACK_REASON_LABELS[fallback_reason]}</span>
            )}
          </span>
        ) : (
          <span className="ml-auto flex items-center gap-1 text-xs text-emerald-400/80 bg-emerald-400/10 border border-emerald-400/20 px-2 py-0.5 rounded-full">
            <Zap size={10} />
            Live Gemini AI
          </span>
        )}
      </div>

      {/* Evidence Signals */}
      <div className="mb-4">
        <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Evidence Signals</p>
        <div className="flex flex-wrap gap-1.5">
          {evidence_signals.map((signal, i) => (
            <span key={i} className="text-xs px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
              {signal}
            </span>
          ))}
        </div>
      </div>

      {/* Semantic understanding */}
      <div className="mb-4 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
        <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Reel Semantic Understanding</p>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <p className="text-xs text-slate-500">Primary Topic</p>
            <p className="text-xs text-white font-medium">{semantic_analysis.primary_topic}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Broader Domain</p>
            <p className="text-xs text-white font-medium">{semantic_analysis.broader_domain}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Entertainment</p>
            <div className="flex items-center gap-1">
              <div className="flex-1 h-1 rounded-full bg-white/5">
                <div className="h-full rounded-full bg-rose-400" style={{ width: `${semantic_analysis.entertainment_value * 10}%` }} />
              </div>
              <span className="text-xs text-slate-400">{semantic_analysis.entertainment_value}/10</span>
            </div>
          </div>
          <div>
            <p className="text-xs text-slate-500">Educational</p>
            <div className="flex items-center gap-1">
              <div className="flex-1 h-1 rounded-full bg-white/5">
                <div className="h-full rounded-full bg-emerald-400" style={{ width: `${semantic_analysis.educational_value * 10}%` }} />
              </div>
              <span className="text-xs text-slate-400">{semantic_analysis.educational_value}/10</span>
            </div>
          </div>
        </div>
        <p className="text-xs text-slate-400 mt-2 leading-relaxed">{semantic_analysis.interaction_signal}</p>
      </div>

      {/* Broader interest connection */}
      <div className="mb-4">
        <div className="flex items-center gap-1.5 mb-1">
          <CheckCircle2 size={12} className="text-emerald-400" />
          <p className="text-xs text-slate-500 uppercase tracking-wider">Broader Interest Connection</p>
        </div>
        <div className="flex flex-wrap gap-1">
          {broader_interest.supporting_interests.map((si, i) => (
            <span key={i} className="text-xs px-2 py-0.5 rounded-md bg-emerald-500/8 text-emerald-300/80 border border-emerald-500/15">
              {si.name} · {si.confidence}%
            </span>
          ))}
        </div>
      </div>

      {/* Rejected recommendation */}
      <div>
        <button
          onClick={() => setShowRejected(!showRejected)}
          className="flex items-center gap-1.5 w-full text-left group"
        >
          <AlertTriangle size={12} className="text-amber-500" />
          <p className="text-xs text-amber-500/80 uppercase tracking-wider group-hover:text-amber-400 transition-colors">
            Quality Filter — Rejected Recommendation
          </p>
          <Eye size={11} className="ml-auto text-slate-600 group-hover:text-slate-400 transition-colors" />
        </button>

        {showRejected && (
          <div className="mt-2 p-3 rounded-xl" style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)' }}>
            <div className="flex items-start gap-2 mb-2">
              <XCircle size={14} className="text-red-400 shrink-0 mt-0.5" />
              <p className="text-sm text-white font-medium">"{rejected_recommendation.title}"</p>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-2">{rejected_recommendation.reason}</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Hype Risk', value: rejected_recommendation.hype_risk, high: 'High' },
                { label: 'Edu Value', value: rejected_recommendation.educational_value, low: 'Low' },
                { label: 'Specificity', value: rejected_recommendation.specificity, low: 'Low' },
              ].map(({ label, value, high, low }) => (
                <div key={label} className="text-center">
                  <p className="text-xs text-slate-500">{label}</p>
                  <span className={`text-xs font-semibold px-1.5 py-0.5 rounded ${
                    (high && value === high) || (low && value === low)
                      ? 'text-red-400 bg-red-400/10'
                      : 'text-slate-300 bg-white/5'
                  }`}>
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
