import React from 'react';
import { Heart, Bookmark, Play, Share2, Eye } from 'lucide-react';
import { Reel } from '../types';

interface ReelCardProps {
  reel: Reel;
  isSelected: boolean;
  isCurrent: boolean;
  onClick: () => void;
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

export const ReelCard: React.FC<ReelCardProps> = ({ reel, isSelected, isCurrent, onClick }) => {
  const InteractionIcon = interactionIcons[reel.interaction_type];
  const iconColor = interactionColors[reel.interaction_type];

  return (
    <button
      onClick={onClick}
      className={`group relative w-full text-left rounded-2xl overflow-hidden transition-all duration-300 cursor-pointer ${
        isCurrent
          ? 'ring-2 ring-indigo-500 ring-offset-2 ring-offset-surface-900 scale-[1.02]'
          : 'hover:scale-[1.01]'
      }`}
      style={{
        background: isSelected || isCurrent
          ? 'rgba(99,102,241,0.08)'
          : 'rgba(255,255,255,0.03)',
        border: isSelected || isCurrent
          ? '1px solid rgba(99,102,241,0.3)'
          : '1px solid rgba(255,255,255,0.06)',
      }}
    >
      {/* Thumbnail */}
      <div className={`relative h-28 bg-gradient-to-br ${reel.thumbnail_gradient} flex items-center justify-center overflow-hidden`}>
        <div className="absolute inset-0 bg-black/20" />
        <span className="text-5xl relative z-10 drop-shadow-lg group-hover:scale-110 transition-transform duration-300">
          {reel.thumbnail_emoji}
        </span>
        {isCurrent && (
          <div className="absolute top-2 left-2 bg-indigo-500 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
            CURRENT
          </div>
        )}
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
            className={`shrink-0 mt-0.5 ${iconColor} ${
              reel.interaction_type === 'liked' ? 'fill-current' : ''
            }`}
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
      <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.05), transparent)' }} />
    </button>
  );
};
