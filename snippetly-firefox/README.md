# Snippetly — Lightweight Text Snippets for Mozilla Firefox

Type short, conflict-free shortcuts (like `\intro`) anywhere on the web to instantly expand full emails, replies, and reusable phrases—just like Grammarly Snippets, with **zero accounts, zero cloud tracking, and zero external dependencies**.

Works on **Windows, macOS, and Linux** in Mozilla Firefox (109+) with **10 built-in languages** (English, Persian/فارسی, Arabic/العربية, Russian, Chinese, German, French, Korean, Japanese, and Spanish).

## Features

- **Zero-Conflict Triggers**: Uses an inline trigger prefix (`\`, `;`, `::`, or `,,`) with individual checkboxes for **Space**, **Tab**, and **Enter** expansion keys, plus a word-boundary guard that ignores file paths like `C:\Users\intro`.
- **Inline Autocomplete Popup**: Type `\` to browse matching snippets right at your cursor with `↑`/`↓`, `Tab`/`Enter`, or `Esc`.
- **Quick Snippet Picker**: Press `Alt+Shift+Q` anytime to search and insert snippets (rebindable natively in `about:addons` → Manage Extension Shortcuts).
- **10 Languages + RTL Support**: Instant language switcher in both the toolbar popup and manager page, with automatic Right-to-Left layout for Persian and Arabic.
- **Works Across Webmail & Editors**: Supports `<input>`, `<textarea>`, Shadow DOM inputs, and `contenteditable` editors including Gmail, Outlook Web, LinkedIn, Slack, Zendesk, and Notion.
- **Adaptive Light & Dark UI**: Automatically follows your OS/browser color scheme (`prefers-color-scheme`).

## Security & Privacy Architecture

- **100% Local & Offline**: Zero external network calls (`fetch` / `XMLHttpRequest` / `WebSocket`), zero analytics, and zero remote scripts.
- **Strict Content Security Policy**: Enforces `script-src 'self'; object-src 'self'; base-uri 'none'; frame-ancestors 'none';`.
- **Zero Unsafe DOM Rendering**: Built exclusively with `document.createElement` and `textContent` (zero `innerHTML` / `eval`) inside a closed Shadow DOM.
- **Sensitive Input Protection**: Automatically skips password inputs, 2FA/OTP codes, credit card / CVV fields, and any user-configured excluded domains.
- **Validated Message & Backup Handling**: Verifies extension `sender.id` on internal runtime messages and strictly sanitizes imported JSON backups (2 MB size cap, allowlist schema validation, and prototype-pollution protection).

## Quick Installation (Firefox on Windows, macOS & Linux)

### Option 1: Try Immediately (Temporary Add-on)
1. Download or clone this repository into a local folder.
2. Open Mozilla Firefox and navigate to `about:debugging#/runtime/this-firefox`.
3. Click **Load Temporary Add-on...**
4. Select `manifest.json` from the folder.
5. Open any webpage or email composer and type `\intro` followed by `Space`.

### Option 2: Permanent Installation (Mozilla-Signed `.xpi`)
Standard Firefox Release requires permanently installed add-ons to be signed by Mozilla:
1. Zip the contents of this folder (so `manifest.json` is at the root of the `.zip`).
2. Visit [addons.mozilla.org/developers/addon/submit/distribution](https://addons.mozilla.org/developers/addon/submit/distribution).
3. Choose **On your own** (free, private unlisted distribution) or **On this site** (to publish publicly for everyone).
4. Upload the `.zip` and install the signed `.xpi` that Mozilla returns.

## Dynamic Placeholders

| Placeholder | Output Example |
| :--- | :--- |
| `{cursor}` | Places your typing cursor right here after expansion |
| `{date}` | Current date formatted in your local OS/browser locale |
| `{day}` | Current day of the week in your locale |
| `{time}` | Current local time |

## Default Configuration

- **Bundled Snippets**: 12
- **Inline Trigger Prefix**: `\`
- **Quick Picker Shortcut**: `Alt+Shift+Q` (rebind in `about:addons` → Manage Extension Shortcuts)

## License

Released under the [MIT License](LICENSE). Contributions and pull requests are welcome!
