// Create the context menu item when the extension is installed
chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: "copy-ad-video-link",
        title: "Copy video link",
        contexts: ["all"],
        documentUrlPatterns: ["https://www.facebook.com/ads/library/*"]
    });
});

// Listen for the context menu click
chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === "copy-ad-video-link" && tab.id) {
        // Send a message to the content script in the active tab
        chrome.tabs.sendMessage(tab.id, { action: "copyVideoLink" });
    }
});
