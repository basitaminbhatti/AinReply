// ============================================================
// AinReply — HistoryPanel Component
// Shows past reply generations
// ============================================================
import React, { useState } from 'react';
import { ReplyHistoryItem } from '../types';
import { copyToClipboard } from '../utils/replyInserter';

interface HistoryPanelProps {
  history: ReplyHistoryItem[];
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
  onInsert: (text: string) => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  history,
  onToggleFavorite,
  onDelete,
  onClear,
  onInsert,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedReply, setCopiedReply] = useState<string | null>(null);

  const handleCopy = async (text: string, id: string) => {
    await copyToClipboard(text);
    setCopiedReply(id);
    setTimeout(() => setCopiedReply(null), 2000);
  };

  if (history.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state__icon">🕐</div>
        <p className="empty-state__title">No history yet</p>
        <p className="empty-state__desc">
          Generated replies will appear here for quick access.
        </p>
      </div>
    );
  }

  return (
    <div className="history-panel">
      <div className="panel-header">
        <span className="panel-header__count">{history.length} saved</span>
        <button className="btn btn--danger btn--sm" onClick={onClear}>
          Clear All
        </button>
      </div>

      <div className="history-list">
        {history.map((item) => {
          const isExpanded = expandedId === item.id;
          const date = new Date(item.createdAt);

          return (
            <div key={item.id} className="history-item">
              <div
                className="history-item__header"
                onClick={() => setExpandedId(isExpanded ? null : item.id)}
              >
                <div className="history-item__meta">
                  <span className="history-item__date">
                    {date.toLocaleDateString()} {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className="history-item__count">
                    {item.replies.length} replies
                  </span>
                </div>
                <p className="history-item__tweet">
                  "{item.tweetText.slice(0, 80)}{item.tweetText.length > 80 ? '...' : ''}"
                </p>
                <div className="history-item__actions">
                  <button
                    className="icon-btn"
                    onClick={(e) => { e.stopPropagation(); onToggleFavorite(item.id); }}
                    title="Toggle favorite"
                  >
                    {item.favorited ? '❤️' : '🤍'}
                  </button>
                  <button
                    className="icon-btn icon-btn--danger"
                    onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
                    title="Delete"
                  >
                    🗑️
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
                          {copiedReply === `${item.id}-${reply.tone}` ? '✅' : '📋'} Copy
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
