export type Theme = "light" | "dark" | "system" | "custom";

const KEY = "theme";
const media = () => window.matchMedia("(prefers-color-scheme: dark)");

export function getTheme(): Theme {
    try {
        const saved = localStorage.getItem(KEY);
        if (saved === "light" || saved === "dark" || saved === "system" || saved === "custom") return saved;
    } catch {
        // storage can be blocked; fall back to system
    }
    return "system";
}

function apply(theme: Theme) {
    const dark = theme === "dark" || (theme === "system" && media().matches);
    document.documentElement.classList.toggle("dark", dark);
}

export function setTheme(theme: Theme) {
    try {
        localStorage.setItem(KEY, theme);
    } catch {
        // still apply it for this visit
    }
    apply(theme);
}

/** Call once at app start (main.tsx) so the saved theme survives a reload. */
export function initTheme() {
    apply(getTheme());
    media().addEventListener("change", () => apply(getTheme()));
}