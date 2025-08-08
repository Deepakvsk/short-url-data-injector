// Characters order: 0-9 then a-z
const CHAR_SET = [..."0123456789abcdefghijklmnopqrstuvwxyz"];
let savedShortUrl = "";
let currentUrl = "";

// Create floating panel
let panel = document.createElement('div');
panel.id = "rollPanel";
panel.innerHTML = `
  <button class="ext_btn" id="minimizeBtn">Close</button>
  <h4 style="margin:5px 0;">URL Panel</h4>
  <input type="text" id="shortUrl" placeholder="Short URL">
 <button class="ext_btn" id="openBtn">Open</button> 
  <button class="ext_btn" id="saveBtn">Save URL</button>
  <div class="btn_group">
  <button class="inc_btn ext_btn" id="incBtn">Increment</button>
  <button class="dec_btn ext_btn" id="decBtn">Decrement</button>
  </div>
`;
document.body.appendChild(panel);

// Style isolation
let style = document.createElement('style');
style.textContent = `
  #rollPanel {
      position: fixed;
      top: 20px;
      right: 20px;
      background: white;
      padding: 10px;
      border: 1px solid #ccc;
      z-index: 999999;
      width: 220px;
      font-family: Arial, sans-serif;
      box-shadow: 0px 0px 10px rgba(0,0,0,0.2);
      border-radius: 8px;
  }
  #rollPanel input {
      width: 100%;
      margin: 5px 0;
      padding: 5px;
      border: 1px solid #ccc;
      border-radius: 4px;
  }
  #rollPanel .ext_btn {
      width: 100%;
      margin: 3px 0;
      padding: 6px;
      background: #007bff;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
  }
  #rollPanel .ext_btn:hover {
      background: #0056b3;
  }
`;
document.head.appendChild(style);

// Elements
let shortUrlInput = panel.querySelector('#shortUrl');

// Load saved URL
chrome.storage.local.get(['shortUrl', 'currentUrl'], (data) => {
    if (data.shortUrl) savedShortUrl = data.shortUrl;
    if (data.currentUrl) currentUrl = data.currentUrl;
    else currentUrl = savedShortUrl;

    if (currentUrl) shortUrlInput.value = currentUrl;
});

// Save URL button
panel.querySelector('#saveBtn').addEventListener('click', () => {
    savedShortUrl = shortUrlInput.value.trim();
    currentUrl = savedShortUrl;
    chrome.storage.local.set({ shortUrl: savedShortUrl, currentUrl: currentUrl }, () => {
        alert("URL saved!");
    });

    openButton();
});

// Open URL button
panel.querySelector('#openBtn').addEventListener('click', () => {
    openButton();
});


function openButton (){
if (!currentUrl) currentUrl = savedShortUrl;
    shortUrlInput.value = currentUrl; // Always show updated in box
    chrome.runtime.sendMessage({ action: "openShortUrl", url: currentUrl });
}

// Increment last char
panel.querySelector('#incBtn').addEventListener('click', () => {
    if (!savedShortUrl) return;

    let lastChar = currentUrl.slice(-1);
    let idx = CHAR_SET.indexOf(lastChar.toLowerCase());
    if (idx === -1) idx = 0;
    else idx = (idx + 1) % CHAR_SET.length;

    let newChar = CHAR_SET[idx];
    currentUrl = savedShortUrl.slice(0, -1) + newChar;

    chrome.storage.local.set({ currentUrl: currentUrl });
    shortUrlInput.value = currentUrl; // Update textbox
    chrome.runtime.sendMessage({ action: "openShortUrl", url: currentUrl });

    if (idx === CHAR_SET.length - 1) {
        alert("Done! Sequence reached the end.");
    }
});

// Decrement last char
panel.querySelector('#decBtn').addEventListener('click', () => {
    if (!savedShortUrl) return;

    let lastChar = currentUrl.slice(-1);
    let idx = CHAR_SET.indexOf(lastChar.toLowerCase());
    if (idx === -1) idx = 0;
    else idx = (idx - 1 + CHAR_SET.length) % CHAR_SET.length;

    let newChar = CHAR_SET[idx];
    currentUrl = savedShortUrl.slice(0, -1) + newChar;

    chrome.storage.local.set({ currentUrl: currentUrl });
    shortUrlInput.value = currentUrl; // Update textbox
    chrome.runtime.sendMessage({ action: "openShortUrl", url: currentUrl });
});

// Minimize panel
panel.querySelector('#minimizeBtn').addEventListener('click', () => {
    let elements = panel.querySelectorAll('input, button:not(#minimizeBtn), h4');
    elements.forEach(el => {
        el.style.display = (el.style.display === "none") ? "" : "none";
    });
});
