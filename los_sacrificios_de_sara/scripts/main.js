const root = document.documentElement;
const menuButton = document.querySelector("#menu-toggle");
const navigation = document.querySelector("#primary-navigation");
const themeButton = document.querySelector("#theme-toggle");
const yearOutput = document.querySelector("#currentYear");

if (yearOutput) {
    yearOutput.textContent = new Date().getFullYear();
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

const savedTheme = localStorage.getItem("lsds-theme");
if (savedTheme === "dark") {
    root.dataset.theme = "dark";
    themeButton?.setAttribute("aria-pressed", "true");
    themeButton?.setAttribute("aria-label", "Switch to light theme");
}

if (themeButton) {
    themeButton.addEventListener("click", () => {
        const isDark = root.dataset.theme === "dark";
        if (isDark) {
            delete root.dataset.theme;
            localStorage.setItem("lsds-theme", "light");
            themeButton.setAttribute("aria-pressed", "false");
            themeButton.setAttribute("aria-label", "Switch to dark theme");
        } else {
            root.dataset.theme = "dark";
            localStorage.setItem("lsds-theme", "dark");
            themeButton.setAttribute("aria-pressed", "true");
            themeButton.setAttribute("aria-label", "Switch to light theme");
        }
    });
}
