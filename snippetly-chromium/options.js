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

const MAX_IMPORT_BYTES = 2 * 1024 * 1024;
const MAX_SNIPPETS = 1000;
const VALID_CATEGORIES = new Set(['Email', 'Follow-up', 'Scheduling', 'Support', 'Personal']);

const langSelect = document.getElementById('langSelect');
const subtitleText = document.getElementById('subtitleText');
const importNotice = document.getElementById('importNotice');
const triggerHeading = document.getElementById('triggerHeading');
const triggerSub = document.getElementById('triggerSub');
const customPrefixLabel = document.getElementById('customPrefixLabel');
const expansionModeLabel = document.getElementById('expansionModeLabel');
const expansionHint = document.getElementById('expansionHint');
const keySpaceCheck = document.getElementById('keySpaceCheck');
const keyTabCheck = document.getElementById('keyTabCheck');
const keyEnterCheck = document.getElementById('keyEnterCheck');
const keySpaceLabel = document.getElementById('keySpaceLabel');
const keyTabLabel = document.getElementById('keyTabLabel');
const keyEnterLabel = document.getElementById('keyEnterLabel');
const inlinePopupLabel = document.getElementById('inlinePopupLabel');
const caseLabel = document.getElementById('caseLabel');
const excludedDomainsLabel = document.getElementById('excludedDomainsLabel');
const excludedDomainsHint = document.getElementById('excludedDomainsHint');
const prefixInput = document.getElementById('prefixInput');
const formPrefixBadge = document.getElementById('formPrefixBadge');
const liveHint = document.getElementById('liveHint');
const inlinePopupCheck = document.getElementById('inlinePopupCheck');
const caseCheck = document.getElementById('caseCheck');
const domainsInput = document.getElementById('domainsInput');
const saveSettingsBtn = document.getElementById('saveSettingsBtn');
const form = document.getElementById('snippetForm');
const formHeading = document.getElementById('formHeading');
const formError = document.getElementById('formError');
const editId = document.getElementById('editId');
const nameLabel = document.getElementById('nameLabel');
const shortcutLabel = document.getElementById('shortcutLabel');
const categoryLabel = document.getElementById('categoryLabel');
const bodyLabel = document.getElementById('bodyLabel');
const nameInput = document.getElementById('nameInput');
const shortcutInput = document.getElementById('shortcutInput');
const categorySelect = document.getElementById('categorySelect');
const contentInput = document.getElementById('contentInput');
const saveSnippetBtn = document.getElementById('saveSnippetBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const savedListHeading = document.getElementById('savedListHeading');
const tableList = document.getElementById('tableList');
const filterInput = document.getElementById('filterInput');
const countLabel = document.getElementById('countLabel');
const exportBtn = document.getElementById('exportBtn');
const importBtnLabel = document.getElementById('importBtnLabel');
const importInput = document.getElementById('importInput');
const tryLiveHeading = document.getElementById('tryLiveHeading');
const liveTestArea = document.getElementById('liveTestArea');

function getTriggerKeys() {
  if (settings.triggerKeys && typeof settings.triggerKeys === 'object') {
    return {
      space: Boolean(settings.triggerKeys.space),
      tab: Boolean(settings.triggerKeys.tab),
      enter: Boolean(settings.triggerKeys.enter),
    };
  }
  return { space: true, tab: true, enter: true };
}

function sanitizeDomains(raw) {
  const list = Array.isArray(raw) ? raw : String(raw || '').split(/[\n,]/);
  const seen = new Set();
  const out = [];
  for (const item of list) {
    if (typeof item !== 'string') continue;
    const d = item
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/\/.*$/, '')
      .replace(/:\d+$/, '');
    if (!d || d.length > 253 || !/^[a-z0-9.-]+$/.test(d)) continue;
    if (!seen.has(d)) {
      seen.add(d);
      out.push(d);
      if (out.length >= 200) break;
    }
  }
  return out;
}

function populateLanguages() {
  langSelect.replaceChildren();
  (window.SNIPPETLY_LANGUAGES || []).forEach((lang) => {
    const opt = document.createElement('option');
    opt.value = lang.code;
    opt.textContent = lang.name;
    langSelect.appendChild(opt);
  });
}

