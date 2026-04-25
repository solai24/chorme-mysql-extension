// Background service worker for the extension
chrome.runtime.onInstalled.addListener(() => {
    console.log('MySQL Database Manager Extension Installed');
    
    // Set up initial storage if needed
    chrome.storage.local.set({ 
        apiUrl: 'http://localhost:3000/api',
        lastSync: null 
    });
});

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'getApiUrl') {
        chrome.storage.local.get(['apiUrl'], (result) => {
            sendResponse({ apiUrl: result.apiUrl });
        });
        return true; // Will respond asynchronously
    }
});