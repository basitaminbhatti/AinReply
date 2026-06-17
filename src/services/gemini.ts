// ============================================================
// AinReply — Google Gemini API Service
// ============================================================
import { Reply, ToneType } from '../types';
import { DEFAULT_SYSTEM_PROMPT, buildUserPrompt, buildEmojiPrompt } from '../utils/prompts';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

/**
 * Normalize model name — some older names need the "-latest" suffix.
 * gemini-2.0-flash and newer work as-is.
 */
function resolveModel(model: string): string {
  // These need explicit latest tag in v1beta
  const latestSuffix: Record<string, string> = {
    'gemini-1.5-flash': 'gemini-1.5-flash-latest',
    'gemini-1.5-pro': 'gemini-1.5-pro-latest',
  };
  return latestSuffix[model] ?? model;
}

export interface GeminiServiceOptions {
  apiKey: string;
  model: string; // e.g. "gemini-1.5-flash", "gemini-2.0-flash"
  tweetText: string;
  tweetAuthor?: string;
  tones: ToneType[];
  customSystemPrompt?: string;
  customPrompt?: string;
}

/**
 * Generate replies using Google Gemini API.
 */
export async function generateRepliesGemini(
  options: GeminiServiceOptions
): Promise<Reply[]> {
  const {
    apiKey,
    model,
    tweetText,
    tweetAuthor,
    tones,
    customSystemPrompt,
    customPrompt,
  } = options;

  const systemPrompt = customSystemPrompt || DEFAULT_SYSTEM_PROMPT;
  const userPrompt = buildUserPrompt(tweetText, tweetAuthor, tones, customPrompt);

  const resolvedModel = resolveModel(model);
  const url = `${GEMINI_API_BASE}/${resolvedModel}:generateContent?key=${apiKey}`;

  const body = {
    system_instruction: {
      parts: [{ text: systemPrompt }],
    },
    contents: [
      {
        role: 'user',
        parts: [{ text: userPrompt }],
      },
    ],
    generationConfig: {
      temperature: 0.85,
      maxOutputTokens: 2048,
      responseMimeType: 'application/json',
    },
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    const errMsg = (error as { error?: { message?: string } }).error?.message;
    throw new Error(errMsg || `Gemini API error: ${response.status}`);
  }

  const data = await response.json() as GeminiResponse;
  const content = data.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
  return parseRepliesJSON(content);
}

/**
 * Enhance a reply with emojis using Gemini.
 */
export async function enhanceWithEmojiGemini(
  apiKey: string,
  model: string,
  replyText: string
): Promise<string> {
  const url = `${GEMINI_API_BASE}/${resolveModel(model)}:generateContent?key=${apiKey}`;

  const body = {
    contents: [
      {
        role: 'user',
        parts: [{ text: buildEmojiPrompt(replyText) }],
      },
    ],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 300,
    },
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status}`);
  }

  const data = await response.json() as GeminiResponse;
  return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || replyText;
}

// ---- Types ----

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
}

// ---- Parser ----

function parseRepliesJSON(content: string): Reply[] {
  try {
    const parsed = JSON.parse(content);
    if (Array.isArray(parsed)) return parsed as Reply[];
    if (parsed.replies && Array.isArray(parsed.replies)) return parsed.replies as Reply[];
    const firstArray = Object.values(parsed).find(Array.isArray);
    if (firstArray) return firstArray as Reply[];
    return [];
  } catch {
    const match = content.match(/\[[\s\S]*\]/);
    if (match) {
      try {
        return JSON.parse(match[0]) as Reply[];
      } catch {
        return [];
      }
    }
    return [];
  }
}
