// ============================================================
// AinReply — Reply Inserter (Insert text into X reply box)
// ============================================================

/**
 * Clicks the Reply button on a tweet to open the reply box,
 * then inserts the given reply text into the input field.
 *
 * X.com uses a contenteditable div for tweet composition.
 * We need to simulate native input events for React to detect the change.
 */
export async function insertReplyIntoBox(
  articleEl: Element,
  replyText: string
): Promise<boolean> {
  try {
    // Step 1: Click the Reply button to open the reply composer
    const replyButton = articleEl.querySelector('[data-testid="reply"]');
    if (replyButton) {
      (replyButton as HTMLElement).click();
      // Wait for the reply composer to render
      await sleep(800);
    }

    // Step 2: Find the reply textarea (contenteditable)
    const textarea = await waitForElement('[data-testid="tweetTextarea_0"]', 3000);
    if (!textarea) {
      console.warn('[AinReply] Could not find reply textarea');
      return false;
    }

    // Step 3: Focus the element
    (textarea as HTMLElement).focus();
    await sleep(100);

    // Step 4: Clear existing content
    document.execCommand('selectAll', false);
    document.execCommand('delete', false);
    await sleep(50);

    // Step 5: Insert text using execCommand (works with React's synthetic events)
    document.execCommand('insertText', false, replyText);

    // Step 6: Trigger input event manually for React state update
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
    textarea.dispatchEvent(new Event('change', { bubbles: true }));

    return true;
  } catch (error) {
    console.error('[AinReply] Failed to insert reply:', error);
    return false;
  }
}

/**
 * Copy text to clipboard using the Clipboard API with execCommand fallback.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }

    // Fallback: execCommand
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const success = document.execCommand('copy');
    document.body.removeChild(textarea);
    return success;
  } catch {
    return false;
  }
}

// ---- Helpers ----

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Wait for a DOM element to appear (polls every 100ms up to timeout).
 */
function waitForElement(selector: string, timeout: number): Promise<Element | null> {
  return new Promise((resolve) => {
    const existing = document.querySelector(selector);
    if (existing) return resolve(existing);

    const observer = new MutationObserver(() => {
      const el = document.querySelector(selector);
      if (el) {
        observer.disconnect();
        resolve(el);
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });

    setTimeout(() => {
      observer.disconnect();
      resolve(document.querySelector(selector));
    }, timeout);
  });
}
