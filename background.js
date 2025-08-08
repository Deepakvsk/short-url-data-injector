chrome.runtime.onMessage.addListener((msg, sender) => {
    if (msg.action === "openShortUrl") {
        chrome.tabs.update(sender.tab.id, { url: msg.url });
    }
});
