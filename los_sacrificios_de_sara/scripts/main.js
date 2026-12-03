const root = document.documentElement;
const menuButton = document.querySelector("#menu-toggle");
const navigation = document.querySelector("#primary-navigation");
const themeButton = document.querySelector("#theme-toggle");
const yearOutput = document.querySelector("#currentYear, #current-year");
const demoVideoLink = document.querySelector("#demo-video-link");
const DEMO_VIDEO_URL = "";

if (yearOutput) {
    yearOutput.textContent = String(new Date().getFullYear());
}

if (demoVideoLink && DEMO_VIDEO_URL) {
    demoVideoLink.href = DEMO_VIDEO_URL;
    demoVideoLink.target = "_blank";
    demoVideoLink.rel = "noopener noreferrer";
    demoVideoLink.hidden = false;
}

if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
        const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
        menuButton.setAttribute("aria-expanded", String(!isExpanded));
        menuButton.setAttribute("aria-label", isExpanded ? "Open navigation menu" : "Close navigation menu");
        navigation.classList.toggle("is-open", !isExpanded);
    });

    navigation.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            menuButton.setAttribute("aria-expanded", "false");
            menuButton.setAttribute("aria-label", "Open navigation menu");
            navigation.classList.remove("is-open");
        });
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            menuButton.setAttribute("aria-expanded", "false");
            menuButton.setAttribute("aria-label", "Open navigation menu");
            navigation.classList.remove("is-open");
            menuButton.focus();
        }
    });
}

const applyTheme = (theme) => {
    if (theme === "dark") {
        root.dataset.theme = "dark";
    } else {
        delete root.dataset.theme;
    }

    themeButton?.setAttribute("aria-pressed", String(theme === "dark"));
    themeButton?.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
};

let savedTheme = "light";

try {
    savedTheme = localStorage.getItem("lsds-theme") || "light";
} catch {
    savedTheme = "light";
}

applyTheme(savedTheme);

themeButton?.addEventListener("click", () => {
    const isDark = root.dataset.theme === "dark";
    const nextTheme = isDark ? "light" : "dark";

    applyTheme(nextTheme);

    try {
        localStorage.setItem("lsds-theme", nextTheme);
    } catch {
        themeButton.setAttribute("aria-label", "Theme preference cannot be saved in this browser");
    }
});