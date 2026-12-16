# Privacy Policy — Snippetly

**Effective Date:** 2026-12-16
**Maintainer:** Rasoul Firouzi
**Project Homepage:** https://github.com/rfirouzi/snippetly

## Summary

**Snippetly collects zero personal data.** All snippets, shortcuts, language preferences, and settings stay 100% locally on your device inside your browser's built-in `storage.local` storage.

## What Snippetly Does NOT Do

- **No network requests:** Snippetly contains zero `fetch`, `XMLHttpRequest`, or `WebSocket` calls and never transmits your keystrokes, snippets, or browsing history anywhere.
- **No analytics or tracking:** Zero telemetry, zero cookies, zero third-party SDKs, and zero remote scripts.
- **No account required:** Works completely offline right after installation.

## Why Broad Website Access Is Requested

Snippetly needs permission to run its local content script on websites (`<all_urls>` in Firefox / `http://*/*` and `https://*/*` in Chromium) solely so your shortcuts (such as `\intro`) can expand inside the text fields and email composers you choose to type in (such as Gmail, Outlook Web, LinkedIn, Slack, or Zendesk).

To protect sensitive information, Snippetly **automatically disables itself** on:
- Password fields (`type="password"`, `current-password`, `new-password`)
- One-time passcodes / 2FA fields (`one-time-code`, OTP/MFA inputs)
- Payment card & CVV inputs (`cc-number`, `cc-csc`, `cc-exp`)
- Any domain you add to your **Excluded Domains** list

## Your Data & Control

- **Export / Backup:** You can export your snippets as a local JSON file anytime from Snippetly's manager page.
- **Deletion:** Removing the Snippetly extension from your browser immediately deletes all locally stored snippets and settings.

## Contact

Questions or security reports can be opened via the project repository at https://github.com/rfirouzi/snippetly.