function applyLocale() {
  const lang = window.snippetlyGetLang(settings.language);
  document.documentElement.lang = lang.code;
  document.documentElement.dir = lang.dir;
  langSelect.value = lang.code;
  subtitleText.textContent = lang.t.tagline;
  exportBtn.textContent = lang.t.exportJson;
  importBtnLabel.textContent = lang.t.importJson;
  triggerHeading.textContent = lang.t.triggerSettings;
  triggerSub.textContent = lang.t.triggerSub;
  customPrefixLabel.textContent = lang.t.customPrefix;
  expansionModeLabel.textContent = lang.t.expansionMode;
  expansionHint.textContent = lang.t.expansionHint;
  keySpaceLabel.textContent = lang.t.keySpace;
  keyTabLabel.textContent = lang.t.keyTab;
  keyEnterLabel.textContent = lang.t.keyEnter;
  inlinePopupLabel.textContent = lang.t.showInlinePopup;
  caseLabel.textContent = lang.t.caseInsensitive;
  excludedDomainsLabel.textContent = lang.t.excludedDomains;
  excludedDomainsHint.textContent = lang.t.excludedHint;
  domainsInput.placeholder = lang.t.excludedPlaceholder;
  saveSettingsBtn.textContent = lang.t.saveSettings;
  formHeading.textContent = editId.value ? lang.t.editTitle : lang.t.createTitle;
  nameLabel.textContent = lang.t.nameLabel;
  shortcutLabel.textContent = lang.t.shortcutLabel;
  categoryLabel.textContent = lang.t.categoryLabel;
  bodyLabel.textContent = lang.t.bodyLabel;
  saveSnippetBtn.textContent = lang.t.saveSnippet;
  cancelEditBtn.textContent = lang.t.cancelEdit;
  savedListHeading.textContent = lang.t.savedListTitle;
  filterInput.placeholder = lang.t.filterPlaceholder;
  tryLiveHeading.textContent = lang.t.tryLiveTitle;
  liveTestArea.placeholder = lang.t.tryLivePlaceholder;
}

function syncPrefixUI() {
  formPrefixBadge.textContent = settings.prefix;
  const firstShortcut = snippets[0] ? snippets[0].shortcut : 'intro';
  liveHint.textContent = settings.prefix + firstShortcut;
  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.dataset.active = btn.dataset.prefix === settings.prefix ? 'true' : 'false';
  });
}

function showNotice(message) {
  importNotice.textContent = message;
  importNotice.hidden = false;
  setTimeout(() => {
    importNotice.hidden = true;
  }, 4000);
}

function renderList() {
  const lang = window.snippetlyGetLang(settings.language);
  const q = (filterInput.value || '').trim().toLowerCase();
  const visible = snippets.filter(
    (s) =>
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.shortcut.toLowerCase().includes(q) ||
      s.content.toLowerCase().includes(q)
  );
  countLabel.textContent = String(snippets.length);
  tableList.replaceChildren();

  if (!visible.length) {
    const p = document.createElement('p');
    p.style.fontSize = '13px';
    p.style.color = 'var(--muted)';
    p.textContent = snippets.length ? lang.t.popupEmpty : 'No snippets yet.';
    tableList.appendChild(p);
    return;
  }

  visible.forEach((s) => {
    const row = document.createElement('div');
    row.className = 'item';

    const info = document.createElement('div');
    const title = document.createElement('div');

    const codeSpan = document.createElement('span');
    codeSpan.className = 'item-code';
    codeSpan.setAttribute('dir', 'ltr');
    codeSpan.textContent = settings.prefix + s.shortcut;

    const sep1 = document.createTextNode(' · ');

    const strong = document.createElement('strong');
    strong.setAttribute('dir', 'auto');
    strong.textContent = s.name;

    const metaSpan = document.createElement('span');
    metaSpan.className = 'item-meta';
    metaSpan.textContent = ' · ' + (s.category || 'Email');

    title.appendChild(codeSpan);
    title.appendChild(sep1);
    title.appendChild(strong);
    title.appendChild(metaSpan);

    const body = document.createElement('div');
    body.className = 'item-body';
    body.setAttribute('dir', 'auto');
    body.textContent = s.content;

    info.appendChild(title);
    info.appendChild(body);

    const actions = document.createElement('div');
    actions.className = 'item-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn-secondary';
    editBtn.textContent = lang.t.edit;
    editBtn.onclick = () => {
      editId.value = s.id;
      nameInput.value = s.name;
      shortcutInput.value = s.shortcut;
      categorySelect.value = s.category || 'Email';
      contentInput.value = s.content;
      formHeading.textContent = lang.t.editTitle;
      cancelEditBtn.hidden = false;
      formError.hidden = true;
      nameInput.focus();
      form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn-secondary';
    delBtn.textContent = lang.t.del;
    delBtn.onclick = async () => {
      snippets = snippets.filter((item) => item.id !== s.id);
      await browser.storage.local.set({ snippets, editedInFirefox: true });
      renderList();
      syncPrefixUI();
    };

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    row.appendChild(info);
    row.appendChild(actions);
    tableList.appendChild(row);
  });
}

async function init() {
  populateLanguages();
  try {
    const data = await browser.storage.local.get(['snippets', 'settings']);
    if (Array.isArray(data.snippets) && data.snippets.length > 0) snippets = data.snippets;
    if (data.settings && typeof data.settings === 'object') {
      settings = { ...settings, ...data.settings };
    }
  } catch {}
  const keys = getTriggerKeys();
  prefixInput.value = settings.prefix;
  keySpaceCheck.checked = keys.space;
  keyTabCheck.checked = keys.tab;
  keyEnterCheck.checked = keys.enter;
  inlinePopupCheck.checked = settings.showInlinePopup !== false;
  caseCheck.checked = settings.caseInsensitive !== false;
  domainsInput.value = (settings.excludedDomains || []).join(', ');
  applyLocale();
  syncPrefixUI();
  renderList();
}

langSelect.addEventListener('change', async () => {
  settings.language = langSelect.value;
  await browser.storage.local.set({ settings, editedInFirefox: true });
  applyLocale();
  renderList();
});

document.querySelectorAll('.preset-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    prefixInput.value = btn.dataset.prefix || '\\';
    settings.prefix = prefixInput.value;
    syncPrefixUI();
  });
});

