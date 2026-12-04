const scenes = [...document.querySelectorAll("[data-scene]")];
document.querySelectorAll("[data-goto]").forEach((button) => {
  button.addEventListener("click", () => {
    const index = Number(button.dataset.goto);
    scenes.forEach((scene, i) => {
      scene.hidden = i !== index;
    });
  });
});
