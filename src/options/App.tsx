// ============================================================
// AinReply — Options Page (Full Settings UI)
// ============================================================
import React, { useState, useCallback } from 'react';
import { useSettings } from '../hooks/useStorage';
import { useHistory } from '../hooks/useHistory';
import {
  Settings,
  AIModel,
  ToneType,
  ALL_TONES,
  OPENAI_MODELS,
  GEMINI_MODELS,
} from '../types';
import { DEFAULT_SYSTEM_PROMPT } from '../utils/prompts';

type SettingsTab = 'api' | 'preferences' | 'prompts' | 'history';

const MODEL_LABELS: Record<AIModel, string> = {
  'gpt-4o': 'GPT-4o (Best Quality)',
  'gpt-4o-mini': 'GPT-4o Mini (Fast)',
  'gpt-3.5-turbo': 'GPT-3.5 Turbo (Cheapest)',
  'gemini-3.5-flash': '⭐ Gemini 3.5 Flash (Latest / High Quality)',
  'gemini-3.1-flash-lite': 'Gemini 3.1 Flash Lite (Fast & Efficient)',
  'gemini-2.5-pro': 'Gemini 2.5 Pro (Recommended / Paid API)',
  'gemini-2.5-flash': '⚡ Gemini 2.5 Flash (Fast / Paid API)',
  'gemini-2.5-flash-lite': 'Gemini 2.5 Flash Lite',
  'gemini-2.5-flash-lite-preview-06-17': 'Gemini 2.5 Flash Lite Preview',
  'gemini-2.0-flash': 'Gemini 2.0 Flash',
  'gemini-2.0-flash-lite': 'Gemini 2.0 Flash Lite (Free / Subject to limits)',
  'gemini-1.5-flash': 'Gemini 1.5 Flash',
  'gemini-1.5-pro': 'Gemini 1.5 Pro',
};

