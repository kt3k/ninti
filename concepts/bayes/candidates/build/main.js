const rounds = {
  clinic: [
    { id: "tp", label: "1 sick person, flagged", tray: "tp" },
    { id: "fp", label: "5 healthy people, flagged", tray: "fp" },
    { id: "tn", label: "94 healthy people, not flagged", tray: "tn" },
  ],
  common: [
    { id: "tp", label: "36 sick people, flagged", tray: "tp" },
    { id: "fn", label: "4 sick people, missed", tray: "fn" },
    { id: "fp", label: "6 healthy people, flagged", tray: "fp" },
    { id: "tn", label: "54 healthy people, not flagged", tray: "tn" },
  ],
  mail: [
    { id: "tp", label: "5 spam messages, flagged", tray: "tp" },
    { id: "fp", label: "10 real messages, flagged", tray: "fp" },
    { id: "tn", label: "85 real messages, not flagged", tray: "tn" },
  ],
};

const order = ["clinic", "common", "mail"];
const cards = [...document.querySelectorAll("[data-round]")];

function mount(card) {
  const key = card.dataset.round;
  const host = card.querySelector("[data-chips]");
  const status = card.querySelector("[data-status]");
  let selected = null;
  const placed = new Set();
  card.querySelectorAll("[data-place]").forEach((place) => {
    const name = place.parentElement.querySelector("p")?.textContent || "this tray";
    place.textContent = `Place in ${name}`;
  });
  for (const chip of rounds[key]) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "chip";
    button.textContent = chip.label;
    button.dataset.chip = chip.id;
    button.addEventListener("click", () => {
      selected = chip;
      card.querySelectorAll(".chip").forEach((other) => {
        other.setAttribute("aria-pressed", other === button ? "true" : "false");
      });
      status.textContent = `Selected: ${chip.label}. Now choose the matching tray.`;
    });
    host.appendChild(button);
  }
  card.querySelectorAll("[data-place]").forEach((place) => {
    place.addEventListener("click", () => {
      if (!selected) {
        status.textContent = "Select a group first.";
        return;
      }
      if (selected.tray !== place.dataset.place) {
        status.textContent = "That group does not match this tray. Read the label again.";
        return;
      }
      const button = card.querySelector(`[data-chip="${selected.id}"]`);
      const held = place.parentElement.querySelector("[data-held]");
      const note = document.createElement("p");
      note.textContent = button.textContent;
      held.appendChild(note);
      button.hidden = true;
      placed.add(selected.id);
      selected = null;
      status.textContent = placed.size === rounds[key].length
        ? "Every group is in its tray."
        : `${placed.size} of ${rounds[key].length} groups placed.`;
      if (placed.size === rounds[key].length) {
        card.querySelector(".result").hidden = false;
        const next = card.querySelector("[data-next]");
        if (next) next.hidden = false;
      }
    });
  });
}

cards.forEach(mount);

document.querySelectorAll("[data-next]").forEach((button) => {
  button.addEventListener("click", () => {
    const index = order.indexOf(button.closest("[data-round]").dataset.round);
    cards[index].hidden = true;
    cards[index + 1].hidden = false;
    cards[index + 1].querySelector("h2").focus();
  });
});
