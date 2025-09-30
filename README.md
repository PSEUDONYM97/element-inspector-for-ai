# DevLens

**Element Inspector for AI** - Capture complete CSS context and layout constraints to give AI the full technical picture.

> A tool **for** AI assistance, not an AI tool. Inspect any element, copy complete context, paste to your AI - no more blind guesses.

## The Problem It Solves

**Traditional Workflow:**
- Artist: "Make this bigger"
- AI: "I made it font-size: 24px"
- Artist: "It's still the same size!"
- Reality: Element was already 24px, constrained by 400px parent container

**With Element Inspector:**
- Ctrl+Click element → Get complete visual reality + CSS state + layout context
- Copy to clipboard → Paste in AI chat with change request
- AI makes informed adjustments based on actual constraints

## Installation

### Load as Unpacked Extension (Development)

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the `devlens` folder (or wherever you cloned this repo)
5. Extension is now installed and ready

### Usage

**Default (Localhost Only):**
1. Navigate to any localhost page (`http://localhost:*` or `http://127.0.0.1:*`)
2. **Hold Ctrl** (or **Cmd** on Mac) and hover to preview element (orange dashed outline)
3. **Ctrl+Click** to inspect element (blue solid outline)
4. Popup appears with element details
5. Use verbosity dropdown (📊 Minimal / 📋 Standard / 📖 Detailed) to adjust info level
6. Click "Copy Complete State for AI"
7. Paste in your AI tool with your change request

**Optional: Enable for All Sites:**
1. Click extension icon in Chrome toolbar
2. Toggle "Work on all sites"
3. Grant permissions when prompted
4. Now works on any website (great for design inspiration!)

## What It Provides

### Visual Reality
- Actual rendered size in pixels
- Percentage of parent container used
- Exact position coordinates
- Viewport edge calculations

### CSS State
- All computed dimensions, spacing, typography
- Layout properties (display, position, overflow)
- Background and color information
- Constraints (min/max width/height)

### Layout Context
- Parent container dimensions and display type
- Flexbox settings (if applicable)
- Grid settings (if applicable)
- Z-index and positioning context

### Element Lineage (Ancestor Chain)
- Complete hierarchy up to 5 levels
- Shows display mode, position, and size for each ancestor
- Highlights overflow constraints and max-width/height limits
- Identifies which parent is constraining the element

### Iteration Hints
- Automatic suggestions for common issues
- Readability warnings (font size < 16px)
- Space usage analysis
- Positioning conflict detection

## Example Output

```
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
• Max constraints: max-width: 400px, max-height: none
• Spacing: margin: 20px, padding: 16px
• Typography: font-size: 16px, font-weight: 400
• Layout: display: block, position: relative

LAYOUT CONTEXT:
• Parent container: 1200px × 800px
• Parent display: flex
• Flexbox: row, justify: center, align: start

ITERATION HINTS:
• Uses less than 50% of available width
• Consider increasing max-width for better space usage

READY FOR AI ASSISTANCE: Paste this report with your desired changes.
```

## File Structure

```
devlens/
├── manifest.json     # Extension configuration
├── content.js        # Main functionality + getCompleteElementState()
├── popup.html        # Extension popup interface
├── popup.css         # Popup styling
├── popup.js          # Popup interactions
├── icon-*.png        # Extension icons
└── README.md         # This file
```

## Core Innovation

The `getCompleteElementState()` function provides "Complete Element Truth" - the exact visual reality, CSS state, and layout context that AI needs to make informed adjustments instead of blind guesses.

This transforms the artist workflow from static design handoffs to live HTML iteration at programmer speed.

## Next Steps (Weekend 2 & 3)

- Enhanced CSS analysis and constraint detection
- ZIP export functionality for developer handoff
- Chrome Web Store packaging
- Additional iteration hints and suggestions

## License

MIT License - Build amazing things!