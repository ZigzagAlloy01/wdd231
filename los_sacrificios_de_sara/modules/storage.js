const THEME_KEY = "lsds-theme";
const SAVED_KEY = "lsds-saved-story-elements";

export function getSavedTheme() {
    try {
        return localStorage.getItem(THEME_KEY) || "light";
    } catch {
        return "light";
    }
}

export function saveTheme(theme) {
    try {
        localStorage.setItem(THEME_KEY, theme);
        return true;
    } catch {
        return false;
    }
}

export function getSavedElements() {
    try {
        const saved = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

export function toggleSavedElement(elementId) {
    const saved = getSavedElements();
    const isSaved = saved.includes(elementId);
    const updated = isSaved ? saved.filter((id) => id !== elementId) : [...saved, elementId];
    try {
        localStorage.setItem(SAVED_KEY, JSON.stringify(updated));
    } catch {
        return { saved: isSaved, available: false };
    }
    return { saved: !isSaved, available: true };
}
