// The order of the projects, once there is more than one: the cards glide to their new places.

const latestFirst = (one, other) => other.pushed_at.localeCompare(one.pushed_at);
/** Each order by the name its button gives. GitHub already lists the latest first. */
const ORDERS = {
  latest: latestFirst,
  stars: (one, other) => other.stargazers_count - one.stargazers_count || latestFirst(one, other),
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

/** Offers the orders above the row, which comes in the first of them. */
export function offerOrders(row, entries) {
  const box = document.getElementById("order");
  const buttons = [...box.querySelectorAll("button")];
  const show = (chosen) => {
    for (const button of buttons) button.ariaPressed = String(button === chosen);
  };
  for (const button of buttons)
    button.addEventListener("click", () => {
      const byOrder = ORDERS[button.dataset.order];
      show(button);
      arrange(
        row,
        entries.toSorted((one, other) => byOrder(one.project, other.project)).map(({ card }) => card),
      );
    });
  show(buttons[0]);
  box.hidden = entries.length < 2;
}
