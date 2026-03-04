let currentState = {
  state: "IDLE", // IDLE, SCANNING, SAFE, MALICIOUS
  filename: null,
  downloadId: null
};

// Push updates to the popup if it's open
function updatePopup() {
  chrome.runtime.sendMessage({ type: "STATUS_UPDATE", data: currentState }).catch(() => {
    // Popup might not be open, which is fine
  });
}

// Listen for popup requesting current state
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === "GET_STATUS") {
    sendResponse(currentState);
  }
});

let scanningIds = new Set();

chrome.downloads.onCreated.addListener(function (downloadItem) {
  // If Chrome hasn't determined the filename yet (like from Google Drive), we wait.
  if (!downloadItem.filename || downloadItem.filename === "") {
    return;
  }
  startScan(downloadItem);
});

// Used to catch the download once Chrome actually figures out its filename
chrome.downloads.onChanged.addListener(function (delta) {
  if (delta.filename && delta.filename.current) {
    chrome.downloads.search({ id: delta.id }, function (results) {
      if (results.length > 0) {
        startScan(results[0]);
      }
    });
  }
});

function startScan(downloadItem) {
  if (scanningIds.has(downloadItem.id)) return;
  scanningIds.add(downloadItem.id);

  // Clean the filename so it's just the name, not a full system path
  let cleanFilename = downloadItem.filename;
  if (cleanFilename.includes("\\")) {
    cleanFilename = cleanFilename.substring(cleanFilename.lastIndexOf("\\") + 1);
  }
  if (cleanFilename.includes("/")) {
    cleanFilename = cleanFilename.substring(cleanFilename.lastIndexOf("/") + 1);
  }

  // Failsafe: if it's still somehow empty, don't scan
  if (!cleanFilename) return;

  // Update state immediately
  currentState = {
    state: "SCANNING",
    filename: cleanFilename,
    downloadId: downloadItem.id
  };
  updatePopup();

  // Open the UI window automatically as a standalone popup so it stays open!
  chrome.windows.create({
    url: 'popup.html',
    type: 'popup',
    width: 350,
    height: 400
  });

  // Pause the download immediately
  chrome.downloads.pause(downloadItem.id, function () {
    console.log("Download paused: " + downloadItem.id);

    var port = chrome.runtime.connectNative('com.ti.security_sandbox');

    port.onMessage.addListener(function (response) {
      console.log("Response from native host: ", response);

      if (response && response.action === "resume") {
        currentState.state = "SAFE";
        updatePopup();
        chrome.downloads.resume(downloadItem.id);
      } else if (response && response.action === "cancel") {
        currentState.state = "MALICIOUS";
        updatePopup();
        chrome.downloads.cancel(downloadItem.id, function () {
          chrome.notifications.create({
            type: "basic",
            iconUrl: "icon.png",
            title: "Security Alert",
            message: "Download cancelled due to security concerns."
          });
        });
      }
      port.disconnect();
    });

    port.onDisconnect.addListener(function () {
      if (chrome.runtime.lastError) {
        console.error("Disconnected from native host: " + chrome.runtime.lastError.message);
        if (currentState.state === "SCANNING") {
          currentState.state = "IDLE";
          updatePopup();
          chrome.downloads.resume(downloadItem.id);
        }
      }
    });

    // Send the metadata to start analysis
    port.postMessage({
      text: "new_download",
      id: downloadItem.id,
      url: downloadItem.url,
      filename: cleanFilename,
      mime: downloadItem.mime,
      state: downloadItem.state,
      totalBytes: downloadItem.totalBytes
    });
  });
}
