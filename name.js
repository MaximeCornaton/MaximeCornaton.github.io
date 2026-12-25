// The name: its letters come in one after the other, then rise and take their colour near the pointer.
const HUES = 5;
/** How far a letter feels the pointer, in heights of a letter. */
const REACH = 1.5;

export function wakeName(name) {
  const text = name.textContent;
  // Read as one name, drawn as letters. A word is never cut at the end of a line.
  name.setAttribute("aria-label", text);
  let place = 0;
  const words = text.split(" ").map((word) => {
    const box = document.createElement("span");
    box.className = "word";
    box.ariaHidden = "true";
    for (const letter of word) {
      const drawn = document.createElement("span");
      drawn.className = "letter";
      drawn.textContent = letter;
      drawn.style.setProperty("--place", place);
      drawn.dataset.hue = place++ % HUES;
      box.append(drawn);
    }
    return box;
  });
  name.replaceChildren(...words.flatMap((word, at) => (at ? [" ", word] : [word])));

  const letters = [...name.querySelectorAll(".letter")];
  const near = (value) => (letter) => letter.style.setProperty("--near", value(letter));
  name.addEventListener("pointermove", ({ clientX, clientY }) => {
    const reach = REACH * parseFloat(getComputedStyle(name).fontSize);
    letters.forEach(
      near((letter) => {
        // From where the letter stands, not from where it has risen to.
        const word = letter.parentElement.getBoundingClientRect();
        const x = word.left + letter.offsetLeft - letter.parentElement.offsetLeft + letter.offsetWidth / 2;
        const away = Math.hypot(clientX - x, clientY - (word.top + word.height / 2));
        return Math.max(0, 1 - away / reach).toFixed(3);
      }),
    );
  });
  name.addEventListener("pointerleave", () => letters.forEach(near(() => 0)));
}