document.querySelectorAll('.token-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const token = btn.dataset.token || '';
    const start = contentInput.selectionStart || contentInput.value.length;
    const end = contentInput.selectionEnd || contentInput.value.length;
    contentInput.value =
      contentInput.value.slice(0, start) + token + contentInput.value.slice(end);
    contentInput.focus();
    contentInput.setSelectionRange(start + token.length, start + token.length);
  });
});

saveSettingsBtn.addEventListener('click', async () => {
  const lang = window.snippetlyGetLang(settings.language);
  settings.prefix = prefixInput.value.trim().slice(0, 4) || '\\';
  settings.triggerKeys = {
    space: keySpaceCheck.checked,
    tab: keyTabCheck.checked,
    enter: keyEnterCheck.checked,
  };
  settings.showInlinePopup = inlinePopupCheck.checked;
  settings.caseInsensitive = caseCheck.checked;
  settings.excludedDomains = sanitizeDomains(domainsInput.value);
  domainsInput.value = settings.excludedDomains.join(', ');
  await browser.storage.local.set({ settings, editedInFirefox: true });
  saveSettingsBtn.textContent = lang.t.settingsSaved;
  setTimeout(() => {
    saveSettingsBtn.textContent = window.snippetlyGetLang(settings.language).t.saveSettings;
  }, 1400);
  syncPrefixUI();
  renderList();
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const lang = window.snippetlyGetLang(settings.language);
  const id = editId.value || 'snip-' + Date.now();
  const cleanShortcut = shortcutInput.value.trim().replace(/\s+/g, '').slice(0, 32);
  const duplicate = snippets.find(
    (s) => s.id !== id && s.shortcut.toLowerCase() === cleanShortcut.toLowerCase()
  );
  if (duplicate) {
    formError.textContent =
      'Shortcut "' + cleanShortcut + '" is already used by "' + duplicate.name + '".';
    formError.hidden = false;
    return;
  }
  formError.hidden = true;

  const entry = {
    id,
    name: nameInput.value.trim().slice(0, 120),
    shortcut: cleanShortcut,
    category: VALID_CATEGORIES.has(categorySelect.value) ? categorySelect.value : 'Email',
    content: contentInput.value.slice(0, 20000),
  };
  const idx = snippets.findIndex((s) => s.id === id);
  if (idx >= 0) snippets[idx] = entry;
  else snippets.unshift(entry);

  await browser.storage.local.set({ snippets, editedInFirefox: true });
  form.reset();
  editId.value = '';
  formHeading.textContent = lang.t.createTitle;
  cancelEditBtn.hidden = true;
  syncPrefixUI();
  renderList();
});

cancelEditBtn.addEventListener('click', () => {
  const lang = window.snippetlyGetLang(settings.language);
  form.reset();
  editId.value = '';
  formHeading.textContent = lang.t.createTitle;
  cancelEditBtn.hidden = true;
  formError.hidden = true;
});

filterInput.addEventListener('input', renderList);

