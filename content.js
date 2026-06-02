// DevLens - Element Inspector for AI
// Captures complete CSS context, layout constraints, and ancestor chain for AI assistance

if (!window.__devLensLoaded) {
  window.__devLensLoaded = true;

let selectedElement = null;
let hoveredElement = null;
let popup = null;
let isEnabled = true; // Default to enabled

// Listen for enable/disable messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'toggleInspector') {
    isEnabled = message.enabled;
    if (!isEnabled && popup) {
      popup.remove();
      popup = null;
      if (selectedElement) {
        selectedElement.style.outline = '';
        selectedElement = null;
      }
      if (hoveredElement) {
        hoveredElement.style.outline = '';
        hoveredElement = null;
      }
    }
    sendResponse({ success: true });
  }
  return true; // Keep message channel open for async response
});

// Check initial state from storage
chrome.storage.local.get(['allSitesEnabled'], (result) => {
  // If we're on localhost, always enabled
  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  isEnabled = isLocalhost || (result.allSitesEnabled || false);
});

// Get element's ancestry chain (up to body or 5 levels)
function getElementLineage(element) {
  const lineage = [];
  let current = element.parentElement;
  let depth = 0;
  const maxDepth = 5;

  while (current && current !== document.body && depth < maxDepth) {
    const computed = window.getComputedStyle(current);
    const rect = current.getBoundingClientRect();

    lineage.push({
      tagName: current.tagName.toLowerCase(),
      className: current.className || '(no class)',
      id: current.id || '(no id)',
      display: computed.display,
      position: computed.position,
      width: `${Math.round(rect.width)}px`,
      height: `${Math.round(rect.height)}px`,
      overflow: computed.overflow,
      flexbox: computed.display.includes('flex') ? {
        direction: computed.flexDirection,
        justify: computed.justifyContent,
        align: computed.alignItems
      } : null,
      grid: computed.display === 'grid' ? {
        columns: computed.gridTemplateColumns,
        rows: computed.gridTemplateRows
      } : null,
      constraints: {
        maxWidth: computed.maxWidth,
        maxHeight: computed.maxHeight
      }
    });

    current = current.parentElement;
    depth++;
  }

  return lineage;
}

// The revolutionary function: Complete Element State
function getCompleteElementState(element) {
  const computed = window.getComputedStyle(element);
  const rect = element.getBoundingClientRect();
  const parentElement = element.parentElement;
  const parent = parentElement ? parentElement.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };

  // Calculate space usage percentage
  const spaceUsageWidth = Math.round((rect.width / parent.width) * 100);
  const spaceUsageHeight = Math.round((rect.height / parent.height) * 100);

  // Generate iteration hints
  const hints = [];
  if (rect.width < parent.width * 0.5) {
    hints.push("Uses less than 50% of available width");
  }
  if (parseInt(computed.fontSize) < 16) {
    hints.push("Font size below readability standard (16px)");
  }
  if (computed.position === 'absolute' || computed.position === 'fixed') {
    hints.push("Positioned absolutely - may overlap other elements");
  }
  if (computed.overflow === 'hidden') {
    hints.push("Content may be clipped by overflow:hidden");
  }

  return {
    element: {
      tagName: element.tagName.toLowerCase(),
      className: element.className,
      id: element.id,
      textContent: element.textContent.slice(0, 100) + (element.textContent.length > 100 ? '...' : '')
    },
    lineage: getElementLineage(element),
    visualReality: {
      actualSize: `${Math.round(rect.width)}px × ${Math.round(rect.height)}px visible`,
      spaceUsage: `${spaceUsageWidth}% × ${spaceUsageHeight}% of parent container`,
      position: `${Math.round(rect.x)}px from left, ${Math.round(rect.y)}px from top`,
      viewport: `${Math.round(rect.x + rect.width)}px right edge, ${Math.round(rect.y + rect.height)}px bottom edge`
    },
    cssState: {
      dimensions: {
        width: computed.width,
        height: computed.height,
        minWidth: computed.minWidth,
        maxWidth: computed.maxWidth,
        minHeight: computed.minHeight,
        maxHeight: computed.maxHeight
      },
      spacing: {
        margin: computed.margin,
        padding: computed.padding
      },
      typography: {
        fontSize: computed.fontSize,
        fontFamily: computed.fontFamily,
        fontWeight: computed.fontWeight,
        lineHeight: computed.lineHeight,
        color: computed.color
      },
      background: {
        backgroundColor: computed.backgroundColor,
        backgroundImage: computed.backgroundImage
      },
      layout: {
        display: computed.display,
        position: computed.position,
        zIndex: computed.zIndex,
        overflow: computed.overflow
      }
    },
    layoutContext: {
      parentContainer: {
        width: `${Math.round(parent.width)}px`,
        height: `${Math.round(parent.height)}px`,
        display: parentElement ? window.getComputedStyle(parentElement).display : 'block'
      },
      flexbox: computed.display.includes('flex') ? {
        flexDirection: computed.flexDirection,
        justifyContent: computed.justifyContent,
        alignItems: computed.alignItems,
        flexWrap: computed.flexWrap
      } : null,
      grid: computed.display === 'grid' ? {
        gridTemplateColumns: computed.gridTemplateColumns,
        gridTemplateRows: computed.gridTemplateRows,
        gap: computed.gap
      } : null
    },
    iterationHints: hints
  };
}

