// ============================================================
// AinReply — Loading Skeleton Component
// Animated skeleton placeholders while AI generates replies
// ============================================================
import React from 'react';

export const LoadingSkeleton: React.FC = () => {
  return (
    <div className="loading-skeleton">
      <div className="loading-header">
        <div className="loading-spinner" />
        <span className="loading-text">Generating replies with AI...</span>
      </div>
      {[1, 2, 3].map((i) => (
        <div key={i} className="skeleton-card" style={{ animationDelay: `${i * 0.15}s` }}>
          <div className="skeleton-badge" />
          <div className="skeleton-line skeleton-line--long" />
          <div className="skeleton-line skeleton-line--medium" />
          <div className="skeleton-actions">
            <div className="skeleton-btn" />
            <div className="skeleton-btn" />
            <div className="skeleton-btn" />
          </div>
        </div>
      ))}
    </div>
  );
};
