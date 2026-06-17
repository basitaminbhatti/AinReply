// ============================================================
// AinReply — AI Router (Routes to OpenAI or Gemini)
// ============================================================
import { Reply, ToneType, AIModel, OPENAI_MODELS, GEMINI_MODELS } from '../types';
import { generateRepliesOpenAI, enhanceWithEmojiOpenAI } from './openai';
import { generateRepliesGemini, enhanceWithEmojiGemini } from './gemini';

export interface RouterOptions {
  model: AIModel;
  tweetText: string;
  tweetAuthor?: string;
  tones: ToneType[];
  openaiKey?: string;
  geminiKey?: string;
  customSystemPrompt?: string;
  customPrompt?: string;
}

/**
 * Route AI generation request to the correct provider based on model.
 */
export async function generateReplies(options: RouterOptions): Promise<Reply[]> {
  const { model, openaiKey, geminiKey } = options;

  if (OPENAI_MODELS.includes(model as AIModel)) {
    if (!openaiKey) throw new Error('OpenAI API key is not configured. Please add it in AinReply settings.');
    return generateRepliesOpenAI({
      apiKey: openaiKey,
      model,
      tweetText: options.tweetText,
      tweetAuthor: options.tweetAuthor,
      tones: options.tones,
      customSystemPrompt: options.customSystemPrompt,
      customPrompt: options.customPrompt,
    });
  }

  if (GEMINI_MODELS.includes(model as AIModel)) {
    if (!geminiKey) throw new Error('Gemini API key is not configured. Please add it in AinReply settings.');
    return generateRepliesGemini({
      apiKey: geminiKey,
      model,
      tweetText: options.tweetText,
      tweetAuthor: options.tweetAuthor,
      tones: options.tones,
      customSystemPrompt: options.customSystemPrompt,
      customPrompt: options.customPrompt,
    });
  }

  throw new Error(`Unknown model: ${model}`);
}

/**
 * Route emoji enhancement to the correct provider.
 */
export async function enhanceWithEmoji(
  replyText: string,
  model: AIModel,
  openaiKey?: string,
  geminiKey?: string
): Promise<string> {
  if (OPENAI_MODELS.includes(model)) {
    if (!openaiKey) throw new Error('OpenAI API key not configured');
    return enhanceWithEmojiOpenAI(openaiKey, model, replyText);
  }

  if (GEMINI_MODELS.includes(model)) {
    if (!geminiKey) throw new Error('Gemini API key not configured');
    return enhanceWithEmojiGemini(geminiKey, model, replyText);
  }

  throw new Error(`Unknown model: ${model}`);
}