// Built-in live test box respecting the exact selected Space / Tab / Enter checkboxes
liveTestArea.addEventListener('keydown', (e) => {
  const keys = {
    space: keySpaceCheck.checked,
    tab: keyTabCheck.checked,
    enter: keyEnterCheck.checked,
  };
  const allowed =
    (keys.space && e.key === ' ') ||
    (keys.tab && e.key === 'Tab') ||
    (keys.enter && e.key === 'Enter');
  if (!allowed) return;

  const pos = liveTestArea.selectionStart || 0;
  const before = liveTestArea.value.slice(0, pos);
  const activePrefix = prefixInput.value.trim() || settings.prefix;
  const idx = before.lastIndexOf(activePrefix);
  if (idx === -1) return;
  const typed = before.slice(idx + activePrefix.length);
  const norm = (v) => (caseCheck.checked ? v.toLowerCase() : v);
  const match = snippets.find((s) => norm(s.shortcut) === norm(typed));
  if (!match) return;

  e.preventDefault();
  const now = new Date();
  let expanded = match.content
    .replace(/\{date\}/gi, now.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }))
    .replace(/\{time\}/gi, now.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }))
    .replace(/\{day\}/gi, now.toLocaleDateString(undefined, { weekday: 'long' }));
  const cursorIdx = expanded.search(/\{cursor\}/i);
  expanded = expanded.replace(/\{cursor\}/gi, '');
  const trailing = e.key === ' ' ? ' ' : e.key === 'Enter' ? '\n' : '';
  const nextVal =
    liveTestArea.value.slice(0, idx) + expanded + trailing + liveTestArea.value.slice(pos);
  liveTestArea.value = nextVal;
  const nextCaret = cursorIdx >= 0 ? idx + cursorIdx : idx + expanded.length + trailing.length;
  liveTestArea.setSelectionRange(nextCaret, nextCaret);
});

exportBtn.addEventListener('click', () => {
  const blob = new Blob([JSON.stringify({ snippets, settings }, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'snippetly-snippets-backup.json';
  a.click();
  URL.revokeObjectURL(url);
});

importInput.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  if (file.size > MAX_IMPORT_BYTES) {
    showNotice('Import rejected: file exceeds 2 MB limit.');
    return;
  }
  try {
    const raw = await file.text();
    const parsed = JSON.parse(raw, (key, value) => {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
        return undefined;
      }
      return value;
    });
    const list = Array.isArray(parsed)
      ? parsed
      : parsed && Array.isArray(parsed.snippets)
        ? parsed.snippets
        : null;
    if (!list) {
      showNotice('Invalid JSON backup file.');
      return;
    }

    const seen = new Set();
    const sanitized = [];
    for (let i = 0; i < list.length && sanitized.length < MAX_SNIPPETS; i++) {
      const item = list[i];
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      if (typeof item.shortcut !== 'string' || typeof item.content !== 'string') continue;
      const sc = item.shortcut.trim().replace(/\s+/g, '').slice(0, 32);
      if (!sc || seen.has(sc.toLowerCase())) continue;
      seen.add(sc.toLowerCase());
      sanitized.push({
        id:
          typeof item.id === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(item.id)
            ? item.id
            : 'snip-imp-' + Date.now() + '-' + i,
        name:
          typeof item.name === 'string' && item.name.trim()
            ? item.name.trim().slice(0, 120)
            : sc,
        shortcut: sc,
        category: VALID_CATEGORIES.has(item.category) ? item.category : 'Email',
        content: item.content.slice(0, 20000),
      });
    }

    if (!sanitized.length) {
      showNotice('No valid snippets found in that JSON file.');
      return;
    }

    snippets = sanitized;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && parsed.settings && typeof parsed.settings === 'object') {
      const s = parsed.settings;
      if (typeof s.prefix === 'string' && s.prefix.trim()) {
        settings.prefix = s.prefix.trim().slice(0, 4);
      }
      if (s.triggerKeys && typeof s.triggerKeys === 'object') {
        settings.triggerKeys = {
          space: Boolean(s.triggerKeys.space),
          tab: Boolean(s.triggerKeys.tab),
          enter: Boolean(s.triggerKeys.enter),
        };
      }
      if (typeof s.showInlinePopup === 'boolean') settings.showInlinePopup = s.showInlinePopup;
      if (typeof s.caseInsensitive === 'boolean') settings.caseInsensitive = s.caseInsensitive;
      if (s.excludedDomains !== undefined) settings.excludedDomains = sanitizeDomains(s.excludedDomains);
      if (typeof s.language === 'string' && window.SNIPPETLY_I18N[s.language]) {
        settings.language = s.language;
      }
    }

    await browser.storage.local.set({ snippets, settings, editedInFirefox: true });
    await init();
    showNotice('Imported ' + sanitized.length + ' snippets safely.');
  } catch {
    showNotice('Could not parse JSON file.');
  }
});

init();
