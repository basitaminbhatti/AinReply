// ============================================================
// AinReply — Content Script Entry Point
// Bootstraps the TweetObserver and mounts the React modal
// into a Shadow DOM host for full CSS isolation.
// ============================================================
import React from 'react';
import { createRoot, Root } from 'react-dom/client';
import { TweetObserver } from './TweetObserver';
import { ReplyModal } from './ReplyModal';
import { loadSettings } from '../utils/storage';
import { Settings } from '../types';

// Global state
let modalRoot: Root | null = null;
let shadowHost: HTMLElement | null = null;
let shadowRoot: ShadowRoot | null = null;
let currentSettings: Settings | null = null;

// ============================================================
// Initialize Shadow DOM host for style isolation
// ============================================================
function initShadowHost() {
  if (shadowHost) return;

  shadowHost = document.createElement('div');
  shadowHost.id = 'ainreply-shadow-host';
  shadowHost.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 0;
    height: 0;
    z-index: 2147483647;
    pointer-events: none;
  `;
  document.body.appendChild(shadowHost);

  shadowRoot = shadowHost.attachShadow({ mode: 'open' });

  // Mount styles inside shadow DOM
  const styleEl = document.createElement('style');
  styleEl.textContent = getModalStyles();
  shadowRoot.appendChild(styleEl);

  // Create React root container inside shadow DOM
  const reactContainer = document.createElement('div');
  reactContainer.id = 'ainreply-react-root';
  shadowRoot.appendChild(reactContainer);

  modalRoot = createRoot(reactContainer);
}

// ============================================================
// Show Modal
// ============================================================
function showModal(tweetText: string, tweetAuthor: string, articleEl: Element) {
  if (!shadowHost || !modalRoot || !currentSettings) return;

  // Enable pointer events on host when modal is open
  shadowHost.style.width = '100vw';
  shadowHost.style.height = '100vh';
  shadowHost.style.pointerEvents = 'auto';

  modalRoot.render(
    <React.StrictMode>
      <ReplyModal
        tweetText={tweetText}
        tweetAuthor={tweetAuthor}
        tweetArticleEl={articleEl}
        settings={currentSettings}
        onClose={hideModal}
      />
    </React.StrictMode>
  );
}

// ============================================================
// Hide Modal
// ============================================================
function hideModal() {
  if (!shadowHost || !modalRoot) return;

  modalRoot.render(null);
  shadowHost.style.width = '0';
  shadowHost.style.height = '0';
  shadowHost.style.pointerEvents = 'none';
}

// ============================================================
// Bootstrap
// ============================================================
async function bootstrap() {
  // Only run on x.com / twitter.com
  if (!window.location.hostname.includes('x.com') &&
      !window.location.hostname.includes('twitter.com')) {
    return;
  }

  // Load settings
  currentSettings = await loadSettings();

  // Listen for settings changes
  chrome.storage.sync.onChanged.addListener(async () => {
    currentSettings = await loadSettings();
  });

  // Listen for background messages
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === 'SETTINGS_UPDATED') {
      loadSettings().then((s) => { currentSettings = s; });
    }
  });

  // Init shadow DOM
  initShadowHost();

  // Start tweet observer
  const observer = new TweetObserver(showModal);
  observer.start();

  console.log('[AinReply] Content script initialized on', window.location.hostname);
}

// Wait for DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}

// ============================================================
// Modal CSS (injected into Shadow DOM for isolation)
// ============================================================
function getModalStyles(): string {
  return `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    :host {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    }

    /* ---- AinReply Button (injected into tweet actions) ---- */
    /* NOTE: Button styles are global (not in shadow DOM) — see injected <style> tag */

    /* ---- Backdrop ---- */
    .ainreply-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.7);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      display: flex;
      align-items: flex-end;
      justify-content: center;
      z-index: 2147483647;
      animation: backdropIn 0.2s ease;
      padding-bottom: 0;
    }

    @keyframes backdropIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    /* ---- Modal ---- */
    .ainreply-modal {
      width: 100%;
      max-width: 600px;
      max-height: 85vh;
      background: #0f1117;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-bottom: none;
      border-radius: 20px 20px 0 0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      animation: modalSlideUp 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
      box-shadow: 0 -20px 60px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(18, 178, 229, 0.1);
    }

    @keyframes modalSlideUp {
      from { transform: translateY(100%); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }

    /* ---- Modal Header ---- */
    .modal-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 20px 12px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      flex-shrink: 0;
    }

    .modal-header__left {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .modal-header__right {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .modal-logo {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .modal-logo__text {
      font-size: 16px;
      font-weight: 700;
      background: linear-gradient(135deg, #12b2e5, #7c3aed);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      letter-spacing: -0.3px;
    }

    .modal-tweet-author {
      font-size: 12px;
      color: rgba(255, 255, 255, 0.4);
      background: rgba(255, 255, 255, 0.06);
      padding: 2px 8px;
      border-radius: 20px;
    }

    .modal-settings-btn,
    .modal-close-btn {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.08);
      color: rgba(255, 255, 255, 0.6);
      width: 32px;
      height: 32px;
      border-radius: 8px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      transition: all 0.15s;
    }

    .modal-settings-btn:hover,
    .modal-close-btn:hover {
      background: rgba(255, 255, 255, 0.12);
      color: #fff;
    }

    /* ---- Tweet Preview ---- */
    .modal-tweet-preview {
      padding: 10px 20px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      flex-shrink: 0;
    }

    .modal-tweet-preview__text {
      font-size: 13px;
      color: rgba(255, 255, 255, 0.5);
      line-height: 1.5;
      font-style: italic;
    }

    /* ---- View Tabs ---- */
    .modal-view-tabs {
      display: flex;
      gap: 4px;
      padding: 10px 16px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      flex-shrink: 0;
    }

    .view-tab {
      flex: 1;
      background: transparent;
      border: 1px solid rgba(255, 255, 255, 0.08);
      color: rgba(255, 255, 255, 0.5);
      padding: 7px 12px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 12px;
      font-weight: 500;
      font-family: inherit;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      transition: all 0.15s;
    }

    .view-tab:hover {
      background: rgba(255, 255, 255, 0.06);
      color: rgba(255, 255, 255, 0.8);
    }

    .view-tab--active {
      background: rgba(18, 178, 229, 0.1);
      border-color: rgba(18, 178, 229, 0.3);
      color: #12b2e5;
    }

    .badge {
      background: #12b2e5;
      color: #fff;
      font-size: 10px;
      font-weight: 700;
      padding: 1px 5px;
      border-radius: 10px;
      min-width: 18px;
      text-align: center;
    }

    /* ---- Content Area ---- */
    .modal-content {
      flex: 1;
      overflow-y: auto;
      overflow-x: hidden;
      scrollbar-width: thin;
      scrollbar-color: rgba(255, 255, 255, 0.1) transparent;
    }

    .modal-content::-webkit-scrollbar {
      width: 4px;
    }

    .modal-content::-webkit-scrollbar-track {
      background: transparent;
    }

    .modal-content::-webkit-scrollbar-thumb {
      background: rgba(255, 255, 255, 0.1);
      border-radius: 4px;
    }

    /* ---- Tone Selector ---- */
    .tone-selector {
      padding: 12px 16px 0;
      flex-shrink: 0;
    }

    .tone-tabs {
      display: flex;
      gap: 6px;
      overflow-x: auto;
      scrollbar-width: none;
      padding-bottom: 2px;
    }

    .tone-tabs::-webkit-scrollbar { display: none; }

    .tone-tab {
      display: flex;
      align-items: center;
      gap: 5px;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.08);
      color: rgba(255, 255, 255, 0.55);
      padding: 6px 12px;
      border-radius: 20px;
      cursor: pointer;
      white-space: nowrap;
      font-size: 12px;
      font-weight: 500;
      font-family: inherit;
      transition: all 0.15s;
      flex-shrink: 0;
    }

    .tone-tab:hover {
      background: rgba(255, 255, 255, 0.08);
      color: rgba(255, 255, 255, 0.85);
    }

    .tone-tab--active {
      background: rgba(18, 178, 229, 0.15);
      border-color: rgba(18, 178, 229, 0.4);
      color: #12b2e5;
    }

    .tone-tab__icon { font-size: 13px; }
    .tone-tab__label { font-size: 12px; }

    /* ---- Replies Container ---- */
    .replies-container {
      padding: 12px 16px;
    }

    /* ---- Reply Card ---- */
    .reply-card {
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 14px;
      padding: 14px;
      transition: border-color 0.2s;
      margin-bottom: 0;
    }

    .reply-card:hover {
      border-color: rgba(var(--tone-color, 18, 178, 229), 0.3);
    }

    .reply-card__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 10px;
    }

    .reply-card__tone-badge {
      font-size: 11px;
      font-weight: 600;
      padding: 3px 10px;
      border-radius: 20px;
      border: 1px solid;
      letter-spacing: 0.3px;
    }

    .reply-card__header-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .reply-card__text {
      font-size: 14px;
      line-height: 1.6;
      color: rgba(255, 255, 255, 0.9);
      margin-bottom: 12px;
      position: relative;
    }

    .reply-card__enhanced-badge {
      display: inline-block;
      margin-left: 6px;
      font-size: 10px;
      color: #f59e0b;
      background: rgba(245, 158, 11, 0.1);
      padding: 1px 6px;
      border-radius: 10px;
      vertical-align: middle;
    }

    .reply-card__actions {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .reply-card__edit {
      margin-bottom: 10px;
    }

    .reply-card__textarea {
      width: 100%;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 8px;
      color: #fff;
      font-size: 14px;
      font-family: inherit;
      padding: 10px;
      resize: vertical;
      line-height: 1.5;
      outline: none;
      transition: border-color 0.15s;
    }

    .reply-card__textarea:focus {
      border-color: rgba(18, 178, 229, 0.4);
    }

    .reply-card__edit-actions {
      display: flex;
      gap: 6px;
      margin-top: 6px;
      justify-content: flex-end;
    }

    /* ---- Buttons ---- */
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      border: 1px solid;
      border-radius: 8px;
      cursor: pointer;
      font-family: inherit;
      font-weight: 500;
      transition: all 0.15s;
      white-space: nowrap;
    }

    .btn--primary {
      background: #12b2e5;
      border-color: #12b2e5;
      color: #fff;
      padding: 9px 18px;
      font-size: 13px;
    }

    .btn--primary:hover {
      background: #0d9ac7;
      border-color: #0d9ac7;
    }

    .btn--ghost {
      background: rgba(255, 255, 255, 0.05);
      border-color: rgba(255, 255, 255, 0.1);
      color: rgba(255, 255, 255, 0.7);
    }

    .btn--ghost:hover {
      background: rgba(255, 255, 255, 0.1);
      color: #fff;
    }

    .btn--success {
      background: rgba(16, 185, 129, 0.15) !important;
      border-color: rgba(16, 185, 129, 0.3) !important;
      color: #10b981 !important;
    }

    .btn--active {
      background: rgba(245, 158, 11, 0.1) !important;
      border-color: rgba(245, 158, 11, 0.3) !important;
      color: #f59e0b !important;
    }

    .btn--danger {
      background: rgba(239, 68, 68, 0.1);
      border-color: rgba(239, 68, 68, 0.2);
      color: #ef4444;
    }

    .btn--danger:hover {
      background: rgba(239, 68, 68, 0.2);
    }

    .btn--sm {
      padding: 5px 12px;
      font-size: 12px;
    }

    .btn--xs {
      padding: 3px 8px;
      font-size: 11px;
    }

    .btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    /* ---- Icon Buttons ---- */
    .icon-btn {
      background: transparent;
      border: none;
      cursor: pointer;
      font-size: 14px;
      padding: 4px;
      border-radius: 6px;
      transition: transform 0.15s;
      line-height: 1;
    }

    .icon-btn:hover {
      transform: scale(1.2);
    }

    .icon-btn--active {
      filter: drop-shadow(0 0 4px rgba(239, 68, 68, 0.5));
    }

    .icon-btn--danger:hover {
      filter: drop-shadow(0 0 4px rgba(239, 68, 68, 0.4));
    }

    /* ---- Character Counter ---- */
    .char-counter {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .char-counter__label {
      font-size: 11px;
      font-weight: 600;
      min-width: 20px;
      text-align: center;
    }

    /* ---- Loading Skeleton ---- */
    .loading-skeleton {
      padding: 16px;
    }

    .loading-header {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 16px;
      padding: 12px 16px;
      background: rgba(18, 178, 229, 0.06);
      border: 1px solid rgba(18, 178, 229, 0.15);
      border-radius: 10px;
    }

    .loading-spinner {
      width: 18px;
      height: 18px;
      border: 2px solid rgba(18, 178, 229, 0.2);
      border-top-color: #12b2e5;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
      flex-shrink: 0;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .loading-text {
      font-size: 13px;
      color: rgba(255, 255, 255, 0.6);
    }

    @keyframes shimmer {
      0% { background-position: -200% 0; }
      100% { background-position: 200% 0; }
    }

    .skeleton-card {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.06);
      border-radius: 14px;
      padding: 14px;
      margin-bottom: 12px;
      animation: fadeIn 0.3s ease both;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .skeleton-badge,
    .skeleton-line,
    .skeleton-btn {
      background: linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 75%);
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;
      border-radius: 6px;
    }

    .skeleton-badge {
      width: 70px;
      height: 22px;
      border-radius: 20px;
      margin-bottom: 10px;
    }

    .skeleton-line {
      height: 14px;
      margin-bottom: 8px;
    }

    .skeleton-line--long { width: 100%; }
    .skeleton-line--medium { width: 75%; }

    .skeleton-actions {
      display: flex;
      gap: 6px;
      margin-top: 12px;
    }

    .skeleton-btn {
      width: 70px;
      height: 28px;
      border-radius: 8px;
    }

    /* ---- Modal Footer ---- */
    .modal-footer {
      padding: 10px 16px 14px;
      display: flex;
      gap: 8px;
      border-top: 1px solid rgba(255, 255, 255, 0.06);
    }

    /* ---- Empty States ---- */
    .empty-state,
    .no-api-key,
    .error-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 40px 20px;
      text-align: center;
      gap: 8px;
    }

    .empty-state__icon,
    .no-api-key__icon,
    .error-state__icon {
      font-size: 36px;
      margin-bottom: 8px;
    }

    .empty-state__title,
    .no-api-key__title,
    .error-state__title {
      font-size: 15px;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.85);
    }

    .empty-state__desc,
    .no-api-key__desc,
    .error-state__desc {
      font-size: 13px;
      color: rgba(255, 255, 255, 0.4);
      max-width: 300px;
      line-height: 1.5;
    }

    /* ---- History & Favorites Panels ---- */
    .history-panel,
    .favorites-panel {
      padding: 12px 16px;
    }

    .panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
    }

    .panel-header__count {
      font-size: 12px;
      color: rgba(255, 255, 255, 0.4);
    }

    .history-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .history-item {
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.07);
      border-radius: 12px;
      overflow: hidden;
    }

    .history-item--favorite {
      border-color: rgba(239, 68, 68, 0.2);
    }

    .history-item__header {
      padding: 12px;
      cursor: pointer;
      transition: background 0.15s;
    }

    .history-item__header:hover {
      background: rgba(255, 255, 255, 0.03);
    }

    .history-item__meta {
      display: flex;
      gap: 8px;
      margin-bottom: 4px;
    }

    .history-item__date,
    .history-item__count {
      font-size: 11px;
      color: rgba(255, 255, 255, 0.35);
    }

    .history-item__tweet {
      font-size: 12px;
      color: rgba(255, 255, 255, 0.55);
      line-height: 1.4;
      margin-bottom: 6px;
      font-style: italic;
    }

    .history-item__actions {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .history-item__chevron {
      margin-left: auto;
      font-size: 10px;
      color: rgba(255, 255, 255, 0.3);
    }

    .history-item__replies {
      border-top: 1px solid rgba(255, 255, 255, 0.06);
      padding: 8px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .history-reply {
      background: rgba(255, 255, 255, 0.03);
      border-radius: 8px;
      padding: 8px 10px;
    }

    .history-reply__tone {
      font-size: 10px;
      font-weight: 600;
      color: #12b2e5;
      display: block;
      margin-bottom: 4px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .history-reply__text {
      font-size: 12px;
      color: rgba(255, 255, 255, 0.75);
      line-height: 1.5;
      margin-bottom: 6px;
    }

    .history-reply__actions {
      display: flex;
      gap: 5px;
    }
  `;
}
