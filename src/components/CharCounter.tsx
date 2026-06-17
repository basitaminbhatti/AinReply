// ============================================================
// AinReply — CharCounter Component
// Displays Twitter character count with visual indicator
// ============================================================
import React from 'react';

interface CharCounterProps {
  text: string;
  limit?: number;
}

const TWITTER_LIMIT = 280;

export const CharCounter: React.FC<CharCounterProps> = ({ text, limit = TWITTER_LIMIT }) => {
  const count = text.length;
  const remaining = limit - count;
  const percentage = Math.min((count / limit) * 100, 100);

  const getColor = () => {
    if (remaining < 0) return '#ef4444';   // Red — over limit
    if (remaining <= 20) return '#f59e0b'; // Amber — close
    return '#12b2e5';                       // Primary blue — OK
  };

  const radius = 10;
  const circumference = 2 * Math.PI * radius;
  const strokeDash = circumference - (percentage / 100) * circumference;

  return (
    <div className="char-counter" title={`${count}/${limit} characters`}>
      <svg width="28" height="28" viewBox="0 0 28 28">
        {/* Background track */}
        <circle
          cx="14" cy="14" r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="2.5"
        />
        {/* Progress arc */}
        <circle
          cx="14" cy="14" r={radius}
          fill="none"
          stroke={getColor()}
          strokeWidth="2.5"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDash}
          strokeLinecap="round"
          transform="rotate(-90 14 14)"
          style={{ transition: 'stroke-dashoffset 0.2s, stroke 0.2s' }}
        />
      </svg>
      {remaining <= 40 && (
        <span
          className="char-counter__label"
          style={{ color: getColor() }}
        >
          {remaining < 0 ? remaining : remaining}
        </span>
      )}
    </div>
  );
};
