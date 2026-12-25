// The name: its letters come in one after the other, then rise and take their colour near the pointer.

/** How far a letter feels the pointer, in heights of a letter. */
const REACH = 1.5;

const name = document.getElementById("name");
const text = name.textContent;
const letters = [];

/** A word is never cut at the end of a line. */
function drawWord(word) {
  const box = document.createElement("span");
  box.className = "word";
  box.ariaHidden = "true";
  for (const letter of word) {
    const drawn = document.createElement("span");
    drawn.textContent = letter;
    drawn.style.setProperty("--place", letters.length);
    letters.push(drawn);
    box.append(drawn);
  }
  return box;
}

// Read as one name, drawn as letters.
name.ariaLabel = text;
name.replaceChildren(...text.split(" ").flatMap((word, at) => (at ? [" ", drawWord(word)] : [drawWord(word)])));

/** From 0, far, to 1, under the pointer. Measured from where the letter stands, not from where it has risen to. */
function nearness(letter, { clientX, clientY }, reach) {
  const word = letter.parentElement;
  const { left, top, height } = word.getBoundingClientRect();
  const x = left + letter.offsetLeft - word.offsetLeft + letter.offsetWidth / 2;
  return Math.max(0, 1 - Math.hypot(clientX - x, clientY - top - height / 2) / reach);
}

name.addEventListener("pointermove", (pointer) => {
  const reach = REACH * parseFloat(getComputedStyle(name).fontSize);
  for (const letter of letters) letter.style.setProperty("--near", nearness(letter, pointer, reach).toFixed(3));
});
name.addEventListener("pointerleave", () => {
  for (const letter of letters) letter.style.removeProperty("--near");
});