// Format state for AI consumption
function formatForAI(elementState) {
  const state = elementState;

  return `ELEMENT INSPECTION REPORT
============================

ELEMENT: <${state.element.tagName}${state.element.className ? ` class="${state.element.className}"` : ''}${state.element.id ? ` id="${state.element.id}"` : ''}>
CONTENT: ${state.element.textContent}

VISUAL REALITY:
• Actual size: ${state.visualReality.actualSize}
• Space usage: ${state.visualReality.spaceUsage}
• Position: ${state.visualReality.position}
• Viewport edges: ${state.visualReality.viewport}

CSS STATE:
• Dimensions: width: ${state.cssState.dimensions.width}, height: ${state.cssState.dimensions.height}
• Min/Max: min-width: ${state.cssState.dimensions.minWidth}, max-width: ${state.cssState.dimensions.maxWidth}
• Spacing: margin: ${state.cssState.spacing.margin}, padding: ${state.cssState.spacing.padding}
• Typography:
  - font-family: ${state.cssState.typography.fontFamily}
  - font-size: ${state.cssState.typography.fontSize}
  - font-weight: ${state.cssState.typography.fontWeight}
  - line-height: ${state.cssState.typography.lineHeight}
  - color: ${state.cssState.typography.color}
• Layout: display: ${state.cssState.layout.display}, position: ${state.cssState.layout.position}, z-index: ${state.cssState.layout.zIndex}
• Background: ${state.cssState.background.backgroundColor}
• Background Image: ${state.cssState.background.backgroundImage}

LAYOUT CONTEXT:
• Parent container: ${state.layoutContext.parentContainer.width} × ${state.layoutContext.parentContainer.height}
• Parent display: ${state.layoutContext.parentContainer.display}
${state.layoutContext.flexbox ? `• Flexbox: ${state.layoutContext.flexbox.flexDirection}, justify: ${state.layoutContext.flexbox.justifyContent}, align: ${state.layoutContext.flexbox.alignItems}` : ''}
${state.layoutContext.grid ? `• Grid: columns: ${state.layoutContext.grid.gridTemplateColumns}, gap: ${state.layoutContext.grid.gap}` : ''}

ELEMENT LINEAGE (Ancestor Chain):
${state.lineage.length > 0 ? state.lineage.map((ancestor, index) => {
  const depth = index + 1;
  const indent = '  '.repeat(depth);
  let ancestorInfo = `${indent}↑ Level ${depth}: <${ancestor.tagName}${ancestor.className !== '(no class)' ? ` class="${ancestor.className}"` : ''}${ancestor.id !== '(no id)' ? ` id="${ancestor.id}"` : ''}>\n`;
  ancestorInfo += `${indent}  └─ display: ${ancestor.display}, position: ${ancestor.position}\n`;
  ancestorInfo += `${indent}  └─ size: ${ancestor.width} × ${ancestor.height}`;

  if (ancestor.constraints.maxWidth !== 'none' || ancestor.constraints.maxHeight !== 'none') {
    ancestorInfo += `\n${indent}  └─ constraints: max-width: ${ancestor.constraints.maxWidth}, max-height: ${ancestor.constraints.maxHeight}`;
  }

  if (ancestor.overflow !== 'visible') {
    ancestorInfo += `\n${indent}  └─ overflow: ${ancestor.overflow} ⚠️`;
  }

  if (ancestor.flexbox) {
    ancestorInfo += `\n${indent}  └─ flexbox: ${ancestor.flexbox.direction}, justify: ${ancestor.flexbox.justify}, align: ${ancestor.flexbox.align}`;
  }

  if (ancestor.grid) {
    ancestorInfo += `\n${indent}  └─ grid: ${ancestor.grid.columns}`;
  }

  return ancestorInfo;
}).join('\n') : '  (no significant ancestors or element is top-level)'}

ITERATION HINTS:
${state.iterationHints.map(hint => `• ${hint}`).join('\n')}

READY FOR AI ASSISTANCE: Paste this report with your desired changes.`;
}

