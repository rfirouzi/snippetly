// Snippetly — Universal Lightweight Content Script (Firefox, Chrome, Edge, Opera, Safari)
// Security: zero innerHTML, closed Shadow DOM, strict runtime message sender check,
// automatic skip on password/OTP/payment card fields, and zero network requests.

(() => {
  if (window.__snippetlyLoaded) return;
  window.__snippetlyLoaded = true;
  if (typeof globalThis.browser === 'undefined' && typeof globalThis.chrome !== 'undefined') {
  globalThis.browser = globalThis.chrome;
}

  let snippets = [
  {
    "id": "snip-intro",
    "name": "Professional Introduction",
    "shortcut": "intro",
    "category": "Email",
    "content": "Hi {cursor},\n\nI hope your week is going well. I am reaching out regarding our upcoming collaboration and wanted to share a brief update on next steps.\n\nPlease let me know what works best on your end."
  },
  {
    "id": "snip-followup",
    "name": "Polite Follow-Up",
    "shortcut": "fu",
    "category": "Follow-up",
    "content": "Hi {cursor},\n\nJust following up on my previous note in case it slipped down your inbox. Happy to clarify any details or hop on a quick call whenever convenient for you."
  },
  {
    "id": "snip-thanks",
    "name": "Quick Thank You \u0026 Confirmation",
    "shortcut": "ty",
    "category": "Email",
    "content": "Thank you so much for getting back to me so quickly! I have received everything and will review it right away. I will follow up as soon as I have an update."
  },
  {
    "id": "snip-meeting",
    "name": "Request a Meeting",
    "shortcut": "meet",
    "category": "Scheduling",
    "content": "Would you have 20 minutes to connect this week? I am available {cursor} (feel free to share your time zone or suggest whichever slot works best for you)."
  },
  {
    "id": "snip-resched",
    "name": "Reschedule Meeting",
    "shortcut": "resched",
    "category": "Scheduling",
    "content": "Hi {cursor},\n\nApologies for the short notice—something unexpected came up and I need to move our upcoming meeting. Could we shift it to later this week? Please let me know two times that work for you."
  },
  {
    "id": "snip-recap",
    "name": "Meeting Recap \u0026 Action Items",
    "shortcut": "recap",
    "category": "Follow-up",
    "content": "Thanks everyone for joining today ({date}). Here is a quick summary of what we agreed on:\n\n- Key decisions: {cursor}\n- Next steps \u0026 owners:\n- Target date:\n\nLet me know if I missed anything!"
  },
  {
    "id": "snip-attach",
    "name": "Sending Attachment / Document",
    "shortcut": "attach",
    "category": "Email",
    "content": "Hi {cursor},\n\nPlease find the requested file attached for your review. Let me know if you have any questions or would like any adjustments."
  },
  {
    "id": "snip-decline",
    "name": "Polite Decline",
    "shortcut": "decline",
    "category": "Email",
    "content": "Hi {cursor},\n\nThank you for thinking of me and reaching out. Unfortunately, my current schedule does not allow me to take this on right now, so I will have to pass. Wishing you all the best with it!"
  },
  {
    "id": "snip-support",
    "name": "Support / Issue Acknowledgment",
    "shortcut": "ack",
    "category": "Support",
    "content": "Hi {cursor},\n\nThanks for reporting this on {date}. We have logged the issue and are investigating it now. I will send you a status update as soon as we have more details."
  },
  {
    "id": "snip-ooo",
    "name": "Out of Office Notice",
    "shortcut": "ooo",
    "category": "Personal",
    "content": "Thanks for your message. I am currently away with limited access to email and will return on {cursor}. For urgent matters in the meantime, please contact [Backup Contact / Team Inbox]."
  },
  {
    "id": "snip-sig",
    "name": "Clean Email Signature",
    "shortcut": "sig",
    "category": "Personal",
    "content": "Best regards,\n[Your Name]\n[Your Role / Organization]\n[Website or Phone]"
  },
  {
    "id": "snip-addr",
    "name": "Contact \u0026 Mailing Details",
    "shortcut": "addr",
    "category": "Personal",
    "content": "Name: [Your Full Name]\nEmail: [you@example.com]\nPhone: [+1 555-0100]\nAddress: [Street, City, Postal Code, Country]"
  }
];
  let settings = {
  "prefix": "\\",
  "triggerMode": "delimiter",
  "triggerKeys": {
    "space": true,
    "tab": true,
    "enter": true
  },
  "showInlinePopup": true,
  "keepTrailingSpace": true,
  "caseInsensitive": true,
  "excludedDomains": [
    "github.dev",
    "codepen.io",
    "localhost"
  ],
  "paused": false,
  "language": "en"
};

  const SENSITIVE_AUTOCOMPLETE_RE =
    /(?:^|\s)(?:current-password|new-password|one-time-code|cc-number|cc-csc|cc-exp|cc-exp-month|cc-exp-year|webauthn)(?:\s|$)/i;
  const SENSITIVE_FIELD_RE =
    /(?:^|[-_\s])(password|passwd|pwd|otp|2fa|totp|cvv|cvc|csc|ssn|pin|passcode|cardnumber|cardnum|creditcard)(?:$|[-_\s])/i;

  let popupHost = null;
  let shadowRoot = null;
  let popupBox = null;
  let activeMatches = [];
  let activeIndex = 0;
  let activeTarget = null;
  let activeRangeStart = 0;
  let activeRangeEnd = 0;
  let activeTextNode = null;
  let quickModal = null;

  function getTriggerKeys() {
    if (settings.triggerKeys && typeof settings.triggerKeys === 'object') {
      return {
        space: Boolean(settings.triggerKeys.space),
        tab: Boolean(settings.triggerKeys.tab),
        enter: Boolean(settings.triggerKeys.enter),
      };
    }
    if (settings.triggerMode === 'tab-only') {
      return { space: false, tab: true, enter: false };
    }
    if (settings.triggerMode === 'popup-only') {
      return { space: false, tab: false, enter: false };
    }
    return { space: true, tab: true, enter: true };
  }

  function isDomainExcluded(hostname, list) {
    const clean = (hostname || '').toLowerCase();
    if (!clean) return false;
    return (list || []).some((raw) => {
      const rule = String(raw || '')
        .trim()
        .toLowerCase()
        .replace(/^https?:\/\//, '')
        .replace(/\/.*$/, '')
        .replace(/:\d+$/, '');
      return rule && (clean === rule || clean.endsWith('.' + rule));
    });
  }

  function isSensitiveField(el) {
    if (el.hasAttribute('data-snippetly-ignore')) return true;
    const ac = (el.getAttribute('autocomplete') || '').trim();
    if (ac && SENSITIVE_AUTOCOMPLETE_RE.test(ac)) return true;
    const nameOrId = ((el.name || '') + ' ' + (el.id || '')).trim();
    if (nameOrId && SENSITIVE_FIELD_RE.test(nameOrId)) return true;
    return false;
  }

  function resolveEditableTarget(event) {
    const candidates = [];
    if (event && typeof event.composedPath === 'function') {
      const path = event.composedPath();
      if (path && path.length) {
        candidates.push(path[0]);
      }
    }
    if (event && event.target) candidates.push(event.target);
    if (document.activeElement) candidates.push(document.activeElement);

    for (const raw of candidates) {
      const el = raw && raw.nodeType === 3 ? raw.parentElement : raw;
      if (!el || el.nodeType !== 1) continue;
      if (el.disabled || el.readOnly) continue;
      if (isSensitiveField(el)) return null;
      if (el.tagName === 'TEXTAREA') return el;
      if (el.tagName === 'INPUT') {
        const blocked = [
          'password',
          'hidden',
          'checkbox',
          'radio',
          'file',
          'submit',
          'button',
          'range',
          'color',
          'date',
          'number',
        ];
        if (!blocked.includes((el.type || 'text').toLowerCase())) return el;
        return null;
      }
      if (el.isContentEditable) return el;
    }
    return null;
  }

  function isSafeBoundary(text, idx) {
    if (idx <= 0) return true;
    const prev = text[idx - 1];
    return /[\s\u00A0\u200B\u200C\u200D\uFEFF([{"'<>]/.test(prev);
  }

  function resolvePlaceholders(template) {
    const now = new Date();
    const dateStr = now.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const timeStr = now.toLocaleTimeString(undefined, {
      hour: 'numeric',
      minute: '2-digit',
    });
    const dayStr = now.toLocaleDateString(undefined, { weekday: 'long' });

    const replaced = String(template || '')
      .replace(/\{date\}/gi, dateStr)
      .replace(/\{time\}/gi, timeStr)
      .replace(/\{day\}/gi, dayStr);

    const cursorMatch = /\{cursor\}/i.exec(replaced);
    if (cursorMatch) {
      return {
        text: replaced.replace(/\{cursor\}/gi, ''),
        cursorOffset: cursorMatch.index,
        hasCursor: true,
      };
    }
    return { text: replaced, cursorOffset: replaced.length, hasCursor: false };
  }

  function findDeepestTextNodeBefore(container, offset) {
    if (!container) return null;
    if (container.nodeType === Node.TEXT_NODE) {
      return { node: container, offset };
    }
    if (container.nodeType === Node.ELEMENT_NODE) {
      let idx = Math.min(offset, container.childNodes.length) - 1;
      while (idx >= 0) {
        let child = container.childNodes[idx];
        while (child && child.nodeType === Node.ELEMENT_NODE && child.lastChild) {
          child = child.lastChild;
        }
        if (child && child.nodeType === Node.TEXT_NODE) {
          return { node: child, offset: child.textContent.length };
        }
        idx--;
      }
    }
    return null;
  }

  function getTextBeforeCaret(el) {
    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
      const pos = typeof el.selectionStart === 'number' ? el.selectionStart : el.value.length;
      return { text: el.value.slice(0, pos), caret: pos, textNode: null };
    }
    if (el.isContentEditable) {
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0) return null;
      const range = sel.getRangeAt(0);
      const found = findDeepestTextNodeBefore(range.startContainer, range.startOffset);
      if (!found) return null;
      const rawBefore = found.node.textContent.slice(0, found.offset);
      return { text: rawBefore, caret: found.offset, textNode: found.node };
    }
    return null;
  }

  function setNativeInputValue(el, nextValue) {
    const proto =
      el.tagName === 'TEXTAREA'
        ? window.HTMLTextAreaElement.prototype
        : window.HTMLInputElement.prototype;
    const descriptor = Object.getOwnPropertyDescriptor(proto, 'value');
    if (descriptor && typeof descriptor.set === 'function') {
      descriptor.set.call(el, nextValue);
    } else {
      el.value = nextValue;
    }
    el.dispatchEvent(
      new InputEvent('input', {
        bubbles: true,
        cancelable: false,
        inputType: 'insertText',
      })
    );
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function insertIntoTarget(el, startIdx, endIdx, snippet, trailingChar, textNode) {
    const resolved = resolvePlaceholders(snippet.content);
    const insertion = resolved.text + (trailingChar || '');

    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
      el.focus();
      const beforeVal = el.value;
      const expectedVal = beforeVal.slice(0, startIdx) + insertion + beforeVal.slice(endIdx);

      try {
        el.setSelectionRange(startIdx, endIdx);
        document.execCommand('insertText', false, insertion);
      } catch {
        // Fallback below
      }

      if (el.value !== expectedVal) {
        setNativeInputValue(el, expectedVal);
      }

      const nextPos = resolved.hasCursor
        ? startIdx + resolved.cursorOffset
        : startIdx + insertion.length;
      try {
        el.setSelectionRange(nextPos, nextPos);
      } catch {
        // Some input types restrict setSelectionRange
      }
      return;
    }

    if (el.isContentEditable) {
      el.focus();
      const sel = window.getSelection();
      if (!sel) return;

      const node =
        textNode && textNode.isConnected
          ? textNode
          : sel.rangeCount > 0
            ? findDeepestTextNodeBefore(
                sel.getRangeAt(0).startContainer,
                sel.getRangeAt(0).startOffset
              )?.node
            : null;

      if (node && node.nodeType === Node.TEXT_NODE) {
        const replaceRange = document.createRange();
        const safeStart = Math.max(0, Math.min(startIdx, node.textContent.length));
        const safeEnd = Math.max(safeStart, Math.min(endIdx, node.textContent.length));
        replaceRange.setStart(node, safeStart);
        replaceRange.setEnd(node, safeEnd);
        sel.removeAllRanges();
        sel.addRange(replaceRange);

        const beforeText = node.textContent;
        let execOk = false;
        try {
          execOk = document.execCommand('insertText', false, insertion);
        } catch {
          execOk = false;
        }

        if (!execOk || (node.isConnected && node.textContent === beforeText)) {
          replaceRange.deleteContents();
          const newTextNode = document.createTextNode(insertion);
          replaceRange.insertNode(newTextNode);
          const caretOffset = resolved.hasCursor ? resolved.cursorOffset : insertion.length;
          const afterRange = document.createRange();
          afterRange.setStart(newTextNode, Math.min(caretOffset, newTextNode.length));
          afterRange.collapse(true);
          sel.removeAllRanges();
          sel.addRange(afterRange);
          el.dispatchEvent(
            new InputEvent('input', {
              bubbles: true,
              inputType: 'insertText',
              data: insertion,
            })
          );
        } else if (resolved.hasCursor && sel.rangeCount > 0) {
          const moveBack = insertion.length - resolved.cursorOffset;
          if (moveBack > 0 && typeof sel.modify === 'function') {
            for (let i = 0; i < moveBack; i++) {
              sel.modify('move', 'backward', 'character');
            }
          }
        }
      } else {
        document.execCommand('insertText', false, insertion);
      }
    }
  }

  function buildSnippetItemButton(snip, isActive) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sn-item';
    btn.dataset.active = isActive ? 'true' : 'false';

    const row = document.createElement('div');
    row.className = 'sn-row';

    const name = document.createElement('span');
    name.className = 'sn-name';
    name.setAttribute('dir', 'auto');
    name.textContent = String(snip.name || '');

    const code = document.createElement('span');
    code.className = 'sn-code';
    code.setAttribute('dir', 'ltr');
    code.textContent = String(settings.prefix || '') + String(snip.shortcut || '');

    row.appendChild(name);
    row.appendChild(code);

    const preview = document.createElement('div');
    preview.className = 'sn-preview';
    preview.setAttribute('dir', 'auto');
    preview.textContent = String(snip.content || '').replace(/\s+/g, ' ');

    btn.appendChild(row);
    btn.appendChild(preview);
    return btn;
  }

  function ensureShadowUI() {
    if (popupHost && popupHost.isConnected) return;
    popupHost = document.createElement('div');
    popupHost.id = 'snippetly-shadow-host';
    popupHost.style.position = 'fixed';
    popupHost.style.zIndex = '2147483647';
    popupHost.style.top = '0';
    popupHost.style.left = '0';
    popupHost.style.pointerEvents = 'none';
    shadowRoot = popupHost.attachShadow({ mode: 'closed' });

    const style = document.createElement('style');
    style.textContent = `
      :host {
        --glass: rgba(255, 255, 255, 0.88);
        --glass-solid: #ffffff;
        --tonal: #f2f2f7;
        --active-bg: #e8f0fe;
        --border: rgba(0, 0, 0, 0.08);
        --divider: rgba(0, 0, 0, 0.06);
        --text: #1d1d1f;
        --muted: #6e6e73;
        --accent: #0071e3;
        --accent-ink: #0b57d0;
        --shadow: 0 20px 50px rgba(0, 0, 0, 0.14), 0 2px 10px rgba(0, 0, 0, 0.06);
      }
      @media (prefers-color-scheme: dark) {
        :host {
          --glass: rgba(28, 28, 30, 0.88);
          --glass-solid: #1c1c1e;
          --tonal: #2c2c2e;
          --active-bg: rgba(77, 163, 255, 0.18);
          --border: rgba(255, 255, 255, 0.12);
          --divider: rgba(255, 255, 255, 0.08);
          --text: #f5f5f7;
          --muted: #a1a1a6;
          --accent: #4da3ff;
          --accent-ink: #7cc0ff;
          --shadow: 0 24px 56px rgba(0, 0, 0, 0.52), 0 2px 12px rgba(0, 0, 0, 0.3);
        }
      }
      * {
        box-sizing: border-box;
        font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Google Sans", "Segoe UI", system-ui, sans-serif;
        -webkit-font-smoothing: antialiased;
      }
      .sn-popup {
        position: fixed;
        pointer-events: auto;
        width: 344px;
        max-height: 288px;
        overflow-y: auto;
        background: var(--glass);
        backdrop-filter: blur(22px) saturate(180%);
        -webkit-backdrop-filter: blur(22px) saturate(180%);
        color: var(--text);
        border: 1px solid var(--border);
        border-radius: 18px;
        box-shadow: var(--shadow);
        padding: 6px;
        display: none;
      }
      .sn-header {
        font-size: 11px;
        font-weight: 500;
        color: var(--muted);
        padding: 6px 10px 8px;
        border-bottom: 1px solid var(--divider);
        margin-bottom: 4px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .sn-brand { font-weight: 700; color: var(--text); letter-spacing: -0.02em; }
      .sn-item {
        display: flex;
        flex-direction: column;
        gap: 3px;
        width: 100%;
        text-align: start;
        border: 0;
        background: transparent;
        padding: 9px 11px;
        border-radius: 12px;
        cursor: pointer;
        color: var(--text);
        transition: background 140ms cubic-bezier(0.16, 1, 0.3, 1);
      }
      .sn-item:hover, .sn-item[data-active="true"] {
        background: var(--active-bg);
      }
      .sn-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
      }
      .sn-name { font-size: 13px; font-weight: 600; letter-spacing: -0.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .sn-code { font-family: ui-monospace, "SF Mono", SFMono-Regular, Consolas, monospace; font-size: 12px; color: var(--accent-ink); font-weight: 600; flex-shrink: 0; }
      .sn-preview { font-size: 11.5px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .sn-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.28);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        pointer-events: auto;
        display: none;
        align-items: flex-start;
        justify-content: center;
        padding-top: 13vh;
      }
      .sn-modal {
        width: 492px;
        max-width: 92vw;
        background: var(--glass);
        backdrop-filter: blur(28px) saturate(190%);
        -webkit-backdrop-filter: blur(28px) saturate(190%);
        color: var(--text);
        border: 1px solid var(--border);
        border-radius: 22px;
        box-shadow: var(--shadow);
        overflow: hidden;
      }
      .sn-search {
        width: 100%;
        padding: 16px 20px;
        border: 0;
        border-bottom: 1px solid var(--divider);
        font-size: 15px;
        letter-spacing: -0.01em;
        outline: none;
        background: transparent;
        color: var(--text);
      }
      .sn-search::placeholder { color: var(--muted); }
      .sn-list { max-height: 320px; overflow-y: auto; padding: 8px; }
      .sn-empty { padding: 24px 12px; text-align: center; font-size: 13px; color: var(--muted); }
    `;

    popupBox = document.createElement('div');
    popupBox.className = 'sn-popup';
    popupBox.setAttribute('role', 'listbox');

    quickModal = document.createElement('div');
    quickModal.className = 'sn-backdrop';

    shadowRoot.appendChild(style);
    shadowRoot.appendChild(popupBox);
    shadowRoot.appendChild(quickModal);
    (document.body || document.documentElement).appendChild(popupHost);
  }

  function hidePopup() {
    if (popupBox) popupBox.style.display = 'none';
    activeMatches = [];
    activeIndex = 0;
    activeTextNode = null;
  }

  function getCaretRect(el) {
    if (el.isContentEditable) {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const rect = sel.getRangeAt(0).getBoundingClientRect();
        if (rect && (rect.width > 0 || rect.height > 0 || rect.top > 0 || rect.left > 0)) {
          return rect;
        }
      }
    }
    return el.getBoundingClientRect();
  }

  function positionPopup(el) {
    const rect = getCaretRect(el);
    const left = Math.min(window.innerWidth - 344, Math.max(12, rect.left));
    const preferBelow = rect.bottom + 278 < window.innerHeight;
    const top = preferBelow
      ? Math.max(12, rect.bottom + 6)
      : Math.max(12, rect.top - 276);
    popupBox.style.left = left + 'px';
    popupBox.style.top = top + 'px';
  }

  function renderPopup() {
    ensureShadowUI();
    if (!activeMatches.length || !activeTarget) {
      hidePopup();
      return;
    }

    popupBox.replaceChildren();
    const header = document.createElement('div');
    header.className = 'sn-header';
    const brandSpan = document.createElement('span');
    brandSpan.className = 'sn-brand';
    brandSpan.textContent = 'Snippetly';
    const hintSpan = document.createElement('span');
    hintSpan.textContent = 'Tab / Enter · Esc';
    header.appendChild(brandSpan);
    header.appendChild(hintSpan);
    popupBox.appendChild(header);

    activeMatches.slice(0, 6).forEach((snip, index) => {
      const btn = buildSnippetItemButton(snip, index === activeIndex);
      btn.addEventListener('mousedown', (e) => {
        e.preventDefault();
        insertIntoTarget(
          activeTarget,
          activeRangeStart,
          activeRangeEnd,
          snip,
          '',
          activeTextNode
        );
        hidePopup();
      });
      popupBox.appendChild(btn);
    });

    positionPopup(activeTarget);
    popupBox.style.display = 'block';
  }

  function findExactMatch(textBeforeCaret) {
    const prefix = settings.prefix;
    if (!prefix) return null;

    const idx = textBeforeCaret.lastIndexOf(prefix);
    if (idx === -1 || !isSafeBoundary(textBeforeCaret, idx)) return null;

    const typed = textBeforeCaret
      .slice(idx + prefix.length)
      .replace(/[\u200B\u200C\u200D\uFEFF]/g, '');
    if (!typed || /[\s\u00A0]/.test(typed)) return null;

    const norm = (v) => (settings.caseInsensitive ? v.toLowerCase() : v);
    const exact = snippets.find((s) => norm(s.shortcut) === norm(typed));
    if (!exact) return null;

    return { snippet: exact, startIdx: idx };
  }

  function handleInput(e) {
    if (settings.paused || isDomainExcluded(location.hostname, settings.excludedDomains)) {
      hidePopup();
      return;
    }
    const el = resolveEditableTarget(e);
    if (!el) {
      hidePopup();
      return;
    }

    const state = getTextBeforeCaret(el);
    if (!state) return hidePopup();

    const keys = getTriggerKeys();
    if (keys.space && state.text.length > 1) {
      const lastChar = state.text[state.text.length - 1];
      if (lastChar === ' ' || lastChar === '\u00A0') {
        const beforeSpace = state.text.slice(0, -1);
        const exact = findExactMatch(beforeSpace);
        if (exact) {
          const trailing = settings.keepTrailingSpace ? ' ' : '';
          insertIntoTarget(
            el,
            exact.startIdx,
            state.caret,
            exact.snippet,
            trailing,
            state.textNode
          );
          hidePopup();
          return;
        }
      }
    }

    if (!settings.showInlinePopup) {
      hidePopup();
      return;
    }

    const prefix = settings.prefix;
    if (!prefix) return hidePopup();
    const idx = state.text.lastIndexOf(prefix);
    if (idx === -1 || !isSafeBoundary(state.text, idx)) {
      return hidePopup();
    }

    const query = state.text
      .slice(idx + prefix.length)
      .replace(/[\u200B\u200C\u200D\uFEFF]/g, '');
    if (/[\s\u00A0]/.test(query) || query.length > 32) {
      return hidePopup();
    }

    const q = settings.caseInsensitive ? query.toLowerCase() : query;
    const matches = snippets.filter((s) => {
      if (!q) return true;
      const sc = settings.caseInsensitive ? s.shortcut.toLowerCase() : s.shortcut;
      return sc.includes(q) || s.name.toLowerCase().includes(q.toLowerCase());
    });

    if (!matches.length) return hidePopup();

    activeTarget = el;
    activeRangeStart = idx;
    activeRangeEnd = state.caret;
    activeTextNode = state.textNode;
    activeMatches = matches;
    activeIndex = 0;
    renderPopup();
  }

  function handleKeydown(e) {
    if (settings.paused || isDomainExcluded(location.hostname, settings.excludedDomains)) return;
    const el = resolveEditableTarget(e);
    if (!el) return;

    if (popupBox && popupBox.style.display === 'block' && activeMatches.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        e.stopImmediatePropagation();
        activeIndex = (activeIndex + 1) % Math.min(activeMatches.length, 6);
        renderPopup();
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopImmediatePropagation();
        const len = Math.min(activeMatches.length, 6);
        activeIndex = (activeIndex - 1 + len) % len;
        renderPopup();
        return;
      }
      if (e.key === 'Escape') {
        hidePopup();
        return;
      }
      if (e.key === 'Tab' || e.key === 'Enter') {
        e.preventDefault();
        e.stopImmediatePropagation();
        const chosen = activeMatches[activeIndex];
        insertIntoTarget(
          el,
          activeRangeStart,
          activeRangeEnd,
          chosen,
          '',
          activeTextNode
        );
        hidePopup();
        return;
      }
    }

    const keys = getTriggerKeys();
    const isSpace = e.key === ' ' || e.code === 'Space';
    const isTab = e.key === 'Tab';
    const isEnter = e.key === 'Enter';
    const isDelimiter =
      (keys.space && isSpace) || (keys.tab && isTab) || (keys.enter && isEnter);

    if (!isDelimiter || e.ctrlKey || e.altKey || e.metaKey) return;

    const state = getTextBeforeCaret(el);
    if (!state) return;

    const exact = findExactMatch(state.text);
    if (!exact) return;

    e.preventDefault();
    e.stopImmediatePropagation();
    const trailing =
      settings.keepTrailingSpace && isSpace
        ? ' '
        : settings.keepTrailingSpace && isEnter
          ? '\n'
          : '';
    insertIntoTarget(
      el,
      exact.startIdx,
      state.caret,
      exact.snippet,
      trailing,
      state.textNode
    );
    hidePopup();
  }

  function openQuickPicker() {
    ensureShadowUI();
    const targetEl = resolveEditableTarget({ target: document.activeElement });
    const savedState = targetEl ? getTextBeforeCaret(targetEl) : null;

    quickModal.replaceChildren();
    const card = document.createElement('div');
    card.className = 'sn-modal';

    const input = document.createElement('input');
    input.className = 'sn-search';
    input.setAttribute('dir', 'auto');
    input.placeholder = 'Search Snippetly snippets (Enter to insert, Esc to close)...';

    const list = document.createElement('div');
    list.className = 'sn-list';

    let pickerIndex = 0;
    let currentMatches = [];

    function close() {
      quickModal.style.display = 'none';
      if (targetEl) targetEl.focus();
    }

    function selectSnippet(s) {
      close();
      if (targetEl && savedState) {
        insertIntoTarget(
          targetEl,
          savedState.caret,
          savedState.caret,
          s,
          '',
          savedState.textNode
        );
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(resolvePlaceholders(s.content).text);
      }
    }

    function render(filter) {
      list.replaceChildren();
      const q = (filter || '').trim().toLowerCase();
      currentMatches = snippets.filter(
        (s) =>
          !q ||
          s.name.toLowerCase().includes(q) ||
          s.shortcut.toLowerCase().includes(q) ||
          s.content.toLowerCase().includes(q)
      );
      if (pickerIndex >= currentMatches.length) pickerIndex = 0;

      if (!currentMatches.length) {
        const empty = document.createElement('div');
        empty.className = 'sn-empty';
        empty.textContent = 'No snippets match your search.';
        list.appendChild(empty);
        return;
      }

      currentMatches.forEach((s, idx) => {
        const btn = buildSnippetItemButton(s, idx === pickerIndex);
        btn.addEventListener('click', () => selectSnippet(s));
        list.appendChild(btn);
      });
    }

    input.addEventListener('input', () => {
      pickerIndex = 0;
      render(input.value);
    });
    input.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        close();
      } else if (ev.key === 'ArrowDown' && currentMatches.length) {
        ev.preventDefault();
        pickerIndex = (pickerIndex + 1) % currentMatches.length;
        render(input.value);
      } else if (ev.key === 'ArrowUp' && currentMatches.length) {
        ev.preventDefault();
        pickerIndex = (pickerIndex - 1 + currentMatches.length) % currentMatches.length;
        render(input.value);
      } else if (ev.key === 'Enter' && currentMatches[pickerIndex]) {
        ev.preventDefault();
        selectSnippet(currentMatches[pickerIndex]);
      }
    });

    quickModal.onclick = (ev) => {
      if (ev.target === quickModal) close();
    };

    card.appendChild(input);
    card.appendChild(list);
    quickModal.appendChild(card);
    quickModal.style.display = 'flex';
    render('');
    input.focus();
  }

  async function loadState() {
    if (typeof browser === 'undefined' || !browser.storage || !browser.storage.local) return;
    try {
      const data = await browser.storage.local.get(['snippets', 'settings']);
      if (Array.isArray(data.snippets) && data.snippets.length > 0) {
        snippets = data.snippets;
      }
      if (data.settings && typeof data.settings === 'object') {
        settings = { ...settings, ...data.settings };
      }
    } catch {
      // Keep baked defaults if storage is unavailable
    }
  }

  if (typeof browser !== 'undefined' && browser.storage && browser.storage.onChanged) {
    browser.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;
      if (changes.snippets && Array.isArray(changes.snippets.newValue)) {
        snippets = changes.snippets.newValue;
      }
      if (changes.settings && changes.settings.newValue) {
        settings = { ...settings, ...changes.settings.newValue };
      }
    });
  }

  if (typeof browser !== 'undefined' && browser.runtime && browser.runtime.onMessage) {
    browser.runtime.onMessage.addListener((msg, sender) => {
      if (!sender || sender.id !== browser.runtime.id) return;
      if (!msg || typeof msg.type !== 'string') return;
      if (msg.type === 'SNIPPETLY_OPEN_PICKER') {
        openQuickPicker();
      } else if (
        msg.type === 'SNIPPETLY_INSERT_SNIPPET' &&
        msg.snippet &&
        typeof msg.snippet.content === 'string'
      ) {
        const el = resolveEditableTarget({ target: document.activeElement });
        if (el) {
          const st = getTextBeforeCaret(el);
          if (st) {
            insertIntoTarget(el, st.caret, st.caret, msg.snippet, '', st.textNode);
          }
        }
      }
    });
  }

  window.addEventListener('input', handleInput, true);
  window.addEventListener('keydown', handleKeydown, true);
  window.addEventListener('blur', hidePopup, true);
  document.addEventListener(
    'mousedown',
    (e) => {
      if (popupHost && !popupHost.contains(e.target)) hidePopup();
    },
    true
  );

  loadState();
})();
