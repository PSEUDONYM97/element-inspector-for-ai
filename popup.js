// popup.js - Handle activation toggle

const ALL_SITE_ORIGINS = ['http://*/*', 'https://*/*'];

// Load saved state
chrome.storage.local.get(['allSitesEnabled'], (result) => {
  const toggle = document.getElementById('allSitesToggle');
  const status = document.getElementById('status');

  toggle.checked = result.allSitesEnabled || false;
  updateStatus(toggle.checked);
});

// Handle toggle changes
document.getElementById('allSitesToggle').addEventListener('change', async (e) => {
  const enabled = e.target.checked;

  if (enabled) {
    // Request optional permissions
    const granted = await chrome.permissions.request({
      origins: ALL_SITE_ORIGINS
    });

    if (granted) {
      chrome.storage.local.set({ allSitesEnabled: true });
      updateStatus(true);
      // Inject into already-open tabs, then enable the inspector.
      await notifyAllTabs(true);
    } else {
      // User denied permissions
      e.target.checked = false;
      updateStatus(false);
    }
  } else {
    chrome.storage.local.set({ allSitesEnabled: false });
    updateStatus(false);
    // Disable loaded content scripts before revoking optional hosts.
    await notifyAllTabs(false);
    chrome.permissions.remove({
      origins: ALL_SITE_ORIGINS
    });
  }
});

// Notify all tabs about enable/disable state
async function notifyAllTabs(enabled) {
  const tabs = await chrome.tabs.query({});

  for (const tab of tabs) {
    if (!tab.id || !isInspectableUrl(tab.url)) continue;

    if (enabled) {
      await ensureContentScript(tab.id);
    }

    chrome.tabs.sendMessage(tab.id, {
      type: 'toggleInspector',
      enabled: enabled
    }).catch(() => {
      // Ignore tabs that still cannot receive content scripts.
    });
  }
}

function isInspectableUrl(url = '') {
  return url.startsWith('http://') || url.startsWith('https://');
}

async function ensureContentScript(tabId) {
  try {
    await chrome.scripting.insertCSS({
      target: { tabId },
      files: ['popup.css']
    });
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ['content.js']
    });
  } catch (error) {
    // Restricted pages and already-closed tabs can fail; leave them alone.
  }
}

function updateStatus(enabled) {
  const status = document.getElementById('status');
  if (enabled) {
    status.textContent = '✓ Active on all sites';
    status.style.background = '#dbeafe';
    status.style.borderColor = '#bfdbfe';
    status.style.color = '#1e40af';
  } else {
    status.textContent = '✓ Active on localhost';
    status.style.background = '#ecfdf5';
    status.style.borderColor = '#d1fae5';
    status.style.color = '#065f46';
  }
}