// Create popup UI with verbosity control
function createPopup(elementState) {
  if (popup) {
    popup.remove();
  }

  // Get verbosity level from storage (default: minimal)
  chrome.storage.local.get(['verbosityLevel'], (result) => {
    const verbosity = result.verbosityLevel || 'minimal';

    popup = document.createElement('div');
    popup.id = 'devlens-inspector-popup';

    // Build content based on verbosity
    const verbosityLabel = verbosity === 'minimal' ? '📊 Minimal' : verbosity === 'standard' ? '📋 Standard' : '📖 Detailed';

    let contentHTML = `
      <div class="devlens-inspector-header">
        <h3>Element Inspector</h3>
        <div class="devlens-inspector-controls">
          <div class="devlens-verbosity-dropdown">
            <button class="devlens-verbosity-button" id="devlens-inspector-verbosity">
              ${verbosityLabel}
            </button>
            <div class="devlens-verbosity-menu" id="devlens-verbosity-menu" style="display: none;">
              <div class="devlens-verbosity-option ${verbosity === 'minimal' ? 'active' : ''}" data-value="minimal">📊 Minimal</div>
              <div class="devlens-verbosity-option ${verbosity === 'standard' ? 'active' : ''}" data-value="standard">📋 Standard</div>
              <div class="devlens-verbosity-option ${verbosity === 'detailed' ? 'active' : ''}" data-value="detailed">📖 Detailed</div>
            </div>
          </div>
          <button id="devlens-inspector-close">×</button>
        </div>
      </div>
      <div class="devlens-inspector-content">
    `;

    // MINIMAL: Just element type, size, and hints
    if (verbosity === 'minimal') {
      contentHTML += `
        <div class="devlens-inspector-section">
          <strong>&lt;${elementState.element.tagName}&gt;</strong>
          ${elementState.element.className ? `<span class="text-muted">.${elementState.element.className.split(' ')[0]}</span>` : ''}
        </div>
        <div class="devlens-inspector-section">
          <strong>Size:</strong> ${elementState.visualReality.actualSize}
        </div>
        ${elementState.iterationHints.length > 0 ? `
        <div class="devlens-inspector-section devlens-inspector-hints">
          <strong>⚡ Hints:</strong><br>
          ${elementState.iterationHints.map(hint => `• ${hint}`).join('<br>')}
        </div>
        ` : ''}
      `;
    }

    // STANDARD: Element, visual reality, key CSS, hints
    else if (verbosity === 'standard') {
      contentHTML += `
        <div class="devlens-inspector-section">
          <strong>Element:</strong> &lt;${elementState.element.tagName}${elementState.element.className ? ` class="${elementState.element.className.split(' ').slice(0, 2).join(' ')}"` : ''}&gt;
        </div>
        <div class="devlens-inspector-section">
          <strong>Visual Reality:</strong>
          <div>${elementState.visualReality.actualSize}</div>
          <div>${elementState.visualReality.spaceUsage}</div>
        </div>
        <div class="devlens-inspector-section">
          <strong>Key CSS:</strong>
          <div>display: ${elementState.cssState.layout.display}</div>
          <div>font-size: ${elementState.cssState.typography.fontSize}</div>
          <div>color: ${elementState.cssState.typography.color}</div>
        </div>
        ${elementState.lineage.length > 0 ? `
        <div class="devlens-inspector-section">
          <strong>Parent:</strong> &lt;${elementState.lineage[0].tagName}&gt; (${elementState.lineage[0].display})
        </div>
        ` : ''}
        ${elementState.iterationHints.length > 0 ? `
        <div class="devlens-inspector-section devlens-inspector-hints">
          <strong>⚡ Hints:</strong>
          ${elementState.iterationHints.map(hint => `<div>• ${hint}</div>`).join('')}
        </div>
        ` : ''}
      `;
    }

    // DETAILED: Everything including lineage
    else if (verbosity === 'detailed') {
      contentHTML += `
        <div class="devlens-inspector-section">
          <strong>Element:</strong> &lt;${elementState.element.tagName}${elementState.element.className ? ` class="${elementState.element.className}"` : ''}${elementState.element.id ? ` id="${elementState.element.id}"` : ''}&gt;
        </div>
        <div class="devlens-inspector-section">
          <strong>Visual Reality:</strong>
          <div>${elementState.visualReality.actualSize}</div>
          <div>${elementState.visualReality.spaceUsage}</div>
          <div>Position: ${elementState.visualReality.position}</div>
        </div>
        <div class="devlens-inspector-section">
          <strong>Typography:</strong>
          <div>${elementState.cssState.typography.fontFamily.split(',')[0]}, ${elementState.cssState.typography.fontSize}, weight ${elementState.cssState.typography.fontWeight}</div>
          <div>color: ${elementState.cssState.typography.color}</div>
        </div>
        <div class="devlens-inspector-section">
          <strong>Layout:</strong>
          <div>display: ${elementState.cssState.layout.display}, position: ${elementState.cssState.layout.position}</div>
          ${elementState.cssState.spacing.margin !== '0px' ? `<div>margin: ${elementState.cssState.spacing.margin}</div>` : ''}
          ${elementState.cssState.spacing.padding !== '0px' ? `<div>padding: ${elementState.cssState.spacing.padding}</div>` : ''}
        </div>
        ${elementState.lineage.length > 0 ? `
        <div class="devlens-inspector-section">
          <strong>Lineage:</strong>
          ${elementState.lineage.slice(0, 3).map((ancestor, i) =>
            `<div>↑ ${i + 1}. &lt;${ancestor.tagName}&gt; ${ancestor.display}${ancestor.overflow !== 'visible' ? ' ⚠️ overflow' : ''}</div>`
          ).join('')}
        </div>
        ` : ''}
        ${elementState.iterationHints.length > 0 ? `
        <div class="devlens-inspector-section devlens-inspector-hints">
          <strong>⚡ Iteration Hints:</strong>
          ${elementState.iterationHints.map(hint => `<div>• ${hint}</div>`).join('')}
        </div>
        ` : ''}
      `;
    }

    contentHTML += `
      </div>
      <div class="devlens-inspector-actions">
        <button id="devlens-inspector-copy">Copy Complete State for AI</button>
      </div>
    `;

    popup.innerHTML = contentHTML;
    document.body.appendChild(popup);

    // Smart positioning to keep popup within viewport
    const rect = selectedElement.getBoundingClientRect();
    const popupWidth = 340;
    const popupHeight = 480;
    const padding = 20;

    // Calculate optimal position
    let left = rect.right + padding;
    let top = rect.top;

    // If popup would go off right edge, position it to the left of element
    if (left + popupWidth > window.innerWidth) {
      left = rect.left - popupWidth - padding;
    }

    // If still off screen (element too wide), position at right edge
    if (left < 0) {
      left = Math.max(padding, window.innerWidth - popupWidth - padding);
    }

    // Keep popup within vertical viewport - prioritize staying on screen
    if (top + popupHeight > window.innerHeight) {
      top = Math.max(padding, window.innerHeight - popupHeight - padding);
    }

    // Ensure minimum distance from top
    if (top < padding) {
      top = padding;
    }

    // Apply scroll offset for fixed positioning
    popup.style.left = left + 'px';
    popup.style.top = (top + window.scrollY) + 'px';

    // Event listeners
    document.getElementById('devlens-inspector-close').addEventListener('click', () => {
      popup.remove();
      popup = null;
      if (selectedElement) {
        selectedElement.style.outline = '';
        selectedElement = null;
      }
    });

    // Custom dropdown toggle
    const verbosityButton = document.getElementById('devlens-inspector-verbosity');
    const verbosityMenu = document.getElementById('devlens-verbosity-menu');

    verbosityButton.addEventListener('click', (e) => {
      e.stopPropagation();
      const isVisible = verbosityMenu.style.display === 'block';
      verbosityMenu.style.display = isVisible ? 'none' : 'block';
    });

    // Click outside to close
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.devlens-verbosity-dropdown')) {
        verbosityMenu.style.display = 'none';
      }
    });

    // Option selection
    document.querySelectorAll('.devlens-verbosity-option').forEach(option => {
      option.addEventListener('click', (e) => {
        const newVerbosity = e.target.dataset.value;
        chrome.storage.local.set({ verbosityLevel: newVerbosity });
        verbosityMenu.style.display = 'none';
        // Recreate popup with new verbosity
        createPopup(elementState);
      });
    });

    document.getElementById('devlens-inspector-copy').addEventListener('click', () => {
      const formattedText = formatForAI(elementState);
      navigator.clipboard.writeText(formattedText).then(() => {
        const button = document.getElementById('devlens-inspector-copy');
        const originalText = button.textContent;
        button.textContent = 'Copied! ✓';
        button.style.backgroundColor = '#10b981';
        setTimeout(() => {
          button.textContent = originalText;
          button.style.backgroundColor = '';
        }, 2000);
      });
    });
  });
}

