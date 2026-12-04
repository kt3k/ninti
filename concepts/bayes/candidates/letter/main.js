const scenes = [...document.querySelectorAll("[data-scene]")];
const folio = document.getElementById("folio");

function show(index) {
  scenes.forEach((scene, i) => {
    scene.hidden = i !== index;
  });
  folio.textContent = `Letter ${index + 1} of ${scenes.length}`;
  scenes[index].querySelector("h2")?.focus?.();
}

document.querySelectorAll("[data-goto]").forEach((button) => {
  button.addEventListener("click", () => show(Number(button.dataset.goto)));
});

const reply = document.getElementById("reply");
document.querySelectorAll("[data-pick]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-pick]").forEach((other) => {
      other.setAttribute("aria-pressed", other === button ? "true" : "false");
    });
    reply.textContent = button.dataset.pick === "book"
      ? "Yes. 1 of those 6 letters was right. The 95% never counted the healthy people who were flagged."
      : "The letter says that. The notebook does not. 5 of the 6 letters went to healthy people.";
  });
});
