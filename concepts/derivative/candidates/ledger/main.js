const need = { up: false, down: false };
document.querySelectorAll("[data-line]").forEach((button) => {
  button.addEventListener("click", () => {
    need[button.dataset.line] = true;
    const done = Object.values(need).filter(Boolean).length;
    document.getElementById("status").textContent = `${done} of 2 strips entered.`;
    if (done === 2) document.getElementById("note").hidden = false;
  });
});
