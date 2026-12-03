// ================= CONFIG =================
const IMAGE_FOLDER = "image"; // Your folder name
// ==========================================

const box1 = document.getElementById("box1");
const box2 = document.getElementById("box2");
const hint = document.getElementById("hint");

// We are hardcoding your images here. No API needed!
const myImages = [
    `${IMAGE_FOLDER}/image1.jpg`,
    `${IMAGE_FOLDER}/image2.jpg`,
    `${IMAGE_FOLDER}/image3.jpg`,
    `${IMAGE_FOLDER}/image4.jpg`,
    `${IMAGE_FOLDER}/image5.jpg`,
    `${IMAGE_FOLDER}/image6.jpg`
];

let lastPair = null;
let loading = false;

// This replaces the API fetch and just returns your list
async function fetchImages() {
    return myImages;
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
        hint.textContent = "Error loading images";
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
