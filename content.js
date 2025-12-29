let lastClickedElement = null;

// Track the last right-clicked element
document.addEventListener("contextmenu", (event) => {
    lastClickedElement = event.target;
}, true);

// Listen for messages from the background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "copyVideoLink") {
        handleCopyVideoLink();
    }
});

function handleCopyVideoLink() {
    if (!lastClickedElement) {
        alert("No element selected.");
        return;
    }

    const videoUrl = findVideoUrl(lastClickedElement);

    if (videoUrl) {
        // Copy to clipboard
        navigator.clipboard.writeText(videoUrl)
            .then(() => {
                showToast("Video link copied to clipboard!");
            })
            .catch((err) => {
                console.error("Failed to copy: ", err);
                alert("Failed to copy video link.");
            });
    } else {
        alert("No video found near the selected element.");
    }
}

function findVideoUrl(startElement) {
    // 1. Check if the element itself is a video
    if (startElement.tagName === 'VIDEO' && startElement.src) {
        return startElement.src;
    }

    // 2. Check if the element is a wrapper and has a video inside it (e.g. searching down)
    // We'll limit the depth to avoid finding unrelated videos
    const childVideo = startElement.querySelector('video');
    if (childVideo && childVideo.src) {
        return childVideo.src;
    }

    // 3. Traverse up the DOM tree to find a container that might hold the video
    // Meta Ads often wrap things in multiple divs.
    // We will walk up and look for a video in that container.
    let current = startElement;
    // Limit traversal to avoided going too high up
    for (let i = 0; i < 15; i++) {
        if (!current || !current.parentElement) break;
        current = current.parentElement;

        // Look for video in this container
        const relativeVideo = current.querySelector('video');
        if (relativeVideo && relativeVideo.src) {
            // Small heuristic: ensure the video is somewhat close/visible
            // For now, valid src is good enough.
            return relativeVideo.src;
        }
    }

    return null;
}

// Simple toast notification for feedback
function showToast(message) {
    const toast = document.createElement("div");
    toast.textContent = message;
    toast.style.position = "fixed";
    toast.style.bottom = "20px";
    toast.style.right = "20px";
    toast.style.backgroundColor = "#333";
    toast.style.color = "#fff";
    toast.style.padding = "10px 20px";
    toast.style.borderRadius = "5px";
    toast.style.zIndex = "999999";
    toast.style.boxShadow = "0 2px 5px rgba(0,0,0,0.3)";
    toast.style.fontFamily = "sans-serif";
    toast.style.fontSize = "14px";

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transition = "opacity 0.5s ease";
        setTimeout(() => document.body.removeChild(toast), 500);
    }, 3000);
}
