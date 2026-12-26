// The language and the light. A plain script in the head: both are set before the page is drawn, its buttons once it is
// read. Both languages are in the page, and style.css shows that of the document.
{
  const LANGUAGES = ["en", "fr"];
  // The sites of my projects are served at the same address, so the browser keeps one choice for all: these names and the
  // three lights are those of their kit (menisk/site/kit/kept.ts and light.ts).
  const LANGUAGE = "language";
  const LIGHT = "light";
  const SYSTEM = "system";
  const DAY = "day";
  const NIGHT = "night";
  const page = document.documentElement;
  const darkSystem = matchMedia("(prefers-color-scheme: dark)");

  /** What was chosen on an earlier visit. A browser can refuse to keep anything: the page then follows the system. */
  const kept = (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };
  const keep = (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch {}
  };

  page.lang =
    LANGUAGES.find((language) => language === kept(LANGUAGE)) ??
    LANGUAGES.find((language) => navigator.language.startsWith(language)) ??
    page.lang;
  /** The light that was chosen, here, on another of the sites or in another tab. */
  const follow = () => {
    page.dataset.light = [DAY, NIGHT].find((light) => light === kept(LIGHT)) ?? SYSTEM;
  };
  follow();
  const isDark = () => (page.dataset.light === SYSTEM ? darkSystem.matches : page.dataset.light === NIGHT);

  document.addEventListener("DOMContentLoaded", () => {
    const languages = document.querySelectorAll("[data-language]");
    const dark = document.getElementById("dark");
    /** Says on each button whether it is the one that is on. */
    const show = () => {
      for (const button of languages) button.ariaPressed = String(button.dataset.language === page.lang);
      dark.ariaPressed = String(isDark());
    };
    show();
    darkSystem.addEventListener("change", show);
    addEventListener("storage", ({ key }) => {
      if (key !== LIGHT && key !== null) return;
      follow();
      show();
    });

    for (const button of languages)
      button.addEventListener("click", () => {
        page.lang = button.dataset.language;
        keep(LANGUAGE, page.lang);
        show();
      });

    let movement;
    dark.addEventListener("click", () => {
      const turn = () => {
        // Turned to what the system says, the page follows it again.
        const dark = !isDark();
        page.dataset.light = dark === darkSystem.matches ? SYSTEM : dark ? NIGHT : DAY;
        keep(LIGHT, page.dataset.light);
        show();
      };
      if (!document.startViewTransition) return turn();
      // The new light grows from its button, until it reaches the farthest corner.
      const { left, top, width, height } = dark.getBoundingClientRect();
      const [x, y] = [left + width / 2, top + height / 2];
      const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      page.style.setProperty("--from", `${x}px ${y}px`);
      page.style.setProperty("--reach", `${reach}px`);
      movement = document.startViewTransition(turn);
    });
    // That movement covers the page: a click meanwhile ends it, then goes to what stands there.
    page.addEventListener("click", async ({ target, clientX, clientY }) => {
      if (target !== page || !movement) return;
      movement.skipTransition();
      await movement.finished;
      document.elementFromPoint(clientX, clientY)?.closest("a, button")?.click();
    });
  });
}
