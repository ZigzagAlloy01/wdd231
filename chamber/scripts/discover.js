import { attractions } from "../../data/discover.mjs";

const discoverGrid = document.querySelector("#discover-grid");
const visitMessage = document.querySelector("#visit-message");
const placesCount = document.querySelector("#places-count");
const placeDialog = document.querySelector("#place-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogAddress = document.querySelector("#dialog-address");
const dialogDescription = document.querySelector("#dialog-description");
const dialogSource = document.querySelector("#dialog-source");
const dialogPhotoSource = document.querySelector("#dialog-photo-source");
const dialogClose = document.querySelector("#dialog-close");
const visitStorageKey = "juarez-chamber-discover-last-visit";
const oneDayInMilliseconds = 24 * 60 * 60 * 1000;

function displayVisitMessage() {
    const now = Date.now();
    let message = "Welcome! This is a space to share your questions with us.";

    try {
        const previousVisit = Number(localStorage.getItem(visitStorageKey));

        if (Number.isFinite(previousVisit) && previousVisit > 0) {
            const elapsed = Math.max(0, now - previousVisit);

            if (elapsed < oneDayInMilliseconds) {
                message = "You are back so soon! Thank you for visiting again!";
            } else {
                const days = Math.max(0, now - previousVisit);
                const unit = days === 1 ? "day" : "days";
                message = `You last visited ${days} ${unit} ago.`;
            }
        }

        localStorage.setItem(visitStorageKey, String(now));
    } catch (error) {
        message = "Welcome! This is a space to share your questions with us.";
    }

    visitMessage.textContent = message;
}

function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}

function createPlaceCard(place, index) {
    const card = createElement("article", `place-card place-${place.id}`);
    const heading = createElement("h2", "place-title", place.name);
    const figure = createElement("figure", "place-figure");
    const image = document.createElement("img");
    image.className = "place-image";
    image.src = place.photoSource;
    image.alt = place.imageAlt;
    image.width = 300;
    image.height = 200;
    image.loading = index === 0 ? "eager" : "lazy";
    image.decoding = "async";
    const caption = createElement("figcaption", "photo-credit");
    const photoLink = createElement("a", "photo-credit-link", `Photo reference: ${place.photoCredit}`);
    photoLink.href = place.sourceUrl;
    photoLink.target = "_blank";
    photoLink.rel = "noopener noreferrer";
    caption.append(photoLink);
    figure.append(image, caption);

    const address = createElement("address", "place-address", place.address);
    const description = createElement("p", "place-description", place.description);
    const learnMore = createElement("button", "button button-secondary place-learn-more", "Learn More");
    learnMore.type = "button";
    learnMore.dataset.placeId = place.id;
    learnMore.setAttribute("aria-label", `Learn more about ${place.name}`);

    card.append(heading, figure, address, description, learnMore);
    return card;
}

function renderPlaces() {
    if(!discoverGrid) return;
    const fragment = document.createDocumentFragment();
    attractions.forEach((place, index) => fragment.append(createPlaceCard(place, index)));
    discoverGrid.replaceChildren(fragment);
    placesCount.textContent = String(attractions.length);
}

function openPlaceDialog(placeId) {
    const place = attractions.find((item) => item.id === placeId);
    if (!place || !placeDialog) return;

    dialogTitle.textContent = place.name;
    dialogAddress.textContent = place.address;
    dialogDescription.textContent = place.description;
    dialogSource.href = place.sourceUrl;
    dialogPhotoSource.textContent = `Photo reference: ${place.photoCredit}`;
    dialogPhotoSource.href = place.sourceUrl;
    placeDialog.showModal();
}

displayVisitMessage();
renderPlaces();

discoverGrid?.addEventListener("click", (e) => {
    const button = e.target.closest("[data-place-id]");
    if (button) openPlaceDialog(button.dataset.placeId);
});

dialogClose?.addEventListener("click", () => placeDialog.close());

placeDialog?.addEventListener("click", (e) => {
    if (e.target === placeDialog) placeDialog.close();
});
