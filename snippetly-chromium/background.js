// Snippetly — Cross-Browser Background Event Script / MV3 Service Worker
// Seeds baked snippets, injects already-open tabs on install, and forwards quick-picker commands.
if (typeof globalThis.browser === 'undefined' && typeof globalThis.chrome !== 'undefined') {
  globalThis.browser = globalThis.chrome;
}

const DEFAULT_BUILD_ID = "sn-5c46653";
const DEFAULT_SNIPPETS = [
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
const DEFAULT_SETTINGS = {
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

async function ensureSeeded() {
  const existing = await browser.storage.local.get([
    'snippets',
    'settings',
    'buildId',
    'editedInFirefox',
  ]);
  const toSet = {};

  const shouldRefreshFromPackage =
    !Array.isArray(existing.snippets) ||
    existing.snippets.length === 0 ||
    (!existing.editedInFirefox && existing.buildId !== DEFAULT_BUILD_ID);

  if (shouldRefreshFromPackage) {
    toSet.snippets = DEFAULT_SNIPPETS;
    toSet.settings = DEFAULT_SETTINGS;
    toSet.buildId = DEFAULT_BUILD_ID;
  } else if (!existing.settings) {
    toSet.settings = DEFAULT_SETTINGS;
  }

  if (Object.keys(toSet).length > 0) {
    await browser.storage.local.set(toSet);
  }
}

async function injectIntoOpenTabs() {
  try {
    const tabs = await browser.tabs.query({ url: ['http://*/*', 'https://*/*'] });
    for (const tab of tabs) {
      if (tab.id !== undefined) {
        if (browser.scripting && typeof browser.scripting.executeScript === 'function') {
          Promise.resolve(
            browser.scripting.executeScript({
              target: { tabId: tab.id, allFrames: true },
              files: ['content.js'],
            })
          ).catch(() => {
            // Skip restricted pages (chrome://, edge://, web stores, PDF viewer)
          });
        } else if (browser.tabs && typeof browser.tabs.executeScript === 'function') {
          Promise.resolve(
            browser.tabs.executeScript(tab.id, { file: 'content.js', allFrames: true })
          ).catch(() => {
            // Skip restricted pages (addons.mozilla.org, PDF viewer, etc.)
          });
        }
      }
    }
  } catch {
    // Ignore tab query errors on restricted windows
  }
}

browser.runtime.onInstalled.addListener(async () => {
  await ensureSeeded();
  await injectIntoOpenTabs();
});

browser.runtime.onStartup.addListener(() => {
  ensureSeeded();
});

browser.commands.onCommand.addListener(async (command) => {
  if (command !== 'open-snippet-picker') return;
  const tabs = await browser.tabs.query({ active: true, currentWindow: true });
  if (tabs[0] && tabs[0].id !== undefined) {
    Promise.resolve(
      browser.tabs.sendMessage(tabs[0].id, { type: 'SNIPPETLY_OPEN_PICKER' })
    ).catch(() => {
      // Ignore restricted internal browser pages
    });
  }
});

ensureSeeded();
