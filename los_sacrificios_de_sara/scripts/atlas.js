import { getSavedElements, toggleSavedElement } from "../modules/storage.js";

const grid = document.querySelector("#guide-grid");
const searchInput = document.querySelector("#guide-search");
const filterButtons = [...document.querySelectorAll("[data-filter]")];
const summary = document.querySelector("#result-summary");
const savedCount = document.querySelector("#saved-count");
const dialog = document.querySelector("#detail-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogCategory = document.querySelector("#dialog-category");
const dialogDescription = document.querySelector("#dialog-description");
const dialogRole = document.querySelector("#dialog-role");
const dialogRelated = document.querySelector("#dialog-related");
const dialogNote = document.querySelector("#dialog-note");
const dialogSave = document.querySelector("#dialog-save");

let storyItems = [];
let activeFilter = "all";
let activeItem = null;

const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
})[character]);

const updateSavedCount = () => {
    const count = getSavedElements().length;
    savedCount.textContent = `${count} saved ${count === 1 ? "entry" : "entries"}`;
};

const createCard = (item) => {
    const isSaved = getSavedElements().includes(item.id);
    return `
        <article class="guide-card">
            <div class="guide-card-topline"><span class="guide-category">${escapeHTML(item.category)}</span><span class="guide-index">${escapeHTML(item.id.toUpperCase().replaceAll("-", " "))}</span></div>
            <h3>${escapeHTML(item.title)}</h3>
            <p class="guide-description">${escapeHTML(item.description)}</p>
            <dl class="guide-card-facts">
                <div><dt>Narrative role</dt><dd>${escapeHTML(item.narrativeRole)}</dd></div>
                <div><dt>Connected elements</dt><dd>${escapeHTML(item.relatedElements)}</dd></div>
            </dl>
            <div class="guide-card-actions">
                <button class="text-button" type="button" data-action="details" data-id="${escapeHTML(item.id)}">Read details</button>
                <button class="save-button" type="button" data-action="save" data-id="${escapeHTML(item.id)}" aria-pressed="${String(isSaved)}">${isSaved ? "Saved ✓" : "＋ Save"}</button>
            </div>
        </article>`;
};

const getFilteredItems = () => {
    const query = searchInput.value.trim().toLocaleLowerCase();
    const saved = getSavedElements();
    return storyItems.filter((item) => {
        const matchesCategory = activeFilter === "all" || activeFilter === "saved" || item.category === activeFilter;
        const matchesSaved = activeFilter !== "saved" || saved.includes(item.id);
        const searchableText = [item.title, item.category, item.description, item.narrativeRole, item.relatedElements, item.readingNote].join(" ").toLocaleLowerCase();
        return matchesCategory && matchesSaved && searchableText.includes(query);
    });
};

const renderItems = () => {
    const filteredItems = getFilteredItems();
    grid.innerHTML = filteredItems.length
        ? filteredItems.map(createCard).join("")
        : `<div class="empty-state"><h3>No entries found</h3><p>Try another search or choose a different filter.</p></div>`;
    summary.textContent = `Showing ${filteredItems.length} of ${storyItems.length} story guide entries.`;
    grid.setAttribute("aria-busy", "false");
    updateSavedCount();
};

const updateActiveFilter = (filter) => {
    activeFilter = filter;
    filterButtons.forEach((button) => {
        const active = button.dataset.filter === filter;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
    });
    renderItems();
};

const openDetails = (item, trigger) => {
    activeItem = item;
    dialogTitle.textContent = item.title;
    dialogCategory.textContent = item.category;
    dialogDescription.textContent = item.description;
    dialogRole.textContent = item.narrativeRole;
    dialogRelated.textContent = item.relatedElements;
    dialogNote.textContent = item.readingNote;
    const isSaved = getSavedElements().includes(item.id);
    dialogSave.textContent = isSaved ? "Remove from Reading List" : "Save to Reading List";
    dialogSave.setAttribute("aria-pressed", String(isSaved));
    dialogSave.dataset.id = item.id;
    dialog.dataset.returnFocus = trigger?.dataset.id || "";
    dialog.showModal();
};

const updateSavedItem = (itemId) => {
    const result = toggleSavedElement(itemId);
    if (!result.available) {
        summary.textContent = "Your browser does not allow this page to access local storage.";
        return;
    }
    renderItems();
    if (activeItem?.id === itemId && dialog.open) {
        const isSaved = result.saved;
        dialogSave.textContent = isSaved ? "Remove from Reading List" : "Save to Reading List";
        dialogSave.setAttribute("aria-pressed", String(isSaved));
    }
};

const loadStoryGuide = async () => {
    try {
        const response = await fetch(new URL("../data/story-guide.json", import.meta.url));
        if (!response.ok) throw new Error(`The story guide could not be loaded (${response.status}).`);
        const data = await response.json();
        if (!Array.isArray(data) || data.length < 15) throw new Error("The story guide data is incomplete.");
        storyItems = data;
        renderItems();
    } catch (error) {
        grid.setAttribute("aria-busy", "false");
        grid.innerHTML = `<div class="error-state"><h3>The story guide is unavailable</h3><p>${escapeHTML(error.message)} Run the site through a local web server such as VS Code Live Server.</p></div>`;
        summary.textContent = "The data could not be displayed.";
    }
};

filterButtons.forEach((button) => {
    button.addEventListener("click", () => updateActiveFilter(button.dataset.filter));
});

searchInput.addEventListener("input", renderItems);

grid.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const item = storyItems.find((entry) => entry.id === button.dataset.id);
    if (!item) return;
    if (button.dataset.action === "details") openDetails(item, button);
    if (button.dataset.action === "save") updateSavedItem(item.id);
});

dialogSave.addEventListener("click", () => {
    if (activeItem) updateSavedItem(activeItem.id);
});

dialog.addEventListener("close", () => {
    const id = dialog.dataset.returnFocus;
    if (id) grid.querySelector(`[data-action="details"][data-id="${CSS.escape(id)}"]`)?.focus();
});

loadStoryGuide();
