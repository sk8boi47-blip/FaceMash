// ================= CONFIG =================
const GITHUB_USER   = "sk8boi47-blip";   // <-- Change this
const GITHUB_REPO   = "FaceMash";       // <-- Change this
const GITHUB_BRANCH = "main";            // "main" or "master"
const IMAGE_FOLDER  = "images";          // Folder in your repo
// ==========================================

const box1 = document.getElementById("box1");
const box2 = document.getElementById("box2");
const hint = document.getElementById("hint");

let cachedImages = null;
let lastPair = null;
let loading = false;

async function fetchImages() {
    if (cachedImages) return cachedImages;

    const url = `https://api.github.com/repos/${GITHUB_USER}/${GITHUB_REPO}/contents/${IMAGE_FOLDER}?ref=${GITHUB_BRANCH}`;
    const res = await fetch(url);

    if (!res.ok) {
        throw new Error(`GitHub API error ${res.status}. Check username/repo/branch/folder.`);
    }

    const files = await res.json();
    const imageExt = /\.(png|jpe?g|gif|webp|svg|avif)$/i;

    const images = files
        .filter(f => f.type === "file" && imageExt.test(f.name))
        .map(f => `${IMAGE_FOLDER}/${encodeURIComponent(f.name)}`);

    if (images.length < 2) {
        throw new Error(`Need at least 2 images in "${IMAGE_FOLDER}/"`);
    }

    cachedImages = images;
    return images;
}

function pickTwoDistinct(arr) {
    const i = Math.floor(Math.random() * arr.length);
    let j = Math.floor(Math.random() * (arr.length - 1));
    if (j >= i) j++;
    return [arr[i], arr[j]];
}

function samePair(a, b) {
    return (a[0] === b[0] && a[1] === b[1]) ||
           (a[0] === b[1] && a[1] === b[0]);
}

function setImage(box, src) {
    box.innerHTML = "";
    const img = document.createElement("img");
    img.src = src;
    img.alt = "Random image";
    box.appendChild(img);
}

async function showNewPair() {
    if (loading) return;
    loading = true;
    hint.textContent = "Loading…";

    try {
        const images = await fetchImages();

        let pair = pickTwoDistinct(images);
        // avoid immediately repeating the same two (in any order)
        let attempts = 0;
        while (lastPair && images.length > 2 && samePair(pair, lastPair) && attempts < 30) {
            pair = pickTwoDistinct(images);
            attempts++;
        }

        lastPair = pair;
        setImage(box1, pair[0]);
        setImage(box2, pair[1]);
        hint.textContent = "Click the one you think looks better";
    } catch (err) {
        console.error(err);
        hint.textContent = "Error: " + err.message;
        box1.textContent = "?";
        box2.textContent = "?";
    } finally {
        loading = false;
    }
}

function chooseAndReroll(clickedBox) {
    if (loading) return;
    clickedBox.classList.add("flash");
    setTimeout(() => {
        clickedBox.classList.remove("flash");
        showNewPair();
    }, 150);
}

[box1, box2].forEach(box => {
    box.addEventListener("click", () => chooseAndReroll(box));
    box.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            chooseAndReroll(box);
        }
    });
});

// Auto-show on page load
showNewPair();
