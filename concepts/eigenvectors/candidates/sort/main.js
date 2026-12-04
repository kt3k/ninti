const home = { horizontal: "stay", vertical: "stay", diagonal: "turn" };
let selected = null;
const placed = new Set();
document.querySelectorAll("[data-arrow]").forEach((button) => {
  button.addEventListener("click", () => {
    selected = button.dataset.arrow;
    document.getElementById("status").textContent = `Selected the ${selected} arrow.`;
  });
});
document.querySelectorAll("[data-bin]").forEach((button) => {
  button.addEventListener("click", () => {
    const status = document.getElementById("status");
    if (!selected) {
      status.textContent = "Select an arrow first.";
      return;
    }
    if (home[selected] !== button.dataset.bin) {
      status.textContent = "That bin does not match this arrow.";
      return;
    }
    placed.add(selected);
    document.querySelector(`[data-arrow="${selected}"]`).hidden = true;
    selected = null;
    status.textContent = `${placed.size} of 3 arrows placed.`;
    if (placed.size === 3) document.getElementById("note").hidden = false;
  });
});
