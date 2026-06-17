// ============================================================
// AinReply — Popup App
// Quick stats overview + settings link
// ============================================================
import React, { useEffect, useState } from 'react';
import { useSettings } from '../hooks/useStorage';
import { loadHistory } from '../utils/storage';
import { ReplyHistoryItem } from '../types';

export const PopupApp: React.FC = () => {
  const { settings, isLoading } = useSettings();
  const [history, setHistory] = useState<ReplyHistoryItem[]>([]);
  const [historyLoaded, setHistoryLoaded] = useState(false);

  useEffect(() => {
    loadHistory().then((h) => {
      setHistory(h);
      setHistoryLoaded(true);
    });
  }, []);

  const openOptions = () => {
    chrome.runtime.openOptionsPage();
  };

  const openXTab = () => {
    chrome.tabs.create({ url: 'https://x.com' });
  };

  const hasApiKey = settings.openaiKey || settings.geminiKey;
  const totalReplies = history.reduce((sum, item) => sum + item.replies.length, 0);
  const favoriteCount = history.filter((h) => h.favorited).length;
  const todayCount = history.filter(
    (h) => new Date(h.createdAt).toDateString() === new Date().toDateString()
  ).length;

  if (isLoading) {
    return (
      <div className="popup" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>Loading...</div>
      </div>
    );
  }

  return (
    <div className="popup">
      {/* ---- Header ---- */}
      <div className="popup-header">
        <div className="popup-logo">
          <div className="popup-logo__icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L13.09 8.26L19 7L15.45 12L19 17L13.09 15.74L12 22L10.91 15.74L5 17L8.55 12L5 7L10.91 8.26L12 2Z" fill="white"/>
            </svg>
          </div>
          <span className="popup-logo__text">AinReply</span>
        </div>
        <p className="popup-tagline">AI-powered X reply assistant</p>
        <div className={`status-badge ${hasApiKey ? 'status-badge--active' : 'status-badge--inactive'}`}>
          <div className="status-dot" />
          {hasApiKey ? 'Active & Ready' : 'Setup Required'}
        </div>
      </div>

      {/* ---- API Warning ---- */}
      {!hasApiKey && (
        <div className="api-warning">
          <span>⚠️</span>
          <span>No API key configured. Add one in Settings to start generating replies.</span>
        </div>
      )}

      {/* ---- Stats ---- */}
      {historyLoaded && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-card__value">{history.length}</div>
            <div className="stat-card__label">Generations</div>
          </div>
          <div className="stat-card">
            <div className="stat-card__value">{totalReplies}</div>
            <div className="stat-card__label">Replies</div>
          </div>
          <div className="stat-card">
            <div className="stat-card__value">{favoriteCount}</div>
            <div className="stat-card__label">Favorites</div>
          </div>
        </div>
      )}

      {/* ---- Model Info ---- */}
      <div className="model-info">
        <span className="model-info__label">Current Model</span>
        <div className="model-chip">
          <span>{settings.preferredModel.includes('gpt') ? '🤖' : '✨'}</span>
          <span>{settings.preferredModel}</span>
        </div>
      </div>

      {/* ---- Actions ---- */}
      <div className="popup-actions">
        <button className="action-btn action-btn--primary" onClick={openXTab}>
          <span className="action-btn__icon">𝕏</span>
          <div className="action-btn__content">
            <div className="action-btn__title">Open X.com</div>
            <div className="action-btn__desc">Start generating AI replies</div>
          </div>
          <span className="action-btn__arrow">→</span>
        </button>

        <button className="action-btn" onClick={openOptions}>
          <span className="action-btn__icon">⚙️</span>
          <div className="action-btn__content">
            <div className="action-btn__title">Settings</div>
            <div className="action-btn__desc">API keys, model, tone preferences</div>
          </div>
          <span className="action-btn__arrow">→</span>
        </button>

        <button className="action-btn" onClick={openOptions}>
          <span className="action-btn__icon">🕐</span>
          <div className="action-btn__content">
            <div className="action-btn__title">Reply History</div>
            <div className="action-btn__desc">{history.length} saved · {todayCount} today</div>
          </div>
          <span className="action-btn__arrow">→</span>
        </button>
      </div>

      {/* ---- Footer ---- */}
      <div className="popup-footer">
        <p className="popup-footer__text">
          AinReply v1.0 · Made with ❤️ for Twitter power users
        </p>
      </div>
    </div>
  );
};
