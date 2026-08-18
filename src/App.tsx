import React, { useState, useCallback, useRef } from 'react';
import { Header } from './components/Header';
import { ReelCard } from './components/ReelCard';
import { LoadingStages } from './components/LoadingStages';
import { InterestPanel } from './components/InterestPanel';
import { RecommendationPanel } from './components/RecommendationPanel';
import { TransparencyPanel } from './components/TransparencyPanel';
import { SAMPLE_REELS, DEFAULT_INTERACTED_REELS, DEFAULT_CURRENT_REEL_ID } from './data/reels';
import { orchestrateAnalysis } from './services/analysisOrchestrator';
import { Reel, AIRecommendationResult, LoadingStage } from './types';
import { AlertCircle, RefreshCw, History, Zap } from 'lucide-react';

function App() {
  // ── Interaction state — both are mutable by the user ──────────────────────
  const [currentReelId, setCurrentReelId] = useState<string>(DEFAULT_CURRENT_REEL_ID);
  const [historyIds, setHistoryIds] = useState<Set<string>>(new Set(DEFAULT_INTERACTED_REELS));

  // ── Analysis state ─────────────────────────────────────────────────────────
  const [result, setResult] = useState<AIRecommendationResult | null>(null);
  const [loadingStage, setLoadingStage] = useState<LoadingStage>('idle');
  const [error, setError] = useState<string | null>(null);

  // Track whether the last completed analysis used live Gemini (null = not yet run)
  const [isAIAvailable, setIsAIAvailable] = useState<boolean | null>(null);

  // Ref to abort stale analysis runs if user clicks rapidly
  const runIdRef = useRef<number>(0);

  // ── Derived values ─────────────────────────────────────────────────────────
  const currentReel = SAMPLE_REELS.find(r => r.id === currentReelId)!;
  const historyReels = SAMPLE_REELS.filter(r => historyIds.has(r.id));

  const isLoading = loadingStage !== 'idle' && loadingStage !== 'complete' && loadingStage !== 'error';

  // ── Core analysis runner ───────────────────────────────────────────────────
  const runAnalysis = useCallback(async (reel: Reel, history: Reel[]) => {
    const myRunId = ++runIdRef.current;

    setError(null);
    setResult(null);
    setLoadingStage('analyzing_reel');

    try {
      const analysisResult = await orchestrateAnalysis(
        reel,
        history,
        (stage) => {
          // Ignore stage updates from stale runs
          if (myRunId === runIdRef.current) {
            setLoadingStage(stage);
          }
        }
      );

      if (myRunId !== runIdRef.current) return; // stale run — discard

      setResult(analysisResult);
      setIsAIAvailable(!analysisResult.is_fallback);
    } catch (err) {
      if (myRunId !== runIdRef.current) return;
      setError('Analysis failed unexpectedly. Please try again.');
      setLoadingStage('error');
    }
  }, []);

  // ── User interactions ──────────────────────────────────────────────────────

  /** Set a reel as the current reel and re-run analysis */
  const handleSetCurrentReel = useCallback((reelId: string) => {
    if (isLoading) return;
    setCurrentReelId(reelId);

    // Ensure the new current reel is also in history
    const newHistory = new Set(historyIds);
    newHistory.add(reelId);
    // Only update historyIds state if we're actually adding a new one
    if (!historyIds.has(reelId)) {
      setHistoryIds(newHistory);
    }

    const reel = SAMPLE_REELS.find(r => r.id === reelId)!;
    const history = SAMPLE_REELS.filter(r => newHistory.has(r.id));
    runAnalysis(reel, history);
  }, [isLoading, historyIds, runAnalysis]);

  /** Toggle a reel in/out of the interaction history */
  const handleToggleHistory = useCallback((reelId: string) => {
    if (isLoading) return;

    setHistoryIds(prev => {
      const next = new Set(prev);
      if (next.has(reelId)) {
        // Don't allow removing the current reel from history (it's always in history)
        if (reelId === currentReelId) return prev;
        next.delete(reelId);
      } else {
        next.add(reelId);
      }
      // Re-run analysis with updated history
      const reel = SAMPLE_REELS.find(r => r.id === currentReelId)!;
      const history = SAMPLE_REELS.filter(r => next.has(r.id));
      // Schedule after state update
      setTimeout(() => runAnalysis(reel, history), 0);
      return next;
    });
  }, [isLoading, currentReelId, runAnalysis]);

  /** Re-run analysis with current state */
  const handleRerun = useCallback(() => {
    runAnalysis(currentReel, historyReels.length > 0 ? historyReels : [currentReel]);
  }, [currentReel, historyReels, runAnalysis]);

  // Run analysis on first mount
  React.useEffect(() => {
    runAnalysis(currentReel, historyReels);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen" style={{ background: '#0a0a0f' }}>
      <Header isAIAvailable={isAIAvailable} isFallback={result?.is_fallback ?? false} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Page title */}
        <div className="mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold font-display text-white mb-2">
            Interest Intelligence{' '}
            <span style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Dashboard</span>
          </h2>
          <p className="text-slate-400 text-sm">
            Click a Reel to set it as <span className="text-indigo-400 font-medium">Current</span>.
            Use the <span className="text-emerald-400 font-medium">✓</span> badge to add/remove it from your{' '}
            <span className="text-slate-300 font-medium">interaction history</span>. Changing history re-runs the AI analysis.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[1fr_400px] gap-6">
          {/* Left column */}
          <div className="space-y-6">
            {/* Reel History selector */}
            <section>
              <div className="flex items-center gap-2 mb-4">
                <History size={15} className="text-slate-400" />
                <h3 className="text-base font-semibold text-white">Interaction History</h3>
                <span className="text-xs text-slate-500 bg-white/5 px-2 py-0.5 rounded-full border border-white/5">
                  {historyIds.size} selected
                </span>
                <span className="text-xs text-slate-600 ml-1">/ {SAMPLE_REELS.length} Reels</span>
              </div>

              {/* Legend */}
              <div className="flex flex-wrap items-center gap-4 mb-3 text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded bg-indigo-500/60 ring-2 ring-indigo-500 ring-offset-1 ring-offset-[#0a0a0f]" />
                  Current Reel (click to change)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded bg-emerald-500/30 ring-1 ring-emerald-500/50" />
                  In history (✓ to toggle)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded bg-white/5 ring-1 ring-white/10" />
                  Not in history
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {SAMPLE_REELS.map(reel => (
                  <ReelCard
                    key={reel.id}
                    reel={reel}
                    isInHistory={historyIds.has(reel.id)}
                    isCurrent={reel.id === currentReelId}
                    isDisabled={isLoading}
                    onSetCurrent={() => handleSetCurrentReel(reel.id)}
                    onToggleHistory={() => handleToggleHistory(reel.id)}
                  />
                ))}
              </div>
            </section>

            {/* Analysis result — left column wide cards */}
            {result && !isLoading && (
              <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <InterestPanel
                  interest={result.broader_interest}
                  confidence={result.confidence}
                />
                <TransparencyPanel result={result} />
              </section>
            )}
          </div>

          {/* Right column — recommendation + loading */}
          <div className="space-y-4">
            {isLoading ? (
              <LoadingStages currentStage={loadingStage} isFallback={false} />
            ) : error ? (
              <div className="rounded-2xl p-6" style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)' }}>
                <div className="flex items-center gap-2 mb-3">
                  <AlertCircle size={16} className="text-red-400" />
                  <span className="text-sm font-medium text-red-400">Analysis Error</span>
                </div>
                <p className="text-xs text-slate-400 mb-4">{error}</p>
                <button
                  onClick={handleRerun}
                  className="flex items-center gap-2 text-xs text-white bg-white/10 hover:bg-white/15 px-3 py-2 rounded-lg transition-colors"
                >
                  <RefreshCw size={12} />
                  Try Again
                </button>
              </div>
            ) : result ? (
              <RecommendationPanel result={result} />
            ) : null}

            {/* Current reel summary card */}
            {currentReel && (
              <div className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Analyzing</p>
                <div className={`flex items-center gap-3 rounded-xl p-3`} style={{ background: 'rgba(255,255,255,0.03)' }}>
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${currentReel.thumbnail_gradient} flex items-center justify-center text-2xl shrink-0`}>
                    {currentReel.thumbnail_emoji}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{currentReel.title}</p>
                    <p className="text-xs text-white/60 mt-0.5">{currentReel.category}</p>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <div className="text-xs text-slate-500">
                    History:{' '}
                    <span className="text-slate-300">{historyIds.size} Reel{historyIds.size !== 1 ? 's' : ''}</span>
                  </div>
                  <button
                    onClick={handleRerun}
                    disabled={isLoading}
                    className="ml-auto flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    title="Re-run analysis with current selection"
                  >
                    <Zap size={11} />
                    Re-analyze
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
