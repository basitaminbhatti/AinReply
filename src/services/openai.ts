// ============================================================
// AinReply — OpenAI API Service
// ============================================================
import { Reply, ToneType } from '../types';
import { DEFAULT_SYSTEM_PROMPT, buildUserPrompt, buildEmojiPrompt } from '../utils/prompts';

const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

export interface OpenAIServiceOptions {
  apiKey: string;
  model: string;
  tweetText: string;
  tweetAuthor?: string;
  tones: ToneType[];
  customSystemPrompt?: string;
  customPrompt?: string;
}

/**
 * Generate replies using the OpenAI Chat Completions API.
 */
export async function generateRepliesOpenAI(
  options: OpenAIServiceOptions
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

  const response = await fetch(OPENAI_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.85,
      max_tokens: 2048,
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(
      (error as { error?: { message?: string } }).error?.message ||
        `OpenAI API error: ${response.status}`
    );
  }

  const data = await response.json() as {
    choices: Array<{ message: { content: string } }>;
  };

  const content = data.choices[0]?.message?.content || '[]';
  return parseRepliesJSON(content);
}

/**
 * Enhance a reply with emojis using OpenAI.
 */
export async function enhanceWithEmojiOpenAI(
  apiKey: string,
  model: string,
  replyText: string
): Promise<string> {
  const response = await fetch(OPENAI_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'user', content: buildEmojiPrompt(replyText) },
      ],
      temperature: 0.7,
      max_tokens: 300,
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.status}`);
  }

  const data = await response.json() as {
    choices: Array<{ message: { content: string } }>;
  };
  return data.choices[0]?.message?.content?.trim() || replyText;
}

// ---- Parser ----

function parseRepliesJSON(content: string): Reply[] {
  try {
    // Handle both array and object with 'replies' key
    const parsed = JSON.parse(content);
    if (Array.isArray(parsed)) return parsed as Reply[];
    if (parsed.replies && Array.isArray(parsed.replies)) return parsed.replies as Reply[];
    // Try to find any array in the parsed object
    const firstArray = Object.values(parsed).find(Array.isArray);
    if (firstArray) return firstArray as Reply[];
    return [];
  } catch {
    // Fallback: try to extract JSON array from text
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
