// The language and the light. Both languages are in the page, and style.css shows that of the document.
const LANGUAGE = "me-language";
const LIGHT = "me-light";
const page = document.documentElement;
const night = matchMedia("(prefers-color-scheme: dark)");

/** What was chosen on an earlier visit. A browser can refuse to keep anything: the page then follows the system. */
function kept(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function keep(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}

const lightNow = () => page.dataset.light ?? (night.matches ? "night" : "day");
const buttons = () => document.querySelectorAll("[data-language]");

function speak(language) {
  page.lang = language;
  for (const button of buttons())
    button.setAttribute("aria-pressed", String(button.dataset.language === language));
}

/** Changes the page in one movement, named for style.css; at once where the browser has none. */
function change(kind, update) {
  if (!document.startViewTransition) return update();
  page.dataset.change = kind;
  document.startViewTransition(update).finished.finally(() => delete page.dataset.change);
}

export function offerChoices() {
  const light = kept(LIGHT);
  if (light) page.dataset.light = light;
  speak(kept(LANGUAGE) ?? (navigator.language.startsWith("fr") ? "fr" : "en"));

  for (const button of buttons())
    button.addEventListener("click", () => {
      const { language } = button.dataset;
      keep(LANGUAGE, language);
      change("language", () => speak(language));
    });

  const button = document.getElementById("light");
  button.addEventListener("click", () => {
    const next = lightNow() === "night" ? "day" : "night";
    keep(LIGHT, next);
    // The new light grows from its button, until it reaches the farthest corner.
    const { left, top, width, height } = button.getBoundingClientRect();
    const [x, y] = [left + width / 2, top + height / 2];
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    page.style.setProperty("--from", `${x}px ${y}px`);
    page.style.setProperty("--reach", `${reach}px`);
    change("light", () => {
      page.dataset.light = next;
    });
  });
}
