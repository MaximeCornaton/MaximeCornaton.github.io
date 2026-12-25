// The projects, with nothing to keep up to date. GitHub says which there are: a public repository with a description and
// a page of its own. That page says the rest: its description in each language, and the picture it shares.
const LIST = "https://api.github.com/users/MaximeCornaton/repos?sort=pushed&per_page=100";
const SAID = {
  en: { code: "Code", updated: "Updated" },
  fr: { code: "Code", updated: "Mis à jour" },
};
const LANGUAGES = Object.keys(SAID);
const DAY_MS = 86_400_000;
/** The units a date is said in, in days, the largest first. */
const UNITS = [
  ["year", 365],
  ["month", 30],
  ["day", 1],
];

/** This very site is a repository too, but no project. */
const isProject = ({ name, fork, archived, description, homepage }) =>
  !fork && !archived && !name.endsWith(".github.io") && description && homepage?.startsWith("https://");

/** How long ago, in the largest unit that fits: "today" at the least. */
function ago(date, language) {
  const midnight = (moment) => new Date(moment).setHours(0, 0, 0, 0);
  const days = Math.round((midnight(Date.now()) - midnight(date)) / DAY_MS);
  const [unit, length] = UNITS.find(([, length]) => days >= length) ?? UNITS.at(-1);
  return new Intl.RelativeTimeFormat(language, { numeric: "auto" }).format(-Math.floor(days / length), unit);
}

/** What the page of a project says of itself in a language, if it can be read and has that language. */
async function headOf(homepage, language) {
  try {
    const answer = await fetch(new URL(`${language}/`, homepage));
    if (!answer.ok) return {};
    const { head } = new DOMParser().parseFromString(await answer.text(), "text/html");
    const said = (property) => head.querySelector(`meta[property="og:${property}"]`)?.content;
    return { description: said("description"), picture: said("image") };
  } catch {
    return {};
  }
}

/** An element with its text or its children: never HTML, since the words come from elsewhere. */
function make(name, attributes, ...children) {
  const element = document.createElement(name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  element.append(...children);
  return element;
}
/** The same element in each language: style.css shows one. */
const inEach = (name, text) => LANGUAGES.map((lang) => make(name, { lang }, text(lang)));

function pictureOf(address) {
  const image = make("img", { src: address, alt: "", width: 1280, height: 640 });
  const picture = make("div", { class: "picture" }, image);
  picture.style.setProperty("--picture", `url("${encodeURI(address)}")`);
  picture.addEventListener("pointermove", ({ clientX, clientY }) => {
    const { left, top, width, height } = picture.getBoundingClientRect();
    picture.style.setProperty("--x", ((clientX - left) / width).toFixed(3));
    picture.style.setProperty("--y", ((clientY - top) / height).toFixed(3));
  });
  return picture;
}

async function cardOf({ name, description, homepage, html_url, pushed_at }, place) {
  const heads = await Promise.all(LANGUAGES.map((language) => headOf(homepage, language)));
  const said = Object.fromEntries(LANGUAGES.map((language, at) => [language, heads[at].description ?? description]));
  const address = heads.find(({ picture }) => picture)?.picture;
  const card = make(
    "article",
    {},
    make("a", { class: "open", href: homepage }, ...(address ? [pictureOf(address)] : []), make("h2", {}, name)),
    ...inEach("p", (language) => said[language]),
    make(
      "div",
      { class: "facts" },
      make("a", { href: html_url }, ...inEach("span", (language) => SAID[language].code)),
      ...inEach("span", (language) => `${SAID[language].updated} ${ago(pushed_at, language)}`),
    ),
  );
  card.style.setProperty("--place", place);
  return card;
}

/** Without an answer of GitHub, the page keeps its link to it. */
export async function showProjects(box) {
  const answer = await fetch(LIST).catch(() => null);
  if (!answer?.ok) return;
  const projects = (await answer.json()).filter(isProject);
  if (projects.length) box.replaceChildren(...(await Promise.all(projects.map(cardOf))));
}
