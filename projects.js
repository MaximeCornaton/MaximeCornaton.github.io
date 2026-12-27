// The projects, with nothing to keep up to date. GitHub says which there are: a public repository with a description and
// a page of its own. That page says the rest: its description in each language, and the picture it shares.

import { offerOrders } from "./order.js";

const LIST = "https://api.github.com/users/MaximeCornaton/repos?sort=pushed&per_page=100";
/** A page that takes longer than this is done without: GitHub's description stands for it. */
const PATIENCE_MS = 4000;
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

/** What the page of a project says of itself in a language, as far as it can be read. */
async function headOf(homepage, language) {
  try {
    const address = `${homepage.replace(/\/$/, "")}/${language}/`;
    const answer = await fetch(address, { signal: AbortSignal.timeout(PATIENCE_MS) });
    if (!answer.ok) return {};
    const { head } = new DOMParser().parseFromString(await answer.text(), "text/html");
    const said = (property) => head.querySelector(`meta[property~="og:${property}"]`)?.content;
    const image = said("image");
    return { description: said("description"), picture: image && new URL(image, answer.url).href };
  } catch {
    return {};
  }
}

/** The picture, which leans towards the pointer over a light of its own colours; without one, its place goes. */
function showPicture(box, address) {
  if (!address) return box.remove();
  const image = box.querySelector("img");
  image.addEventListener("error", () => box.remove());
  image.src = address;
  box.style.setProperty("--picture", `url("${CSS.escape(address)}")`);
  box.addEventListener("pointermove", ({ clientX, clientY }) => {
    const { left, top, width, height } = box.getBoundingClientRect();
    box.style.setProperty("--x", ((clientX - left) / width).toFixed(3));
    box.style.setProperty("--y", ((clientY - top) / height).toFixed(3));
  });
}

/** The card of a project, its place in the row given. Its words come from elsewhere: always as text, never as HTML. */
async function cardOf({ name, description, homepage, html_url, pushed_at, stargazers_count }, place) {
  const card = document.getElementById("project").content.cloneNode(true).firstElementChild;
  const find = (selector) => card.querySelector(selector);
  card.style.setProperty("--place", place);
  find(".page").href = homepage;
  find("h2").textContent = name;
  find(".code").href = html_url;
  find(".stars").href = html_url;
  for (const said of card.querySelectorAll(".name")) said.textContent = name;
  if (stargazers_count) find(".count").textContent = stargazers_count;
  // None yet is not worth saying.
  else find(".given").remove();
  for (const time of card.querySelectorAll("time")) {
    time.dateTime = pushed_at;
    time.textContent = ago(pushed_at, time.parentElement.lang);
  }
  const texts = [...card.querySelectorAll("p")];
  const heads = await Promise.all(texts.map(({ lang }) => headOf(homepage, lang)));
  texts.forEach((text, at) => {
    text.textContent = heads[at].description ?? description;
  });
  showPicture(find(".picture"), heads.find(({ picture }) => picture)?.picture);
  return card;
}

// Without an answer of GitHub, the page keeps its link to it.
const answer = await fetch(LIST).catch(() => null);
if (answer?.ok) {
  const projects = (await answer.json()).filter(isProject);
  const cards = await Promise.all(projects.map(cardOf));
  const row = document.getElementById("projects");
  if (cards.length) row.replaceChildren(...cards);
  offerOrders(
    row,
    cards.map((card, at) => ({ card, project: projects[at] })),
  );
}
