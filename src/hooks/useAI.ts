// ============================================================
// AinReply — useAI Hook
// Sends messages to background worker for AI generation
// ============================================================
import { useState, useCallback } from 'react';
import { Reply, ToneType, Settings, ReplyHistoryItem } from '../types';
import { addToHistory } from '../utils/storage';
import { ALL_TONES } from '../types';

interface UseAIOptions {
  settings: Settings;
  tweetText: string;
  tweetAuthor?: string;
  onHistoryUpdated?: () => void;
}

export function useAI({ settings, tweetText, tweetAuthor, onHistoryUpdated }: UseAIOptions) {
  const [replies, setReplies] = useState<Reply[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [enhancingId, setEnhancingId] = useState<string | null>(null);

  const generate = useCallback(
    async (tones: ToneType[] = ALL_TONES) => {
      setIsLoading(true);
      setError(null);
      setReplies([]);

      try {
        const response = await chrome.runtime.sendMessage({
          type: 'GENERATE_REPLIES',
          tweetText,
          tweetAuthor,
          tones,
          model: settings.preferredModel,
          openaiKey: settings.openaiKey || undefined,
          geminiKey: settings.geminiKey || undefined,
          customSystemPrompt: settings.customSystemPrompt || undefined,
          customPrompt: settings.customPrompt || undefined,
        });

        if (response.success && response.replies) {
          setReplies(response.replies);

          // Save to history
          const historyItem: ReplyHistoryItem = {
            id: crypto.randomUUID(),
            tweetText,
            tweetAuthor,
            replies: response.replies,
            createdAt: Date.now(),
            favorited: false,
          };
          await addToHistory(historyItem);
          onHistoryUpdated?.();
        } else {
          setError(response.error || 'Failed to generate replies');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to connect to background worker');
      } finally {
        setIsLoading(false);
      }
    },
    [settings, tweetText, tweetAuthor, onHistoryUpdated]
  );

  const enhanceEmoji = useCallback(
    async (reply: Reply): Promise<string> => {
      const id = reply.tone;
      setEnhancingId(id);
      try {
        const response = await chrome.runtime.sendMessage({
          type: 'ENHANCE_EMOJI',
          replyText: reply.reply,
          model: settings.preferredModel,
          openaiKey: settings.openaiKey || undefined,
          geminiKey: settings.geminiKey || undefined,
        });

        if (response.success && response.enhanced) {
          // Update replies with enhanced version
          setReplies((prev) =>
            prev.map((r) =>
              r.tone === reply.tone ? { ...r, enhancedReply: response.enhanced } : r
            )
          );
          return response.enhanced;
        }
        return reply.reply;
      } catch {
        return reply.reply;
      } finally {
        setEnhancingId(null);
      }
    },
    [settings]
  );

  return { replies, isLoading, error, enhancingId, generate, enhanceEmoji };
}
