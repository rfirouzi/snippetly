# Snippetly — Lightweight Text Snippets for Chrome, Edge & Opera (Chromium MV3)

Type short, conflict-free shortcuts (like `\intro`) anywhere on the web to instantly expand full emails, replies, and reusable phrases—just like Grammarly Snippets, with **zero accounts, zero cloud tracking, and zero external dependencies**.

Works on **Windows, macOS, and Linux** in **Google Chrome, Microsoft Edge, Opera, Brave, and Vivaldi** (Chromium 109+ MV3) with **10 built-in languages** (English, Persian/فارسی, Arabic/العربية, Russian, Chinese, German, French, Korean, Japanese, and Spanish). Also ready for Apple Safari via Xcode.

## Features

- **Zero-Conflict Triggers**: Uses an inline trigger prefix (`\`, `;`, `::`, or `,,`) with individual checkboxes for **Space**, **Tab**, and **Enter** expansion keys, plus a word-boundary guard that ignores file paths like `C:\Users\intro`.
- **Inline Autocomplete Popup**: Type `\` to browse matching snippets right at your cursor with `↑`/`↓`, `Tab`/`Enter`, or `Esc`.
- **Quick Snippet Picker**: Press `Alt+Shift+Q` anytime to search and insert snippets (rebindable natively in `chrome://extensions/shortcuts` (or `edge://extensions/shortcuts` / `opera://extensions/shortcuts`)).
- **10 Languages + RTL Support**: Instant language switcher in both the toolbar popup and manager page, with automatic Right-to-Left layout for Persian and Arabic.
- **Works Across Webmail & Editors**: Supports `<input>`, `<textarea>`, Shadow DOM inputs, and `contenteditable` editors including Gmail, Outlook Web, LinkedIn, Slack, Zendesk, and Notion.
- **Adaptive Light & Dark UI**: Automatically follows your OS/browser color scheme (`prefers-color-scheme`).

## Security & Privacy Architecture

- **100% Local & Offline**: Zero external network calls (`fetch` / `XMLHttpRequest` / `WebSocket`), zero analytics, and zero remote scripts.
- **Strict Content Security Policy**: Enforces `script-src 'self'; object-src 'self'` (Manifest V3 `extension_pages`).
- **Zero Unsafe DOM Rendering**: Built exclusively with `document.createElement` and `textContent` (zero `innerHTML` / `eval`) inside a closed Shadow DOM.
- **Sensitive Input Protection**: Automatically skips password inputs, 2FA/OTP codes, credit card / CVV fields, and any user-configured excluded domains.
- **Validated Message & Backup Handling**: Verifies extension `sender.id` on internal runtime messages and strictly sanitizes imported JSON backups (2 MB size cap, allowlist schema validation, and prototype-pollution protection).

## Quick Installation (Chrome, Edge, Opera & Brave)

One single Manifest V3 package works identically across **Google Chrome, Microsoft Edge, Opera, Brave, and Vivaldi**:

### 1. Unzip the Package
Extract `snippetly-chromium.zip` to a permanent folder on your computer (keep the folder—Chromium loads unpacked extensions from it).

### 2. Load in Your Browser (30 Seconds)
- **Google Chrome**: Open `chrome://extensions`, enable **Developer mode** (top-right), click **Load unpacked**, and select the extracted folder.
- **Microsoft Edge**: Open `edge://extensions`, enable **Developer mode** (left sidebar), click **Load unpacked**, and select the extracted folder.
- **Opera**: Open `opera://extensions`, enable **Developer mode** (top-right), click **Load unpacked**, and select the extracted folder.
- **Brave / Vivaldi**: Open `brave://extensions` (or `vivaldi://extensions`), enable **Developer mode**, and click **Load unpacked**.

### 3. Safari (macOS & iOS)
Apple Safari requires wrapping WebExtensions inside an Xcode app container rather than loading a raw folder. On a Mac with Xcode installed, run:
```bash
xcrun safari-web-extension-converter /path/to/snippetly-chromium
```
Then click **Run** in Xcode and enable **Snippetly** in **Safari → Settings → Extensions**.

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
- **Quick Picker Shortcut**: `Alt+Shift+Q` (rebind in `chrome://extensions/shortcuts` (or `edge://extensions/shortcuts` / `opera://extensions/shortcuts`))

## License

Released under the [MIT License](LICENSE). Contributions and pull requests are welcome!
