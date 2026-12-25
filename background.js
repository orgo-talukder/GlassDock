/**
 * GlassDesk — MV3 Background Service Worker
 * Registered at top-level scope so listener behavior stays reliable across worker restarts.
 */

chrome.runtime.onInstalled.addListener(() => {
  // Core settings and sample workspace initialize lazily on first New Tab load.
  // No blocking network calls, polling loops, or unused permissions run in the background.
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  // Only accept messages originating from this extension.
  if (sender.id !== chrome.runtime.id) {
    sendResponse({ ok: false, error: 'Unauthorized message sender.' });
    return false;
  }

  if (!message || typeof message !== 'object') {
    sendResponse({ ok: false, error: 'Invalid message payload.' });
    return false;
  }

  if (message.type === 'GLASSDESK_PING') {
    sendResponse({
      ok: true,
      type: 'GLASSDESK_PONG',
      timestamp: Date.now(),
    });
    return false;
  }

  if (message.type === 'GLASSDESK_GET_VERSION') {
    sendResponse({
      ok: true,
      type: 'GLASSDESK_VERSION',
      version: chrome.runtime.getManifest().version,
    });
    return false;
  }

  sendResponse({ ok: false, error: 'Unsupported message type.' });
  return false;
});
