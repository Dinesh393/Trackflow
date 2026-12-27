// Theme and text-size preferences, saved in this browser.

const read = (key, fallback) => {
    try {
        return localStorage.getItem(key) || fallback;
    } catch {
        return fallback;
    }
};

const save = (key, value) => {
    try {
        localStorage.setItem(key, value);
    } catch { /* storage can be unavailable */ }
};

export const getThemeChoice = () => read("trackflow-theme", "light");
export const getTextSize = () => read("trackflow-text-size", "default");

const darkQuery = () => window.matchMedia("(prefers-color-scheme: dark)");

export function applyAppearance(theme = getThemeChoice(), textSize = getTextSize()) {
    const resolved = theme === "system" ? (darkQuery().matches ? "dark" : "light") : theme;
    document.documentElement.setAttribute("data-theme", resolved);
    document.documentElement.setAttribute("data-text-size", textSize);
}

export function setThemeChoice(theme) {
    save("trackflow-theme", theme);
    applyAppearance(theme);
}

export function setTextSize(size) {
    save("trackflow-text-size", size);
    applyAppearance(getThemeChoice(), size);
}

// Call once at startup; follows the device theme when "system" is chosen.
export function initAppearance() {
    applyAppearance();
    darkQuery().addEventListener("change", () => applyAppearance());
}
