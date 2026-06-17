// ============================================================
// AinReply — ReplyCard Component
// Displays a single AI-generated reply with actions
// ============================================================
import React, { useState, useCallback } from 'react';
import { Reply, ToneType } from '../types';
import { CharCounter } from './CharCounter';
import { copyToClipboard } from '../utils/replyInserter';

const TONE_COLORS: Record<ToneType, string> = {
  Professional: '#3b82f6',
  Funny: '#f59e0b',
  Witty: '#8b5cf6',
  Thoughtful: '#10b981',
  Founder: '#12b2e5',
  Marketing: '#ec4899',
  Technical: '#6366f1',
  Viral: '#ef4444',
  Contrarian: '#f97316',
};

interface ReplyCardProps {
  reply: Reply;
  onInsert: (text: string) => void;
  onEnhanceEmoji: (reply: Reply) => Promise<string>;
  onFavorite: () => void;
  isFavorited?: boolean;
  isEnhancing?: boolean;
}

export const ReplyCard: React.FC<ReplyCardProps> = ({
  reply,
  onInsert,
  onEnhanceEmoji,
  onFavorite,
  isFavorited = false,
  isEnhancing = false,
}) => {
  const [copied, setCopied] = useState(false);
  const [inserted, setInserted] = useState(false);
  const [showEnhanced, setShowEnhanced] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState('');

  const displayText = isEditing
    ? editedText
    : showEnhanced && reply.enhancedReply
    ? reply.enhancedReply
    : reply.reply;

  const toneColor = TONE_COLORS[reply.tone] || '#12b2e5';

  const handleCopy = useCallback(async () => {
    const success = await copyToClipboard(displayText);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [displayText]);

  const handleInsert = useCallback(() => {
    onInsert(displayText);
    setInserted(true);
    setTimeout(() => setInserted(false), 2000);
  }, [displayText, onInsert]);

  const handleEnhance = useCallback(async () => {
    if (reply.enhancedReply) {
      setShowEnhanced(!showEnhanced);
      return;
    }
    await onEnhanceEmoji(reply);
    setShowEnhanced(true);
  }, [reply, onEnhanceEmoji, showEnhanced]);

  const handleEdit = () => {
    setEditedText(displayText);
    setIsEditing(true);
  };

  return (
    <div className="reply-card" style={{ '--tone-color': toneColor } as React.CSSProperties}>
      {/* Tone Badge */}
      <div className="reply-card__header">
        <span className="reply-card__tone-badge" style={{ backgroundColor: toneColor + '22', color: toneColor, borderColor: toneColor + '44' }}>
          {reply.tone}
        </span>
        <div className="reply-card__header-actions">
          <CharCounter text={displayText} />
          <button
            className={`icon-btn ${isFavorited ? 'icon-btn--active' : ''}`}
            onClick={onFavorite}
            title={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
          >
            {isFavorited ? '❤️' : '🤍'}
          </button>
        </div>
      </div>

      {/* Reply Text */}
      {isEditing ? (
        <div className="reply-card__edit">
          <textarea
            className="reply-card__textarea"
            value={editedText}
            onChange={(e) => setEditedText(e.target.value)}
            rows={3}
            autoFocus
          />
          <div className="reply-card__edit-actions">
            <button className="btn btn--ghost btn--sm" onClick={() => setIsEditing(false)}>
              Cancel
            </button>
            <button
              className="btn btn--primary btn--sm"
              onClick={() => setIsEditing(false)}
            >
              Done
            </button>
          </div>
        </div>
      ) : (
        <p className="reply-card__text" onDoubleClick={handleEdit}>
          {displayText}
          {showEnhanced && reply.enhancedReply && (
            <span className="reply-card__enhanced-badge">✨ Enhanced</span>
          )}
        </p>
      )}

      {/* Action Buttons */}
      <div className="reply-card__actions">
        <button
          className={`btn btn--ghost btn--sm ${copied ? 'btn--success' : ''}`}
          onClick={handleCopy}
          disabled={isEditing}
        >
          {copied ? '✅ Copied!' : '📋 Copy'}
        </button>

        <button
          className={`btn btn--ghost btn--sm ${inserted ? 'btn--success' : ''}`}
          onClick={handleInsert}
          disabled={isEditing}
        >
          {inserted ? '✅ Inserted!' : '↗ Insert'}
        </button>

        <button
          className={`btn btn--ghost btn--sm ${isEnhancing ? 'btn--loading' : ''} ${showEnhanced && reply.enhancedReply ? 'btn--active' : ''}`}
          onClick={handleEnhance}
          disabled={isEnhancing || isEditing}
          title="Enhance with emojis"
        >
          {isEnhancing ? '⏳' : showEnhanced && reply.enhancedReply ? '✨ Enhanced' : '✨ Emoji'}
        </button>

        <button
          className="btn btn--ghost btn--sm"
          onClick={handleEdit}
          title="Edit reply"
          disabled={isEditing}
        >
          ✏️ Edit
        </button>
      </div>
    </div>
  );
};
