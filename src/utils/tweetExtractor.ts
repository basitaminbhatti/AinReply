// ============================================================
// AinReply — Tweet Text Extractor (X.com DOM)
// ============================================================

/**
 * Extract the text content of a tweet from its article DOM element.
 * X.com uses data-testid="tweetText" on the tweet body span.
 */
export function extractTweetText(articleEl: Element): string {
  // Primary selector: tweetText div
  const tweetTextEl = articleEl.querySelector('[data-testid="tweetText"]');
  if (tweetTextEl) {
    // Collect text + emoji alt texts
    return extractTextWithEmojis(tweetTextEl);
  }

  // Fallback: grab all visible text from the article
  const textNodes: string[] = [];
  const walker = document.createTreeWalker(articleEl, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) => {
      const parent = node.parentElement;
      // Skip UI labels, buttons, timestamps
      if (
        parent?.closest('[data-testid="like"]') ||
        parent?.closest('[data-testid="reply"]') ||
        parent?.closest('[data-testid="retweet"]') ||
        parent?.closest('time') ||
        parent?.closest('button')
      ) {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  let node: Node | null;
  while ((node = walker.nextNode())) {
    const text = node.textContent?.trim();
    if (text && text.length > 0) textNodes.push(text);
  }

  return textNodes.join(' ').trim();
}

/**
 * Extract text including emoji image alt attributes (X uses img tags for emojis).
 */
function extractTextWithEmojis(el: Element): string {
  let text = '';
  el.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      text += node.textContent || '';
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const el2 = node as Element;
      if (el2.tagName === 'IMG') {
        // Emoji images have alt attribute with the emoji character
        text += (el2 as HTMLImageElement).alt || '';
      } else if (el2.tagName === 'A') {
        // Links — include href text
        text += el2.textContent || '';
      } else {
        text += extractTextWithEmojis(el2);
      }
    }
  });
  return text.trim();
}

/**
 * Extract tweet author handle from an article element.
 * Looks for the User-Name testid element.
 */
export function extractTweetAuthor(articleEl: Element): string {
  const userNameEl = articleEl.querySelector('[data-testid="User-Name"]');
  if (!userNameEl) return '';

  // The handle is usually the second span (first is display name)
  const spans = userNameEl.querySelectorAll('span');
  for (const span of spans) {
    const text = span.textContent?.trim() || '';
    if (text.startsWith('@')) return text.slice(1); // Remove @ prefix
  }

  return '';
}

/**
 * Find the reply text input box for a given tweet and focus it.
 * Returns the textarea/div[contenteditable] element if found.
 */
export function findReplyBox(articleEl: Element): Element | null {
  // After clicking reply button, X renders a draft tweet below
  // The contenteditable div is identified by data-testid="tweetTextarea_0"
  const replyBox = articleEl
    .closest('section, main')
    ?.querySelector('[data-testid="tweetTextarea_0"]');
  return replyBox || null;
}
