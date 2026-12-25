// The projects are read from GitHub at each visit: a public repository with a description and a page of its own shows here
// by itself, with the picture that its page shares (social.png). There is nothing to keep up to date.
const OWNER = "MaximeCornaton";
const PICTURE = "social.png";
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

const isShown = ({ fork, archived, description, homepage }) =>
  !fork && !archived && description && homepage?.startsWith("https://");

/** The units a date is said in, the largest first. */
const UNITS = [
  ["year", 365 * DAY],
  ["month", 30 * DAY],
  ["day", DAY],
  ["hour", HOUR],
];
const said = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

/** How long ago, in the largest unit that fits: "this hour" at the least. */
function ago(date) {
  const spent = Date.now() - new Date(date);
  const [unit, length] = UNITS.find(([, length]) => spent >= length) ?? UNITS.at(-1);
  return said.format(-Math.floor(spent / length), unit);
}

/** An element with its text or its children: never HTML, since the words come from elsewhere. */
function make(name, className, ...children) {
  const element = document.createElement(name);
  element.className = className;
  element.append(...children);
  return element;
}

function link(address, className, ...children) {
  const element = make("a", className, ...children);
  element.href = address;
  return element;
}

function card({ name, description, homepage, html_url, pushed_at, stargazers_count }) {
  const picture = make("img", "picture");
  picture.alt = "";
  picture.width = 1280;
  picture.height = 640;
  picture.onerror = () => picture.remove();
  picture.src = new URL(PICTURE, homepage).href;
  const stars = stargazers_count ? [`${stargazers_count} ★`] : [];
  return make(
    "article",
    "project",
    link(homepage, "open", picture, make("h2", "", name)),
    make("p", "", description),
    make("p", "facts", link(html_url, "", "Code"), ...[...stars, `Updated ${ago(pushed_at)}`].map((fact) => make("span", "", fact))),
  );
}

const answer = await fetch(`https://api.github.com/users/${OWNER}/repos?sort=pushed&per_page=100`);
const projects = answer.ok ? (await answer.json()).filter(isShown) : [];
// Without an answer, the page keeps its link to GitHub.
if (projects.length) document.getElementById("projects").replaceChildren(...projects.map(card));
