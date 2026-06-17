// ============================================================
// AinReply — FavoritesPanel Component
// Shows favorited reply history items
// ============================================================
import React, { useState } from 'react';
import { ReplyHistoryItem } from '../types';
import { copyToClipboard } from '../utils/replyInserter';

interface FavoritesPanelProps {
  favorites: ReplyHistoryItem[];
  onToggleFavorite: (id: string) => void;
  onInsert: (text: string) => void;
}

export const FavoritesPanel: React.FC<FavoritesPanelProps> = ({
  favorites,
  onToggleFavorite,
  onInsert,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleCopy = async (text: string, key: string) => {
    await copyToClipboard(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  if (favorites.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state__icon">❤️</div>
        <p className="empty-state__title">No favorites yet</p>
        <p className="empty-state__desc">
          Tap the heart icon on any reply or history item to save it here.
        </p>
      </div>
    );
  }

  return (
    <div className="favorites-panel">
      <div className="panel-header">
        <span className="panel-header__count">{favorites.length} favorites</span>
      </div>

      <div className="history-list">
        {favorites.map((item) => {
          const isExpanded = expandedId === item.id;
          return (
            <div key={item.id} className="history-item history-item--favorite">
              <div
                className="history-item__header"
                onClick={() => setExpandedId(isExpanded ? null : item.id)}
              >
                <div className="history-item__meta">
                  <span className="history-item__date">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                  <span className="history-item__count">{item.replies.length} replies</span>
                </div>
                <p className="history-item__tweet">
                  "{item.tweetText.slice(0, 80)}{item.tweetText.length > 80 ? '...' : ''}"
                </p>
                <div className="history-item__actions">
                  <button
                    className="icon-btn"
                    onClick={(e) => { e.stopPropagation(); onToggleFavorite(item.id); }}
                    title="Remove from favorites"
                  >
                    ❤️
                  </button>
                  <span className="history-item__chevron">{isExpanded ? '▲' : '▼'}</span>
                </div>
              </div>

              {isExpanded && (
                <div className="history-item__replies">
                  {item.replies.map((reply) => (
                    <div key={reply.tone} className="history-reply">
                      <span className="history-reply__tone">{reply.tone}</span>
                      <p className="history-reply__text">{reply.reply}</p>
                      <div className="history-reply__actions">
                        <button
                          className="btn btn--ghost btn--xs"
                          onClick={() => handleCopy(reply.reply, `${item.id}-${reply.tone}`)}
                        >
                          {copiedKey === `${item.id}-${reply.tone}` ? '✅' : '📋'} Copy
                        </button>
                        <button
                          className="btn btn--ghost btn--xs"
                          onClick={() => onInsert(reply.reply)}
                        >
                          ↗ Insert
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
