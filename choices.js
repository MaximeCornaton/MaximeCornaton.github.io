// The language and the light. A plain script in the head: both are set before the page is drawn, its buttons once it is
// read. Both languages are in the page, and style.css shows that of the document.
{
  const LANGUAGES = ["en", "fr"];
  const LANGUAGE = "me-language";
  const LIGHT = "me-light";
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
  const light = kept(LIGHT);
  if (light) page.dataset.light = light;
  const isDark = () => (page.dataset.light ? page.dataset.light === "night" : darkSystem.matches);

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

    for (const button of languages)
      button.addEventListener("click", () => {
        page.lang = button.dataset.language;
        keep(LANGUAGE, page.lang);
        show();
      });

    let movement;
    dark.addEventListener("click", () => {
      const turn = () => {
        page.dataset.light = isDark() ? "day" : "night";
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
