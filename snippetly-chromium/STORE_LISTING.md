# Store Submission Listing — Snippetly (Chrome / Edge / Opera)

Copy and paste these pre-written fields when submitting Snippetly to Chrome Web Store, Microsoft Edge Add-ons, or Opera Add-ons.

## Add-on Name
Snippetly — Text Snippets

## Short Summary (under 250 characters)
Type short, conflict-free shortcuts (like \intro) anywhere on the web to instantly expand reusable emails and phrases. 100% offline, zero tracking, 10 languages, Light & Dark UI.

## Category
Productivity

## Tags / Keywords
text expander, snippets, productivity, email templates, shortcuts, typing, multilingual, offline, privacy

## Privacy Policy URL
https://github.com/YOUR-USERNAME/snippetly/blob/main/PRIVACY.md

## Full Description
Snippetly lets you define short triggers—like `\intro`, `\fu`, or `\meet`—and instantly expand full emails, replies, and reusable phrases anywhere you type on the web.

Key highlights:
• Zero-conflict typing triggers: Choose your prefix (`\`, `;`, `::`, or `,,`) and individually select Space, Tab, and/or Enter as expansion keys. Smart word-boundary detection avoids misfiring on file paths like `C:\Users\intro`.
• Smart placeholders: Use `{cursor}` to drop your typing cursor right into the exact spot you need, plus `{date}`, `{day}`, and `{time}`.
• Inline autocomplete & quick picker: Type `\` to preview matching snippets at your cursor, or press `Alt+Shift+Q` to search your library anywhere.
• Works across modern web editors: Supports standard inputs, textareas, Shadow DOM editors, Gmail, Outlook Web, LinkedIn, Slack, Zendesk, and Notion.
• 10 built-in languages + RTL support: English, Persian (فارسی), Arabic (العربية), Russian, Chinese, German, French, Korean, Japanese, and Spanish.
• 100% private & lightweight: Runs purely in vanilla JavaScript with zero external dependencies, zero network requests, strict Content Security Policy, and automatic skipping of password, 2FA/OTP, and credit-card fields.
• Includes 12 ready-to-use starter snippets and JSON backup/restore.

## Notes for Reviewers (Paste into the "Notes to Reviewer" box on AMO / Store)
1. No build step or obfuscation: All files in this package are plain, readable, zero-dependency vanilla JavaScript, HTML, and CSS. No third-party libraries or external scripts are bundled or loaded.
2. Zero data collection / zero network access: The extension makes no network requests (no fetch, XHR, or WebSockets) and stores all snippets strictly in local browser storage (`storage.local`).
3. Permission justification: Host permissions (`http://*/*`, `https://*/*` + `scripting`) are required solely so users can expand their own text snippets inside any webpage text field or webmail editor they visit. Password, 2FA/OTP, and credit-card fields are automatically skipped via `isSensitiveField()` in `content.js`.
4. Safe DOM handling: All UI elements are created exclusively using `document.createElement` and `textContent` (zero `innerHTML` / `eval`) inside a closed Shadow DOM.
5. Quick 10-second verification:
   - Open any webpage with a text input or textarea (or open Snippetly's Options page -> "Try It Live" box).
   - Type `\intro` and press Space (or Tab / Enter).
   - Verify it expands into the "Professional Introduction" template and positions the cursor right after "Hi ".
   - Click the toolbar icon to test search, language switching (including RTL Persian/Arabic), and quick-adding a snippet.
