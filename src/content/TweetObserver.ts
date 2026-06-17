// ============================================================
// AinReply — Tweet Observer (Robust Version)
// MutationObserver that watches for dynamically loaded tweets
// and injects the AinReply button into each tweet's action bar.
// ============================================================
import { extractTweetText, extractTweetAuthor } from '../utils/tweetExtractor';

const INJECTED_ATTR = 'data-ainreply-done';
const BTN_ATTR = 'data-ainreply-btn';

// All known tweet article selectors on X.com
const TWEET_SELECTORS = [
  'article[data-testid="tweet"]',
  'article[data-testid="tweetDetail"]',
  'article[role="article"]',
];

type OnTweetClick = (tweetText: string, tweetAuthor: string, articleEl: Element) => void;

export class TweetObserver {
  private observer: MutationObserver;
  private onTweetClick: OnTweetClick;
  private retryQueue: Set<Element> = new Set();

  constructor(onTweetClick: OnTweetClick) {
    this.onTweetClick = onTweetClick;
    this.observer = new MutationObserver(this.handleMutations.bind(this));
  }

  start() {
    // Inject into already-loaded tweets
    this.scanAll();

    // Watch for new tweets added by X's SPA router
    this.observer.observe(document.body, { childList: true, subtree: true });

    // Periodic fallback scanner (handles edge cases)
    setInterval(() => this.scanAll(), 3000);
  }

  stop() {
    this.observer.disconnect();
  }

  private handleMutations(mutations: MutationRecord[]) {
    let needsScan = false;
    for (const mutation of mutations) {
      if (mutation.addedNodes.length > 0) {
        needsScan = true;
        break;
      }
    }
    if (needsScan) {
      // Debounce to avoid excessive processing
      requestAnimationFrame(() => this.scanAll());
    }
  }

  private scanAll() {
    for (const selector of TWEET_SELECTORS) {
      document.querySelectorAll(selector).forEach((tweet) => {
        this.tryInject(tweet);
      });
    }
  }

  private tryInject(articleEl: Element) {
    // Skip if already injected
    if (articleEl.hasAttribute(INJECTED_ATTR)) return;

    // Find the action bar — look for the group containing the reply button
    const actionBar = this.findActionBar(articleEl);

    if (actionBar) {
      this.inject(articleEl, actionBar);
    } else {
      // Not ready yet — queue a retry
      if (!this.retryQueue.has(articleEl)) {
        this.retryQueue.add(articleEl);
        setTimeout(() => {
          this.retryQueue.delete(articleEl);
          const bar = this.findActionBar(articleEl);
          if (bar && !articleEl.hasAttribute(INJECTED_ATTR)) {
            this.inject(articleEl, bar);
          }
        }, 800);
      }
    }
  }

  private findActionBar(articleEl: Element): Element | null {
    // Strategy 1: Find [role="group"] that contains the reply button (most reliable)
    const groups = articleEl.querySelectorAll('[role="group"]');
    for (const group of groups) {
      if (
        group.querySelector('[data-testid="reply"]') ||
        group.querySelector('[aria-label*="Reply"]') ||
        group.querySelector('[aria-label*="reply"]')
      ) {
        return group;
      }
    }

    // Strategy 2: Find any [role="group"] that has multiple children (action bar)
    for (const group of groups) {
      if (group.children.length >= 3) {
        return group;
      }
    }

    // Strategy 3: Find parent of the reply button directly
    const replyBtn = articleEl.querySelector('[data-testid="reply"]');
    if (replyBtn) {
      return replyBtn.parentElement;
    }

    // Strategy 4: First [role="group"] found
    const firstGroup = articleEl.querySelector('[role="group"]');
    return firstGroup || null;
  }

  private inject(articleEl: Element, actionBar: Element) {
    // Mark as injected before DOM ops to prevent race conditions
    articleEl.setAttribute(INJECTED_ATTR, 'true');

    // Don't inject twice
    if (actionBar.querySelector(`[${BTN_ATTR}]`)) return;

    const wrapper = document.createElement('div');
    wrapper.setAttribute(BTN_ATTR, 'true');
    wrapper.style.cssText = 'display:inline-flex;align-items:center;';

    const button = document.createElement('button');
    button.className = 'ainreply-btn';
    button.setAttribute('aria-label', 'AinReply — Generate AI Reply');
    button.innerHTML = `
      <span class="ainreply-btn__icon">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2L13.09 8.26L19 7L15.45 12L19 17L13.09 15.74L12 22L10.91 15.74L5 17L8.55 12L5 7L10.91 8.26L12 2Z" fill="currentColor"/>
        </svg>
      </span>
      <span class="ainreply-btn__text">AinReply</span>
    `;

    button.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();

      const tweetText = extractTweetText(articleEl);
      const tweetAuthor = extractTweetAuthor(articleEl);

      if (!tweetText || tweetText.trim().length === 0) {
        console.warn('[AinReply] Could not extract tweet text from article');
        return;
      }

      this.onTweetClick(tweetText, tweetAuthor, articleEl);
    });

    wrapper.appendChild(button);

    // Try appending after the last child of the action bar
    actionBar.appendChild(wrapper);
  }
}
