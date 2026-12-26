// The order of the projects, once there is more than one: the cards glide to their new places.

const latestFirst = (one, other) => other.pushed_at.localeCompare(one.pushed_at);
/** Each order by the name its word gives. GitHub already lists the latest first. */
const ORDERS = {
  latest: latestFirst,
  popular: (one, other) => other.stargazers_count - one.stargazers_count || latestFirst(one, other),
  name: (one, other) => one.name.localeCompare(other.name),
};
const GLIDE = { duration: 520, easing: "cubic-bezier(0.3, 1.3, 0.5, 1)" };
const lessMotion = matchMedia("(prefers-reduced-motion: reduce)");

/** The cards on their way to their places. */
let glides = [];

/** A card that comes to its place from this far. */
const glideFrom = (card, away) => card.animate({ transform: [`translateX(${away}px)`, "none"] }, GLIDE);

/** Puts the cards in this order from the start of the row, each gliding from where it is seen. */
function arrange(row, cards) {
  const leftOf = (card) => card.getBoundingClientRect().left;
  const before = new Map(cards.map((card) => [card, leftOf(card)]));
  // Those still on their way go on from where they are seen, and not from where they were going.
  for (const glide of glides) glide.cancel();
  // A card that is moved in the page would come in again, and the row would follow the card it stands on.
  row.classList.add("arranged", "gliding");
  row.replaceChildren(...cards);
  row.scrollTo({ left: 0, behavior: "instant" });
  glides = lessMotion.matches ? [] : cards.map((card) => glideFrom(card, before.get(card) - leftOf(card)));
  Promise.all(glides.map(({ finished }) => finished)).then(
    () => row.classList.remove("gliding"),
    () => {}, // Another order was asked for on the way: its own glides say when the cards are in their places
  );
}

/** Offers the orders above the row, which comes in the first of them: a press on the button goes to the next. */
export function offerOrders(row, entries) {
  const button = document.getElementById("order");
  const words = [...button.querySelectorAll("[data-order]")];
  let at = 0;
  const show = () => words.forEach((word, place) => word.classList.toggle("on", place === at));
  button.addEventListener("click", () => {
    at = (at + 1) % words.length;
    show();
    // Half a turn puts each arrow in the place of the other: the icon ends as it began.
    if (!lessMotion.matches) button.querySelector("svg").animate({ rotate: ["0deg", "180deg"] }, GLIDE);
    const byOrder = ORDERS[words[at].dataset.order];
    arrange(
      row,
      entries.toSorted((one, other) => byOrder(one.project, other.project)).map(({ card }) => card),
    );
  });
  show();
  button.hidden = entries.length < 2;
}
