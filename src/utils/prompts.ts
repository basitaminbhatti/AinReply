// ============================================================
// AinReply — AI Prompt Templates
// ============================================================
import { ToneType } from '../types';

/** Default system prompt for the AI */
export const DEFAULT_SYSTEM_PROMPT = `You are a social media engagement expert. Generate concise, natural, human-like replies for X (Twitter). Avoid sounding robotic or AI-generated. Match the tweet's context and tone. Be authentic, engaging, and witty where appropriate. Keep replies under 280 characters unless the tone requires more depth.`;

/** Per-tone descriptions injected into the user prompt */
export const TONE_DESCRIPTIONS: Record<ToneType, string> = {
  Professional: 'Polished, credible, business-appropriate. Shows expertise without being stiff.',
  Funny: 'Genuinely funny, clever humor. Can use puns, wordplay, or absurdist humor.',
  Witty: 'Sharp, quick, playful. Smart observations delivered with flair.',
  Thoughtful: 'Reflective, nuanced, adds real depth or a fresh perspective to the conversation.',
  Founder: 'From the perspective of a startup founder. Growth mindset, builder energy, entrepreneurial insight.',
  Marketing: 'Engaging hook, value-driven, builds brand awareness. CTA optional but natural.',
  Technical: 'Deep technical insight. For developers/engineers. Can use jargon appropriately.',
  Viral: 'Designed to get likes and retweets. Controversial (but not offensive), bold, or highly relatable.',
  Contrarian: 'Challenges the common assumption or takes the opposing view thoughtfully. Sparks debate.',
};

/**
 * Build the user prompt for generating replies.
 * @param tweetText - The original tweet content
 * @param tweetAuthor - Optional tweet author handle
 * @param tones - Array of tones to generate replies for
 * @param customPrompt - Optional user-defined additional instructions
 */
export function buildUserPrompt(
  tweetText: string,
  tweetAuthor: string | undefined,
  tones: ToneType[],
  customPrompt?: string
): string {
  const authorLine = tweetAuthor ? `Tweet by @${tweetAuthor}:` : 'Tweet:';
  const toneList = tones
    .map((t) => `- ${t}: ${TONE_DESCRIPTIONS[t]}`)
    .join('\n');

  const customInstructions = customPrompt
    ? `\nAdditional instructions: ${customPrompt}`
    : '';

  return `${authorLine}
"${tweetText}"

Generate exactly one reply for each of the following tones:
${toneList}
${customInstructions}

CRITICAL: Respond ONLY with a valid JSON array. No markdown, no explanation, no extra text.
Format:
[
  { "tone": "Professional", "reply": "..." },
  { "tone": "Funny", "reply": "..." }
]

Rules:
- Each reply must be authentic and natural, NOT robotic
- Keep replies under 280 characters (Twitter limit)
- Do NOT start replies with "Great point!", "Absolutely!", or similar filler phrases
- Match the energy of the original tweet
- Make each tone distinctly different from the others`;
}

/**
 * Build the prompt for emoji enhancement.
 */
export function buildEmojiPrompt(replyText: string): string {
  return `Add relevant, tasteful emojis to enhance this tweet reply. Keep the original meaning and tone. Don't overdo it — max 2-3 emojis. Return ONLY the enhanced text, nothing else.

Original: "${replyText}"`;
}
