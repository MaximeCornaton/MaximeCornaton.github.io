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

/** Puts the cards in this order from the start of the row, each gliding from where it was. */
function arrange(row, cards) {
  const leftOf = (card) => card.getBoundingClientRect().left;
  const before = new Map(cards.map((card) => [card, leftOf(card)]));
  // A card that is moved in the page would come in again.
  row.classList.add("arranged");
  row.replaceChildren(...cards);
  row.scrollTo({ left: 0, behavior: "instant" });
  if (lessMotion.matches) return;
  for (const card of cards) {
    const moved = before.get(card) - leftOf(card);
    if (moved) card.animate({ transform: [`translateX(${moved}px)`, "none"] }, GLIDE);
  }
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
