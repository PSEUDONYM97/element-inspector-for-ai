# DevLens

DevLens is a Chrome extension for capturing the actual rendered state of a web element so you can paste useful context into an AI coding/design session.

It is a tool **for** AI assistance, not an AI model. Ctrl/Cmd-click an element, copy the complete layout/CSS report, and give your assistant the real constraints instead of vibes.

## Why it exists

Typical iteration loop:

- Human: “Make this bigger.”
- AI: “I set `font-size: 24px`.”
- Human: “It still looks the same.”
- Reality: the element was already 24px and constrained by a 400px parent.

DevLens captures the rendered element, parent constraints, computed CSS, and ancestor chain so the next edit is based on what the browser is actually doing.

## Features

- Ctrl-click / Cmd-click element inspection.
- Hover preview outline while modifier key is held.
- Copyable AI-ready report.
- Computed dimensions, spacing, typography, layout, background, and viewport data.
- Ancestor chain with overflow, flex/grid, and max-size constraints.
- Minimal, standard, and detailed verbosity modes.
- Localhost by default, with optional all-sites access.

## Permissions model

DevLens is intentionally conservative by default:

- `localhost` and `127.0.0.1` are enabled automatically through required host permissions.
- All other `http`/`https` sites require the user to toggle **Work on all sites** and grant optional host permissions.
- When all-sites mode is enabled, DevLens dynamically injects the content script into open inspectable tabs using Chrome's `scripting` API.
- When all-sites mode is disabled, DevLens tells loaded tabs to shut off and revokes the optional host permissions.

Chrome-restricted pages like `chrome://extensions`, the Web Store, and some browser internals cannot be inspected.

## Install locally

1. Clone or download this repository.
2. Open Chrome and go to `chrome://extensions/`.
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select this repository folder.

## Usage

### Localhost/default mode

1. Open a local page such as `http://localhost:3000` or `http://127.0.0.1:5173`.
2. Hold **Ctrl** on Windows/Linux or **Cmd** on macOS.
3. Hover to preview the target element.
4. Ctrl/Cmd-click to inspect.
5. Choose verbosity level.
6. Click **Copy Complete State for AI**.
7. Paste the report into your AI assistant with the requested change.

### All-sites mode

1. Click the DevLens toolbar icon.
2. Toggle **Work on all sites**.
3. Grant Chrome's requested site permissions.
4. Use the same Ctrl/Cmd-click workflow on normal `http`/`https` pages.

## Example output

```text
ELEMENT INSPECTION REPORT
============================

ELEMENT: <div class="content-section">
CONTENT: Welcome to our platform...

VISUAL REALITY:
• Actual size: 400px × 200px visible
• Space usage: 33% × 25% of parent container
• Position: 100px from left, 50px from top

CSS STATE:
• Dimensions: width: auto, height: auto
• Min/Max: min-width: 0px, max-width: 400px
• Spacing: margin: 20px, padding: 16px
• Typography: font-size: 16px, font-weight: 400
• Layout: display: block, position: relative

LAYOUT CONTEXT:
• Parent container: 1200px × 800px
• Parent display: flex

ITERATION HINTS:
• Uses less than 50% of available width
• Consider increasing max-width for better space usage
```

## Repository layout

```text
.
├── manifest.json     # Chrome extension manifest
├── content.js        # Element inspection and report generation
├── popup.html        # Toolbar popup UI
├── popup.css         # Popup and overlay styles
├── popup.js          # Permission toggle + dynamic injection
├── icon-*.png        # Extension icons
└── README.md
```

## Development notes

- This is a plain Chrome Manifest V3 extension; no build step is required.
- After editing files, reload the unpacked extension from `chrome://extensions/`.
- Keep required host permissions narrow. Use optional permissions for all-sites behavior.

## License

MIT — see [LICENSE](LICENSE).
