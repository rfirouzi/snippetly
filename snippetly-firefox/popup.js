if (typeof globalThis.browser === 'undefined' && typeof globalThis.chrome !== 'undefined') {
  globalThis.browser = globalThis.chrome;
}

const listEl = document.getElementById('snippetList');
const searchEl = document.getElementById('searchInput');
const categoryBar = document.getElementById('categoryBar');
const langSelect = document.getElementById('langSelect');
const pauseBtn = document.getElementById('togglePause');
const optionsBtn = document.getElementById('openOptions');
const statusEl = document.getElementById('statusText');
const footerHint = document.getElementById('footerHint');
const quickAddToggle = document.getElementById('quickAddToggle');
const quickAddForm = document.getElementById('quickAddForm');
const qaName = document.getElementById('qaName');
const qaPrefix = document.getElementById('qaPrefix');
const qaShortcut = document.getElementById('qaShortcut');
const qaContent = document.getElementById('qaContent');
const qaError = document.getElementById('qaError');
const qaCancel = document.getElementById('qaCancel');

const CATEGORIES = [
  { id: 'All', key: 'catAll' },
  { id: 'Email', key: 'catEmail' },
  { id: 'Follow-up', key: 'catFollowup' },
  { id: 'Scheduling', key: 'catScheduling' },
  { id: 'Support', key: 'catSupport' },
  { id: 'Personal', key: 'catPersonal' },
];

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
let activeCategory = 'All';
let selectedIndex = 0;
let currentFiltered = [];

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
  quickAddToggle.textContent = lang.t.popupNew;
  pauseBtn.textContent = settings.paused ? lang.t.popupResume : lang.t.popupPause;
  optionsBtn.textContent = lang.t.popupManage;
  searchEl.placeholder = lang.t.popupSearch;
  footerHint.textContent = lang.t.popupHint;
  statusEl.textContent = settings.paused
    ? lang.t.popupPaused
    : snippets.length + ' · ' + settings.prefix;
}

function renderCategories() {
  const lang = window.snippetlyGetLang(settings.language);
  categoryBar.replaceChildren();
  CATEGORIES.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('role', 'tab');
    btn.className = 'cat-btn';
    btn.setAttribute('aria-selected', cat.id === activeCategory ? 'true' : 'false');
    btn.textContent = lang.t[cat.key] || cat.id;
    btn.addEventListener('click', () => {
      activeCategory = cat.id;
      selectedIndex = 0;
      renderCategories();
      render();
    });
    categoryBar.appendChild(btn);
  });
}

async function activateSnippet(snip) {
  try {
    await navigator.clipboard.writeText(String(snip.content || '').replace(/\{cursor\}/gi, ''));
  } catch {}
  statusEl.textContent = '✓ ' + snip.name;
  const tabs = await browser.tabs.query({ active: true, currentWindow: true });
  if (tabs[0] && tabs[0].id !== undefined) {
    browser.tabs
      .sendMessage(tabs[0].id, { type: 'SNIPPETLY_INSERT_SNIPPET', snippet: snip })
      .catch(() => {});
  }
}

function render() {
  const lang = window.snippetlyGetLang(settings.language);
  const q = searchEl.value.trim().toLowerCase();
  currentFiltered = snippets.filter((s) => {
    const catOk = activeCategory === 'All' || (s.category || 'Email') === activeCategory;
    const textOk =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.shortcut.toLowerCase().includes(q) ||
      s.content.toLowerCase().includes(q);
    return catOk && textOk;
  });

  if (selectedIndex >= currentFiltered.length) selectedIndex = 0;

  listEl.replaceChildren();
  if (!currentFiltered.length) {
    const empty = document.createElement('div');
    empty.className = 'empty';
    empty.textContent = lang.t.popupEmpty;
    listEl.appendChild(empty);
    return;
  }

  currentFiltered.forEach((snip, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'row';
    btn.dataset.active = idx === selectedIndex ? 'true' : 'false';

    const head = document.createElement('div');
    head.className = 'row-head';
    const title = document.createElement('span');
    title.className = 'row-title';
    title.setAttribute('dir', 'auto');
    title.textContent = snip.name;
    const trig = document.createElement('span');
    trig.className = 'row-trigger';
    trig.setAttribute('dir', 'ltr');
    trig.textContent = settings.prefix + snip.shortcut;
    head.appendChild(title);
    head.appendChild(trig);

    const body = document.createElement('div');
    body.className = 'row-body';
    body.setAttribute('dir', 'auto');
    body.textContent = snip.content.replace(/\s+/g, ' ');

    btn.appendChild(head);
    btn.appendChild(body);
    btn.addEventListener('click', () => activateSnippet(snip));
    listEl.appendChild(btn);
  });
}

async function init() {
  populateLanguages();
  // Render baked snippets synchronously on frame 1 so Firefox measures full popup dimensions immediately
  qaPrefix.textContent = settings.prefix;
  applyLocale();
  renderCategories();
  render();

  try {
    const data = await browser.storage.local.get(['snippets', 'settings']);
    if (Array.isArray(data.snippets) && data.snippets.length > 0) snippets = data.snippets;
    if (data.settings && typeof data.settings === 'object') {
      settings = { ...settings, ...data.settings };
    }
    qaPrefix.textContent = settings.prefix;
    applyLocale();
    renderCategories();
    render();
  } catch {}
}

langSelect.addEventListener('change', async () => {
  settings.language = langSelect.value;
  await browser.storage.local.set({ settings, editedInFirefox: true });
  applyLocale();
  renderCategories();
  render();
});

quickAddToggle.addEventListener('click', () => {
  quickAddForm.hidden = !quickAddForm.hidden;
  qaError.textContent = '';
  if (!quickAddForm.hidden) qaName.focus();
});

qaCancel.addEventListener('click', () => {
  quickAddForm.reset();
  quickAddForm.hidden = true;
  qaError.textContent = '';
});

quickAddForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const shortcut = qaShortcut.value.trim().replace(/\s+/g, '');
  if (!shortcut) {
    qaError.textContent = 'Shortcut is required.';
    return;
  }
  if (snippets.some((s) => s.shortcut.toLowerCase() === shortcut.toLowerCase())) {
    qaError.textContent = 'Shortcut already exists.';
    return;
  }
  snippets.unshift({
    id: 'snip-' + Date.now(),
    name: qaName.value.trim(),
    shortcut,
    category: activeCategory === 'All' ? 'Email' : activeCategory,
    content: qaContent.value,
  });
  await browser.storage.local.set({ snippets, editedInFirefox: true });
  quickAddForm.reset();
  quickAddForm.hidden = true;
  qaError.textContent = '';
  applyLocale();
  render();
});

pauseBtn.addEventListener('click', async () => {
  settings.paused = !settings.paused;
  await browser.storage.local.set({ settings, editedInFirefox: true });
  applyLocale();
});

optionsBtn.addEventListener('click', () => browser.runtime.openOptionsPage());

searchEl.addEventListener('input', () => {
  selectedIndex = 0;
  render();
});

searchEl.addEventListener('keydown', (e) => {
  if (!currentFiltered.length) return;
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    selectedIndex = (selectedIndex + 1) % currentFiltered.length;
    render();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    selectedIndex = (selectedIndex - 1 + currentFiltered.length) % currentFiltered.length;
    render();
  } else if (e.key === 'Enter') {
    e.preventDefault();
    activateSnippet(currentFiltered[selectedIndex]);
  }
});

init();
