// popup.js - Handle activation toggle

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
      origins: ['http://*/*', 'https://*/*']
    });

    if (granted) {
      chrome.storage.local.set({ allSitesEnabled: true });
      updateStatus(true);
      // Notify all tabs to enable
      notifyAllTabs(true);
    } else {
      // User denied permissions
      e.target.checked = false;
      updateStatus(false);
    }
  } else {
    // Revoke optional permissions
    chrome.permissions.remove({
      origins: ['http://*/*', 'https://*/*']
    });
    chrome.storage.local.set({ allSitesEnabled: false });
    updateStatus(false);
    // Notify all tabs to disable
    notifyAllTabs(false);
  }
});

// Notify all tabs about enable/disable state
async function notifyAllTabs(enabled) {
  const tabs = await chrome.tabs.query({});
  tabs.forEach(tab => {
    chrome.tabs.sendMessage(tab.id, {
      type: 'toggleInspector',
      enabled: enabled
    }).catch(() => {
      // Ignore errors for tabs without content script
    });
  });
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