// Hover preview - shows what will be selected
document.addEventListener('mousemove', (e) => {
  if (!isEnabled) return;

  // Only show hover if Ctrl is held
  if (e.ctrlKey || e.metaKey) {
    // Clear previous hover
    if (hoveredElement && hoveredElement !== selectedElement) {
      hoveredElement.style.outline = '';
    }

    hoveredElement = e.target;

    // Don't override selected element outline
    if (hoveredElement !== selectedElement) {
      hoveredElement.style.outline = '2px dashed #f59e0b'; // Orange dashed for hover
    }
  } else {
    // Clear hover when Ctrl released
    if (hoveredElement && hoveredElement !== selectedElement) {
      hoveredElement.style.outline = '';
      hoveredElement = null;
    }
  }
}, true);

// Main event listener for Ctrl+Click
// Use capture phase to intercept before other handlers
document.addEventListener('click', (e) => {
  if ((e.ctrlKey || e.metaKey) && isEnabled) {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation(); // Stop ALL other click handlers

    // Clear previous selection
    if (selectedElement) {
      selectedElement.style.outline = '';
    }

    // Clear hover outline
    if (hoveredElement) {
      hoveredElement.style.outline = '';
    }

    selectedElement = e.target;
    // Thicker, more visible outline for selected element
    selectedElement.style.outline = '3px solid #3b82f6';
    selectedElement.style.outlineOffset = '2px';

    const elementState = getCompleteElementState(selectedElement);
    createPopup(elementState);
  }
}, true); // Use capture phase

// Initialize
console.log('DevLens loaded. Hold Ctrl and hover to preview, Ctrl+Click to inspect.');
}