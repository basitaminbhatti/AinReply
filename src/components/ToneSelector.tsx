// ============================================================
// AinReply — ToneSelector Component
// Tab-based tone selection with horizontal scrolling
// ============================================================
import React from 'react';
import { ToneType, ALL_TONES } from '../types';

const TONE_ICONS: Record<ToneType, string> = {
  Professional: '💼',
  Funny: '😂',
  Witty: '⚡',
  Thoughtful: '🧠',
  Founder: '🚀',
  Marketing: '📣',
  Technical: '⚙️',
  Viral: '🔥',
  Contrarian: '🎯',
};

interface ToneSelectorProps {
  selected: ToneType;
  onChange: (tone: ToneType) => void;
}

export const ToneSelector: React.FC<ToneSelectorProps> = ({ selected, onChange }) => {
  return (
    <div className="tone-selector">
      <div className="tone-tabs">
        {ALL_TONES.map((tone) => (
          <button
            key={tone}
            className={`tone-tab ${selected === tone ? 'tone-tab--active' : ''}`}
            onClick={() => onChange(tone)}
            title={tone}
          >
            <span className="tone-tab__icon">{TONE_ICONS[tone]}</span>
            <span className="tone-tab__label">{tone}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
