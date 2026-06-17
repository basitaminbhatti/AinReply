// ============================================================
// AinReply — Global TypeScript Types & Interfaces
// ============================================================

// ---- Reply Tones ----
export type ToneType =
  | 'Professional'
  | 'Funny'
  | 'Witty'
  | 'Thoughtful'
  | 'Founder'
  | 'Marketing'
  | 'Technical'
  | 'Viral'
  | 'Contrarian';

export const ALL_TONES: ToneType[] = [
  'Professional',
  'Funny',
  'Witty',
  'Thoughtful',
  'Founder',
  'Marketing',
  'Technical',
  'Viral',
  'Contrarian',
];

// ---- AI Models ----
export type AIModel =
  | 'gpt-4o'
  | 'gpt-4o-mini'
  | 'gpt-3.5-turbo'
  // Gemini 3.x series
  | 'gemini-3.5-flash'
  | 'gemini-3.1-flash-lite'
  // Gemini 2.5 series
  | 'gemini-2.5-pro'
  | 'gemini-2.5-flash'
  | 'gemini-2.5-flash-lite'
  | 'gemini-2.5-flash-lite-preview-06-17'
  // Gemini 2.0 series
  | 'gemini-2.0-flash'
  | 'gemini-2.0-flash-lite'
  // Gemini 1.5 series (legacy)
  | 'gemini-1.5-flash'
  | 'gemini-1.5-pro';

export const OPENAI_MODELS: AIModel[] = ['gpt-4o', 'gpt-4o-mini', 'gpt-3.5-turbo'];
export const GEMINI_MODELS: AIModel[] = [
  // 3.x series
  'gemini-3.5-flash',
  'gemini-3.1-flash-lite',
  // 2.5 series
  'gemini-2.5-pro',
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.5-flash-lite-preview-06-17',
  // 2.0 series
  'gemini-2.0-flash',
  'gemini-2.0-flash-lite',
  // 1.5 series (legacy)
  'gemini-1.5-flash',
  'gemini-1.5-pro',
];

// ---- Reply Object ----
export interface Reply {
  tone: ToneType;
  reply: string;
  /** Emoji-enhanced version, generated on demand */
  enhancedReply?: string;
}

// ---- History & Favorites ----
export interface ReplyHistoryItem {
  id: string;
  tweetText: string;
  tweetAuthor?: string;
  replies: Reply[];
  createdAt: number;
  favorited: boolean;
}

// ---- Settings ----
export interface Settings {
  openaiKey: string;
  geminiKey: string;
  preferredModel: AIModel;
  defaultTone: ToneType;
  darkMode: boolean;
  customPrompt: string;
  customSystemPrompt: string;
}

export const DEFAULT_SETTINGS: Settings = {
  openaiKey: '',
  geminiKey: '',
  preferredModel: 'gemini-2.5-flash',
  defaultTone: 'Professional',
  darkMode: true,
  customPrompt: '',
  customSystemPrompt: '',
};

// ---- Chrome Message Passing ----
export interface GenerateRepliesMessage {
  type: 'GENERATE_REPLIES';
  tweetText: string;
  tweetAuthor?: string;
  tones: ToneType[];
  model: AIModel;
  openaiKey?: string;
  geminiKey?: string;
  customSystemPrompt?: string;
  customPrompt?: string;
}

export interface EnhanceEmojiMessage {
  type: 'ENHANCE_EMOJI';
  replyText: string;
  model: AIModel;
  openaiKey?: string;
  geminiKey?: string;
}

export type ExtensionMessage = GenerateRepliesMessage | EnhanceEmojiMessage;

export interface GenerateRepliesResponse {
  success: boolean;
  replies?: Reply[];
  error?: string;
}

export interface EnhanceEmojiResponse {
  success: boolean;
  enhanced?: string;
  error?: string;
}

// ---- UI State ----
export type ModalView = 'replies' | 'history' | 'favorites';

export interface ModalState {
  isOpen: boolean;
  tweetText: string;
  tweetAuthor: string;
  tweetElement: Element | null;
}
