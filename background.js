chrome.runtime.onInstalled.addListener(() => {
  console.log('ViewportSnap extension installed');
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'resize') {
    chrome.windows.getCurrent((window) => {
      if (chrome.runtime.lastError) {
        sendResponse({ success: false, error: chrome.runtime.lastError.message });
        return;
      }
      
      chrome.windows.update(window.id, {
        width: request.width,
        height: request.height,
        left: request.left,
        top: request.top
      }, (updatedWindow) => {
        if (chrome.runtime.lastError) {
          sendResponse({ success: false, error: chrome.runtime.lastError.message });
        } else {
          sendResponse({ success: true, window: updatedWindow });
        }
      });
    });
    return true;
  }
});