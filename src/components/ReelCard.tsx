import React from 'react';
import { Heart, Bookmark, Play, Share2, Eye, Check } from 'lucide-react';
import { Reel } from '../types';

interface ReelCardProps {
  reel: Reel;
  isInHistory: boolean;
  isCurrent: boolean;
  isDisabled: boolean;
  onSetCurrent: () => void;
  onToggleHistory: () => void;
}

const interactionIcons = {
  liked: Heart,
  saved: Bookmark,
  shared: Share2,
  watched: Eye,
};

const interactionColors = {
  liked: 'text-rose-400',
  saved: 'text-indigo-400',
  shared: 'text-cyan-400',
  watched: 'text-slate-400',
};

export const ReelCard: React.FC<ReelCardProps> = ({
  reel,
  isInHistory,
  isCurrent,
  isDisabled,
  onSetCurrent,
  onToggleHistory,
}) => {
  const InteractionIcon = interactionIcons[reel.interaction_type];
  const iconColor = interactionColors[reel.interaction_type];

  const handleCardClick = (e: React.MouseEvent) => {
    // Don't bubble card click when toggle badge was clicked
    if ((e.target as HTMLElement).closest('[data-history-toggle]')) return;
    if (!isDisabled) onSetCurrent();
  };

  const handleToggleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isDisabled) onToggleHistory();
  };

  return (
    <div
      role="button"
      tabIndex={isDisabled ? -1 : 0}
      onClick={handleCardClick}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleCardClick(e as unknown as React.MouseEvent); }}
      aria-pressed={isCurrent}
      className={`group relative w-full text-left rounded-2xl overflow-hidden transition-all duration-300 ${
        isDisabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
      } ${isCurrent ? 'ring-2 ring-indigo-500 ring-offset-2 ring-offset-[#0a0a0f] scale-[1.02]' : 'hover:scale-[1.01]'}`}
      style={{
        background: isCurrent
          ? 'rgba(99,102,241,0.12)'
          : isInHistory
          ? 'rgba(16,185,129,0.06)'
          : 'rgba(255,255,255,0.03)',
        border: isCurrent
          ? '1px solid rgba(99,102,241,0.4)'
          : isInHistory
          ? '1px solid rgba(16,185,129,0.2)'
          : '1px solid rgba(255,255,255,0.06)',
      }}
    >
      {/* Thumbnail */}
      <div className={`relative h-28 bg-gradient-to-br ${reel.thumbnail_gradient} flex items-center justify-center overflow-hidden`}>
        <div className="absolute inset-0 bg-black/20" />
        <span className="text-5xl relative z-10 drop-shadow-lg group-hover:scale-110 transition-transform duration-300">
          {reel.thumbnail_emoji}
        </span>

        {/* CURRENT badge */}
        {isCurrent && (
          <div className="absolute top-2 left-2 bg-indigo-500 text-white text-xs font-semibold px-2 py-0.5 rounded-full z-20">
            CURRENT
          </div>
        )}

        {/* History toggle badge — top right */}
        <button
          data-history-toggle="true"
          onClick={handleToggleClick}
          title={isInHistory ? 'Remove from interaction history' : 'Add to interaction history'}
          className={`absolute top-2 right-2 z-20 w-6 h-6 rounded-full flex items-center justify-center transition-all duration-200 ${
            isCurrent
              ? 'bg-indigo-500/80 border border-indigo-400/60 cursor-default'
              : isInHistory
              ? 'bg-emerald-500/80 border border-emerald-400/60 hover:bg-red-500/70 hover:border-red-400/60'
              : 'bg-black/40 border border-white/20 hover:bg-emerald-500/60 hover:border-emerald-400/50'
          }`}
          aria-label={isInHistory ? 'Remove from history' : 'Add to history'}
        >
          {isInHistory || isCurrent ? (
            <Check size={11} className="text-white" strokeWidth={2.5} />
          ) : (
            <span className="text-white/60 text-xs leading-none">+</span>
          )}
        </button>

        {/* Duration + views */}
        <div className="absolute bottom-2 right-2 flex items-center gap-1 text-white/80 text-xs bg-black/40 px-1.5 py-0.5 rounded">
          <Play size={9} fill="currentColor" />
          {reel.duration}
        </div>
        <div className="absolute bottom-2 left-2 text-white/60 text-xs bg-black/40 px-1.5 py-0.5 rounded">
          {reel.views}
        </div>
      </div>

      {/* Content */}
      <div className="p-3">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <h3 className="text-sm font-semibold text-white leading-tight line-clamp-2">{reel.title}</h3>
          <InteractionIcon
            size={14}
            className={`shrink-0 mt-0.5 ${iconColor} ${reel.interaction_type === 'liked' ? 'fill-current' : ''}`}
          />
        </div>
        <div className="flex flex-wrap gap-1 mt-2">
          {reel.tags.slice(0, 3).map(tag => (
            <span
              key={tag}
              className="text-xs px-1.5 py-0.5 rounded-md bg-white/5 text-slate-400 border border-white/5"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Hover overlay */}
      <div
        className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.04), transparent)' }}
      />
    </div>
  );
};
