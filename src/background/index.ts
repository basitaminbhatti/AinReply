// ============================================================
// AinReply — Background Service Worker
// Handles AI API calls (avoids CORS in content scripts)
// ============================================================
import { generateReplies, enhanceWithEmoji } from '../services/aiRouter';
import {
  ExtensionMessage,
  GenerateRepliesMessage,
  EnhanceEmojiMessage,
  GenerateRepliesResponse,
  EnhanceEmojiResponse,
} from '../types';

// ---- Message Listener ----
chrome.runtime.onMessage.addListener(
  (message: ExtensionMessage, _sender, sendResponse) => {
    if (message.type === 'GENERATE_REPLIES') {
      handleGenerateReplies(message as GenerateRepliesMessage)
        .then((response: GenerateRepliesResponse) => sendResponse(response))
        .catch((error: Error) =>
          sendResponse({ success: false, error: error.message } as GenerateRepliesResponse)
        );
      return true; // Keep message channel open for async response
    }

    if (message.type === 'ENHANCE_EMOJI') {
      handleEnhanceEmoji(message as EnhanceEmojiMessage)
        .then((response: EnhanceEmojiResponse) => sendResponse(response))
        .catch((error: Error) =>
          sendResponse({ success: false, error: error.message } as EnhanceEmojiResponse)
        );
      return true;
    }

    return false;
  }
);

// ---- Handlers ----

async function handleGenerateReplies(
  msg: GenerateRepliesMessage
): Promise<GenerateRepliesResponse> {
  try {
    const replies = await generateReplies({
      model: msg.model,
      tweetText: msg.tweetText,
      tweetAuthor: msg.tweetAuthor,
      tones: msg.tones,
      openaiKey: msg.openaiKey,
      geminiKey: msg.geminiKey,
      customSystemPrompt: msg.customSystemPrompt,
      customPrompt: msg.customPrompt,
    });

    if (!replies || replies.length === 0) {
      return {
        success: false,
        error: 'No replies were generated. Please try again.',
      };
    }

    return { success: true, replies };
  } catch (error) {
    console.error('[AinReply Background] Generate error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

async function handleEnhanceEmoji(
  msg: EnhanceEmojiMessage
): Promise<EnhanceEmojiResponse> {
  try {
    const enhanced = await enhanceWithEmoji(
      msg.replyText,
      msg.model,
      msg.openaiKey,
      msg.geminiKey
    );
    return { success: true, enhanced };
  } catch (error) {
    console.error('[AinReply Background] Emoji enhance error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

// ---- Extension Installed/Updated ----
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    // Open options page on first install
    chrome.tabs.create({
      url: chrome.runtime.getURL('options.html'),
    });
    console.log('[AinReply] Extension installed. Welcome!');
  }
});

console.log('[AinReply] Background service worker started.');
