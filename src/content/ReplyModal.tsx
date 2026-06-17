// ============================================================
// AinReply — Reply Modal (Content Script UI)
// The main modal injected into X.com when AinReply button clicked
// ============================================================
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ToneType, ALL_TONES, Reply, Settings } from '../types';
import { ToneSelector } from '../components/ToneSelector';
import { ReplyCard } from '../components/ReplyCard';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { HistoryPanel } from '../components/HistoryPanel';
import { FavoritesPanel } from '../components/FavoritesPanel';
import { useAI } from '../hooks/useAI';
import { useHistory } from '../hooks/useHistory';
import { insertReplyIntoBox } from '../utils/replyInserter';
import { addToHistory } from '../utils/storage';

type ModalView = 'replies' | 'history' | 'favorites';

interface ReplyModalProps {
  tweetText: string;
  tweetAuthor: string;
  tweetArticleEl: Element;
  settings: Settings;
  onClose: () => void;
}

export const ReplyModal: React.FC<ReplyModalProps> = ({
  tweetText,
  tweetAuthor,
  tweetArticleEl,
  settings,
  onClose,
}) => {
  const [selectedTone, setSelectedTone] = useState<ToneType>(settings.defaultTone);
  const [view, setView] = useState<ModalView>('replies');
  const [favoritedTones, setFavoritedTones] = useState<Set<string>>(new Set());
  const modalRef = useRef<HTMLDivElement>(null);

  const { history, favorites, add: addHistory, toggleFav, remove: removeHistory, clear: clearHistory, refresh } = useHistory();

  const { replies, isLoading, error, enhancingId, generate, enhanceEmoji } = useAI({
    settings,
    tweetText,
    tweetAuthor,
    onHistoryUpdated: refresh,
  });

  // Auto-generate on open
  useEffect(() => {
    generate(ALL_TONES);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Close on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  // Click outside to close
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  const filteredReplies = replies.filter((r) =>
    selectedTone === r.tone || view === 'replies'
  );

  const currentReply = replies.find((r) => r.tone === selectedTone);

  const handleInsert = useCallback(
    async (text: string) => {
      const success = await insertReplyIntoBox(tweetArticleEl, text);
      if (!success) {
        // Fallback: try global selector
        const globalBox = document.querySelector('[data-testid="tweetTextarea_0"]');
        if (globalBox) {
          (globalBox as HTMLElement).focus();
        }
      }
      onClose();
    },
    [tweetArticleEl, onClose]
  );

  const handleEnhanceEmoji = useCallback(
    async (reply: Reply) => {
      return enhanceEmoji(reply);
    },
    [enhanceEmoji]
  );

  const handleFavoriteReply = useCallback(
    (tone: ToneType) => {
      setFavoritedTones((prev) => {
        const next = new Set(prev);
        if (next.has(tone)) next.delete(tone);
        else next.add(tone);
        return next;
      });
    },
    []
  );

  const hasApiKey = settings.openaiKey || settings.geminiKey;

  return (
    <div className="ainreply-backdrop" onClick={handleBackdropClick}>
      <div className="ainreply-modal" ref={modalRef} role="dialog" aria-label="AinReply Modal">
        {/* ---- Header ---- */}
        <div className="modal-header">
          <div className="modal-header__left">
            <div className="modal-logo">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L13.09 8.26L19 7L15.45 12L19 17L13.09 15.74L12 22L10.91 15.74L5 17L8.55 12L5 7L10.91 8.26L12 2Z" fill="#12b2e5"/>
              </svg>
              <span className="modal-logo__text">AinReply</span>
            </div>
            {tweetAuthor && (
              <span className="modal-tweet-author">@{tweetAuthor}</span>
            )}
          </div>
          <div className="modal-header__right">
            <button
              className="modal-settings-btn"
              onClick={() => chrome.runtime.sendMessage({ type: 'OPEN_OPTIONS' })}
              title="Open Settings"
            >
              ⚙️
            </button>
            <button className="modal-close-btn" onClick={onClose} aria-label="Close">
              ✕
            </button>
          </div>
        </div>

        {/* ---- Tweet Preview ---- */}
        <div className="modal-tweet-preview">
          <p className="modal-tweet-preview__text">
            {tweetText.slice(0, 200)}{tweetText.length > 200 ? '...' : ''}
          </p>
        </div>

        {/* ---- View Tabs ---- */}
        <div className="modal-view-tabs">
          <button
            className={`view-tab ${view === 'replies' ? 'view-tab--active' : ''}`}
            onClick={() => setView('replies')}
          >
            ✨ Replies
          </button>
          <button
            className={`view-tab ${view === 'history' ? 'view-tab--active' : ''}`}
            onClick={() => setView('history')}
          >
            🕐 History
            {history.length > 0 && <span className="badge">{history.length}</span>}
          </button>
          <button
            className={`view-tab ${view === 'favorites' ? 'view-tab--active' : ''}`}
            onClick={() => setView('favorites')}
          >
            ❤️ Favorites
            {favorites.length > 0 && <span className="badge">{favorites.length}</span>}
          </button>
        </div>

        {/* ---- Content Area ---- */}
        <div className="modal-content">
          {view === 'replies' && (
            <>
              {!hasApiKey ? (
                <div className="no-api-key">
                  <div className="no-api-key__icon">🔑</div>
                  <p className="no-api-key__title">API Key Required</p>
                  <p className="no-api-key__desc">
                    Add your OpenAI or Gemini API key in settings to start generating replies.
                  </p>
                  <button
                    className="btn btn--primary"
                    onClick={() => chrome.runtime.sendMessage({ type: 'OPEN_OPTIONS' })}
                  >
                    Open Settings
                  </button>
                </div>
              ) : isLoading ? (
                <LoadingSkeleton />
              ) : error ? (
                <div className="error-state">
                  <div className="error-state__icon">⚠️</div>
                  <p className="error-state__title">Generation Failed</p>
                  <p className="error-state__desc">{error}</p>
                  <button
                    className="btn btn--primary"
                    onClick={() => generate(ALL_TONES)}
                  >
                    Try Again
                  </button>
                </div>
              ) : replies.length > 0 ? (
                <>
                  <ToneSelector selected={selectedTone} onChange={setSelectedTone} />
                  <div className="replies-container">
                    {currentReply && (
                      <ReplyCard
                        key={currentReply.tone}
                        reply={currentReply}
                        onInsert={handleInsert}
                        onEnhanceEmoji={handleEnhanceEmoji}
                        onFavorite={() => handleFavoriteReply(currentReply.tone)}
                        isFavorited={favoritedTones.has(currentReply.tone)}
                        isEnhancing={enhancingId === currentReply.tone}
                      />
                    )}
                  </div>
                  <div className="modal-footer">
                    <button
                      className="btn btn--ghost btn--sm"
                      onClick={() => generate(ALL_TONES)}
                    >
                      🔄 Regenerate All
                    </button>
                    <button
                      className="btn btn--ghost btn--sm"
                      onClick={() => currentReply && generate([selectedTone])}
                    >
                      🔄 Regenerate {selectedTone}
                    </button>
                  </div>
                </>
              ) : null}
            </>
          )}

          {view === 'history' && (
            <HistoryPanel
              history={history}
              onToggleFavorite={toggleFav}
              onDelete={removeHistory}
              onClear={clearHistory}
              onInsert={handleInsert}
            />
          )}

          {view === 'favorites' && (
            <FavoritesPanel
              favorites={favorites}
              onToggleFavorite={toggleFav}
              onInsert={handleInsert}
            />
          )}
        </div>
      </div>
    </div>
  );
};
