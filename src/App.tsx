import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { ReelCard } from './components/ReelCard';
import { LoadingStages } from './components/LoadingStages';
import { InterestPanel } from './components/InterestPanel';
import { RecommendationPanel } from './components/RecommendationPanel';
import { TransparencyPanel } from './components/TransparencyPanel';
import { SAMPLE_REELS, DEFAULT_INTERACTED_REELS, DEFAULT_CURRENT_REEL_ID } from './data/reels';
import { orchestrateAnalysis } from './services/analysisOrchestrator';
import { Reel, AIRecommendationResult, LoadingStage } from './types';
import { AlertCircle, RefreshCw } from 'lucide-react';

function App() {
  const [currentReelId, setCurrentReelId] = useState<string>(DEFAULT_CURRENT_REEL_ID);
  const [interactedIds] = useState<Set<string>>(new Set(DEFAULT_INTERACTED_REELS));
  const [result, setResult] = useState<AIRecommendationResult | null>(null);
  const [loadingStage, setLoadingStage] = useState<LoadingStage>('idle');
  const [error, setError] = useState<string | null>(null);
  const [isAIAvailable, setIsAIAvailable] = useState<boolean | null>(null);

  const currentReel = SAMPLE_REELS.find(r => r.id === currentReelId)!;
  const interactedReels = SAMPLE_REELS.filter(r => interactedIds.has(r.id));

  const runAnalysis = useCallback(async (reel: Reel, history: Reel[]) => {
    setError(null);
    setResult(null);
    setLoadingStage('analyzing_reel');

    try {
      const analysisResult = await orchestrateAnalysis(
        reel,
        history,
        (stage) => setLoadingStage(stage)
      );
      setResult(analysisResult);
      setIsAIAvailable(!analysisResult.is_fallback);
    } catch (err) {
      setError('Analysis failed. Please try again.');
      setLoadingStage('error');
    }
  }, []);

  useEffect(() => {
    runAnalysis(currentReel, interactedReels);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentReelId]);

  const handleReelClick = (reelId: string) => {
    if (loadingStage !== 'idle' && loadingStage !== 'complete' && loadingStage !== 'error') return;
    setCurrentReelId(reelId);
  };

  const isLoading = loadingStage !== 'idle' && loadingStage !== 'complete' && loadingStage !== 'error';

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
          <p className="text-slate-400 text-sm">Click any Reel to analyze your interests and receive personalized recommendations.</p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[1fr_400px] gap-6">
          {/* Left column */}
          <div className="space-y-6">
            {/* Reel History */}
            <section>
              <div className="flex items-center gap-2 mb-4">
                <h3 className="text-base font-semibold text-white">Student Interaction History</h3>
                <span className="text-xs text-slate-500 bg-white/5 px-2 py-0.5 rounded-full border border-white/5">
                  {SAMPLE_REELS.length} Reels
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {SAMPLE_REELS.map(reel => (
                  <ReelCard
                    key={reel.id}
                    reel={reel}
                    isSelected={interactedIds.has(reel.id)}
                    isCurrent={reel.id === currentReelId}
                    onClick={() => handleReelClick(reel.id)}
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

          {/* Right column — sticky recommendation */}
          <div className="space-y-4">
            {isLoading ? (
              <LoadingStages currentStage={loadingStage} />
            ) : error ? (
              <div className="rounded-2xl p-6" style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)' }}>
                <div className="flex items-center gap-2 mb-3">
                  <AlertCircle size={16} className="text-red-400" />
                  <span className="text-sm font-medium text-red-400">Analysis Error</span>
                </div>
                <p className="text-xs text-slate-400 mb-4">{error}</p>
                <button
                  onClick={() => runAnalysis(currentReel, interactedReels)}
                  className="flex items-center gap-2 text-xs text-white bg-white/10 hover:bg-white/15 px-3 py-2 rounded-lg transition-colors"
                >
                  <RefreshCw size={12} />
                  Try Again
                </button>
              </div>
            ) : result ? (
              <RecommendationPanel result={result} />
            ) : null}

            {/* Current reel summary */}
            {currentReel && (
              <div className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Analyzing</p>
                <div className={`flex items-center gap-3 rounded-xl p-3 bg-gradient-to-r ${currentReel.thumbnail_gradient}`} style={{ background: undefined }}>
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${currentReel.thumbnail_gradient} flex items-center justify-center text-2xl shrink-0`}>
                    {currentReel.thumbnail_emoji}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{currentReel.title}</p>
                    <p className="text-xs text-white/60 mt-0.5">{currentReel.category}</p>
                  </div>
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
