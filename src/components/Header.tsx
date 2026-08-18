import React from 'react';
import { Brain, Wifi, WifiOff, Zap, AlertTriangle } from 'lucide-react';

interface HeaderProps {
  isAIAvailable: boolean | null;
  isFallback: boolean;
}

export const Header: React.FC<HeaderProps> = ({ isAIAvailable, isFallback }) => {
  return (
    <header className="sticky top-0 z-50 border-b border-white/5" style={{ background: 'rgba(10,10,15,0.85)', backdropFilter: 'blur(20px)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
            <Brain size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white font-display leading-none tracking-tight">
              ReelMind <span className="text-indigo-400">AI</span>
            </h1>
            <p className="text-xs text-slate-500 leading-none mt-0.5">Interest Intelligence Engine</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Fallback mode warning */}
          {isFallback && (
            <span className="hidden sm:flex items-center gap-1.5 text-xs text-amber-400/90 bg-amber-400/10 px-2.5 py-1 rounded-full border border-amber-400/20">
              <AlertTriangle size={11} />
              Fallback Intelligence
            </span>
          )}

          {/* Live AI / Fallback / checking status pill */}
          <div className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border ${
            isAIAvailable === null
              ? 'text-slate-400 bg-slate-400/10 border-slate-400/20'
              : isAIAvailable
              ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20'
              : 'text-amber-400 bg-amber-400/10 border-amber-400/20'
          }`}>
            {isAIAvailable === null ? (
              <WifiOff size={11} />
            ) : isAIAvailable ? (
              <Zap size={11} />
            ) : (
              <Wifi size={11} className="opacity-50" />
            )}
            <span className="hidden sm:inline">
              {isAIAvailable === null
                ? 'Checking AI...'
                : isAIAvailable
                ? 'Live Gemini AI'
                : 'Fallback Mode'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