export const OptionsApp: React.FC = () => {
  const { settings, updateSettings, isLoading } = useSettings();
  const { history, favorites, clear: clearHistory, toggleFav, remove: removeHistory } = useHistory();
  const [activeTab, setActiveTab] = useState<SettingsTab>('api');
  const [saved, setSaved] = useState(false);
  const [showOpenAIKey, setShowOpenAIKey] = useState(false);
  const [showGeminiKey, setShowGeminiKey] = useState(false);

  const handleSave = useCallback(
    async (updates: Partial<Settings>) => {
      await updateSettings(updates);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    },
    [updateSettings]
  );

  const handleFieldChange = (field: keyof Settings, value: string | boolean) => {
    updateSettings({ [field]: value });
  };

  if (isLoading) {
    return (
      <div className="options-loading">
        <div className="spinner" />
        <span>Loading settings...</span>
      </div>
    );
  }

  return (
    <div className="options-page">
      {/* ---- Sidebar ---- */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo__icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L13.09 8.26L19 7L15.45 12L19 17L13.09 15.74L12 22L10.91 15.74L5 17L8.55 12L5 7L10.91 8.26L12 2Z" fill="white"/>
            </svg>
          </div>
          <div>
            <div className="sidebar-logo__name">AinReply</div>
            <div className="sidebar-logo__version">v1.0.0</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {([
            { id: 'api' as SettingsTab, icon: '🔑', label: 'API Keys' },
            { id: 'preferences' as SettingsTab, icon: '🎨', label: 'Preferences' },
            { id: 'prompts' as SettingsTab, icon: '📝', label: 'Custom Prompts' },
            { id: 'history' as SettingsTab, icon: '🕐', label: `History (${history.length})` },
          ] as const).map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activeTab === item.id ? 'nav-item--active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <span className="nav-item__icon">{item.icon}</span>
              <span className="nav-item__label">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-status">
            <div className={`status-dot ${settings.openaiKey || settings.geminiKey ? 'status-dot--active' : 'status-dot--inactive'}`} />
            <span>{settings.openaiKey || settings.geminiKey ? 'API Connected' : 'No API Key'}</span>
          </div>
        </div>
      </aside>

      {/* ---- Main Content ---- */}
      <main className="options-main">
        {/* Header */}
        <div className="options-header">
          <div>
            <h1 className="options-title">
              {activeTab === 'api' && '🔑 API Configuration'}
              {activeTab === 'preferences' && '🎨 Preferences'}
              {activeTab === 'prompts' && '📝 Custom Prompts'}
              {activeTab === 'history' && '🕐 Reply History'}
            </h1>
            <p className="options-subtitle">
              {activeTab === 'api' && 'Configure your OpenAI and Gemini API keys'}
              {activeTab === 'preferences' && 'Customize your reply experience'}
              {activeTab === 'prompts' && 'Override AI prompts with your own'}
              {activeTab === 'history' && 'Manage your generated replies'}
            </p>
          </div>
          {saved && (
            <div className="save-toast">✅ Saved!</div>
          )}
        </div>

        <div className="options-content">
          {/* ===== API KEYS TAB ===== */}
          {activeTab === 'api' && (
            <div className="tab-content">
              {/* OpenAI Section */}
              <div className="settings-card">
                <div className="settings-card__header">
                  <div className="settings-card__icon" style={{ background: 'rgba(16, 185, 129, 0.1)', borderColor: 'rgba(16, 185, 129, 0.2)' }}>
                    🤖
                  </div>
                  <div>
                    <h3 className="settings-card__title">OpenAI</h3>
                    <p className="settings-card__desc">GPT-4o, GPT-4o Mini, GPT-3.5 Turbo</p>
                  </div>
                  {settings.openaiKey && (
                    <div className="connected-badge">✅ Connected</div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">API Key</label>
                  <div className="input-with-toggle">
                    <input
                      type={showOpenAIKey ? 'text' : 'password'}
                      className="form-input"
                      value={settings.openaiKey}
                      onChange={(e) => handleFieldChange('openaiKey', e.target.value)}
                      placeholder="sk-proj-..."
                    />
                    <button
                      className="input-toggle-btn"
                      onClick={() => setShowOpenAIKey(!showOpenAIKey)}
                      type="button"
                    >
                      {showOpenAIKey ? '🙈' : '👁️'}
                    </button>
                  </div>
                  <p className="form-hint">
                    Get your key at{' '}
                    <a href="https://platform.openai.com/api-keys" target="_blank" rel="noreferrer" className="form-link">
                      platform.openai.com
                    </a>
                  </p>
                </div>

                {/* OpenAI Models */}
                {settings.openaiKey && (
                  <div className="form-group">
                    <label className="form-label">OpenAI Models</label>
                    <div className="model-grid">
                      {OPENAI_MODELS.map((model) => (
                        <button
                          key={model}
                          className={`model-card ${settings.preferredModel === model ? 'model-card--active' : ''}`}
                          onClick={() => handleFieldChange('preferredModel', model)}
                        >
                          <span className="model-card__icon">🤖</span>
                          <span className="model-card__name">{model}</span>
                          <span className="model-card__desc">{MODEL_LABELS[model]}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Gemini Section */}
              <div className="settings-card">
                <div className="settings-card__header">
                  <div className="settings-card__icon" style={{ background: 'rgba(18, 178, 229, 0.1)', borderColor: 'rgba(18, 178, 229, 0.2)' }}>
                    ✨
                  </div>
                  <div>
                    <h3 className="settings-card__title">Google Gemini</h3>
                    <p className="settings-card__desc">Gemini 3.5, 3.1, 2.5, 2.0, and 1.5 Series</p>
                  </div>
                  {settings.geminiKey && (
                    <div className="connected-badge">✅ Connected</div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">API Key</label>
                  <div className="input-with-toggle">
                    <input
                      type={showGeminiKey ? 'text' : 'password'}
                      className="form-input"
                      value={settings.geminiKey}
                      onChange={(e) => handleFieldChange('geminiKey', e.target.value)}
                      placeholder="AIza..."
                    />
                    <button
                      className="input-toggle-btn"
                      onClick={() => setShowGeminiKey(!showGeminiKey)}
                      type="button"
                    >
                      {showGeminiKey ? '🙈' : '👁️'}
                    </button>
                  </div>
                  <p className="form-hint">
                    Get your key at{' '}
                    <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="form-link">
                      aistudio.google.com
                    </a>
                    {' '}(Free tier available!)
                  </p>
                </div>

                {/* Gemini Models */}
                {settings.geminiKey && (
                  <div className="form-group">
                    <label className="form-label">Gemini Models</label>
                    <div className="model-grid">
                      {GEMINI_MODELS.map((model) => (
                        <button
                          key={model}
                          className={`model-card ${settings.preferredModel === model ? 'model-card--active' : ''}`}
                          onClick={() => handleFieldChange('preferredModel', model)}
                        >
                          <span className="model-card__icon">✨</span>
                          <span className="model-card__name">{model}</span>
                          <span className="model-card__desc">{MODEL_LABELS[model]}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quota / Billing Callout Alert */}
                <div style={{
                  padding: '12px 16px',
                  borderRadius: '10px',
                  background: 'rgba(239, 68, 68, 0.07)',
                  border: '1px solid rgba(239, 68, 68, 0.15)',
                  marginTop: '16px',
                  fontSize: '12px',
                  lineHeight: '1.5',
                  color: 'rgba(255, 255, 255, 0.75)'
                }}>
                  <strong style={{ color: '#ef4444', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px', fontSize: '13px' }}>
                    ⚠️ Quota Limit & Billing Notice
                  </strong>
                  If you run into <code>Quota Exceeded</code> errors (e.g. <code>limit: 0</code> or <code>free_tier_requests</code> limits) despite having a paid Gemini Pro account:
                  <ul style={{ paddingLeft: '18px', marginTop: '6px', listStyleType: 'disc', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <li>
                      Your Google AI Studio API key must belong to a Google Cloud project with an active billing account linked. Confirm billing status at the <a href="https://console.cloud.google.com/billing" target="_blank" rel="noreferrer" className="form-link" style={{ textDecoration: 'underline' }}>Google Cloud Billing Console</a>.
                    </li>
                    <li>
                      Try selecting <strong>gemini-2.5-flash</strong> or <strong>gemini-2.5-pro</strong>, which are optimized for billing-enabled API keys.
                    </li>
                    <li>
                      Some model versions (e.g. <code>gemini-2.0-flash-lite</code>) default to 0 quota on the free tier if the GCP project lacks linked billing.
                    </li>
                  </ul>
                </div>
              </div>

              <button
                className="save-btn"
                onClick={() => handleSave({ openaiKey: settings.openaiKey, geminiKey: settings.geminiKey, preferredModel: settings.preferredModel })}
              >
                {saved ? '✅ Saved!' : '💾 Save API Settings'}
              </button>
            </div>
          )}

          {/* ===== PREFERENCES TAB ===== */}
          {activeTab === 'preferences' && (
            <div className="tab-content">
              <div className="settings-card">
                <div className="form-group">
                  <label className="form-label">Default Reply Tone</label>
                  <p className="form-hint" style={{ marginBottom: '10px' }}>The tone that's pre-selected when opening the reply modal.</p>
                  <div className="tone-grid">
                    {ALL_TONES.map((tone) => (
                      <button
                        key={tone}
                        className={`tone-option ${settings.defaultTone === tone ? 'tone-option--active' : ''}`}
                        onClick={() => handleFieldChange('defaultTone', tone)}
                      >
                        {tone}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="settings-card">
                <div className="settings-card__header">
                  <div className="settings-card__icon">🎨</div>
                  <div>
                    <h3 className="settings-card__title">Appearance</h3>
                    <p className="settings-card__desc">Visual preferences for the options page</p>
                  </div>
                </div>

                <div className="form-group">
                  <div className="toggle-row">
                    <div>
                      <label className="form-label" style={{ marginBottom: 0 }}>Dark Mode</label>
                      <p className="form-hint">Use dark theme for options page (modal always dark)</p>
                    </div>
                    <div
                      className={`toggle ${settings.darkMode ? 'toggle--on' : ''}`}
                      onClick={() => handleFieldChange('darkMode', !settings.darkMode)}
                    >
                      <div className="toggle__thumb" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="settings-card">
                <div className="settings-card__header">
                  <div className="settings-card__icon">🤖</div>
                  <div>
                    <h3 className="settings-card__title">Current Model</h3>
                    <p className="settings-card__desc">Active model: <strong style={{ color: '#12b2e5' }}>{settings.preferredModel}</strong></p>
                  </div>
                </div>
                <p className="form-hint">Change model in the API Keys tab after entering your key.</p>
              </div>

              <button className="save-btn" onClick={() => handleSave(settings)}>
                {saved ? '✅ Saved!' : '💾 Save Preferences'}
              </button>
            </div>
          )}

          {/* ===== CUSTOM PROMPTS TAB ===== */}
          {activeTab === 'prompts' && (
            <div className="tab-content">
              <div className="settings-card">
                <div className="settings-card__header">
                  <div className="settings-card__icon">🤖</div>
                  <div>
                    <h3 className="settings-card__title">Custom System Prompt</h3>
                    <p className="settings-card__desc">Override the AI's persona and instructions</p>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">System Prompt</label>
                  <textarea
                    className="form-textarea"
                    value={settings.customSystemPrompt || ''}
                    onChange={(e) => handleFieldChange('customSystemPrompt', e.target.value)}
                    placeholder={DEFAULT_SYSTEM_PROMPT}
                    rows={5}
                  />
                  <p className="form-hint">Leave empty to use the default AinReply system prompt.</p>
                  <button
                    className="reset-btn"
                    onClick={() => handleFieldChange('customSystemPrompt', '')}
                    type="button"
                  >
                    ↩ Reset to Default
                  </button>
                </div>
              </div>

              <div className="settings-card">
                <div className="settings-card__header">
                  <div className="settings-card__icon">📝</div>
                  <div>
                    <h3 className="settings-card__title">Additional Instructions</h3>
                    <p className="settings-card__desc">Append custom instructions to every generation</p>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Custom Instructions</label>
                  <textarea
                    className="form-textarea"
                    value={settings.customPrompt || ''}
                    onChange={(e) => handleFieldChange('customPrompt', e.target.value)}
                    placeholder="e.g. Always reply in a friendly tone. Keep replies under 200 characters. Add hashtags where appropriate."
                    rows={4}
                  />
                  <p className="form-hint">These instructions are appended to every generation request.</p>
                </div>
              </div>

              <div className="settings-card">
                <h3 className="settings-card__title" style={{ marginBottom: '10px' }}>Default System Prompt Preview</h3>
                <div className="prompt-preview">
                  {DEFAULT_SYSTEM_PROMPT}
                </div>
              </div>

              <button className="save-btn" onClick={() => handleSave({ customSystemPrompt: settings.customSystemPrompt, customPrompt: settings.customPrompt })}>
                {saved ? '✅ Saved!' : '💾 Save Prompts'}
              </button>
            </div>
          )}

          {/* ===== HISTORY TAB ===== */}
          {activeTab === 'history' && (
            <div className="tab-content">
              <div className="history-controls">
                <div className="history-stats">
                  <div className="hstat">
                    <span className="hstat__value">{history.length}</span>
                    <span className="hstat__label">Total</span>
                  </div>
                  <div className="hstat">
                    <span className="hstat__value">{favorites.length}</span>
                    <span className="hstat__label">Favorites</span>
                  </div>
                  <div className="hstat">
                    <span className="hstat__value">
                      {history.reduce((s, h) => s + h.replies.length, 0)}
                    </span>
                    <span className="hstat__label">Replies</span>
                  </div>
                </div>
                {history.length > 0 && (
                  <button
                    className="clear-btn"
                    onClick={() => {
                      if (confirm('Clear all reply history? This cannot be undone.')) {
                        clearHistory();
                      }
                    }}
                  >
                    🗑️ Clear All
                  </button>
                )}
              </div>

              {history.length === 0 ? (
                <div className="empty-history">
                  <div className="empty-history__icon">🕐</div>
                  <p>No history yet. Start generating replies on X.com!</p>
                </div>
              ) : (
                <div className="history-table-wrapper">
                  {history.map((item) => (
                    <div key={item.id} className="history-row">
                      <div className="history-row__meta">
                        <span className="history-row__date">
                          {new Date(item.createdAt).toLocaleString()}
                        </span>
                        {item.tweetAuthor && (
                          <span className="history-row__author">@{item.tweetAuthor}</span>
                        )}
                        <span className="history-row__count">{item.replies.length} replies</span>
                      </div>
                      <p className="history-row__tweet">
                        "{item.tweetText.slice(0, 120)}{item.tweetText.length > 120 ? '...' : ''}"
                      </p>
                      <div className="history-row__tones">
                        {item.replies.map((r) => (
                          <span key={r.tone} className="tone-chip">{r.tone}</span>
                        ))}
                      </div>
                      <div className="history-row__actions">
                        <button
                          className={`icon-action-btn ${item.favorited ? 'icon-action-btn--active' : ''}`}
                          onClick={() => toggleFav(item.id)}
                          title={item.favorited ? 'Remove favorite' : 'Add to favorites'}
                        >
                          {item.favorited ? '❤️' : '🤍'}
                        </button>
                        <button
                          className="icon-action-btn icon-action-btn--danger"
                          onClick={() => removeHistory(item.id)}
                          title="Delete"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
