// Request the current status from the background script
chrome.runtime.sendMessage({ type: "GET_STATUS" }, function (response) {
    if (response) {
        updateUI(response);
    }
});

// Listen for updates pushed from the background script
chrome.runtime.onMessage.addListener(function (message) {
    if (message.type === "STATUS_UPDATE") {
        updateUI(message.data);
    }
});

function updateUI(data) {
    const statusContainer = document.getElementById("status-container");
    const statusText = document.getElementById("status-text");
    const fileInfo = document.getElementById("file-info");
    const spinner = document.getElementById("spinner");

    // Update File Info
    if (data.filename) {
        fileInfo.classList.remove("hidden");
        document.getElementById("filename").textContent = data.filename;
    } else {
        fileInfo.classList.add("hidden");
    }

    // Reset classes
    statusContainer.className = "status-box";
    statusText.className = "";
    document.getElementById("verdict").textContent = "Pending...";

    switch (data.state) {
        case "IDLE":
            statusText.textContent = "Ready. Waiting for downloads...";
            spinner.classList.add("hidden");
            break;

        case "SCANNING":
            statusText.textContent = "Scanning download safely...";
            statusText.className = "text-scanning";
            statusContainer.classList.add("border-scanning");
            spinner.classList.remove("hidden");
            break;

        case "SAFE":
            statusText.textContent = "File is safe!";
            document.getElementById("verdict").textContent = "Safe";
            document.getElementById("verdict").className = "text-safe";
            statusText.className = "text-safe";
            statusContainer.classList.add("border-safe");
            spinner.classList.add("hidden");
            break;

        case "MALICIOUS":
            statusText.textContent = "Security Alert: Download Cancelled!";
            document.getElementById("verdict").textContent = "Malicious or Suspicious";
            document.getElementById("verdict").className = "text-danger";
            statusText.className = "text-danger";
            statusContainer.classList.add("border-danger");
            spinner.classList.add("hidden");
            break;
    }
}
