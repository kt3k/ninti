let added = 0;
let total = 0;
document.querySelectorAll("[data-n]").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.disabled) return;
    button.disabled = true;
    total += Number(button.dataset.n);
    added += 1;
    const sum = document.getElementById("sum");
    sum.textContent = added < 4
      ? `${added} of 4 draws added. Running total ${total}.`
      : `The four draws add to ${total}. Their average is ${total / 4}.`;
    if (added === 4) document.getElementById("note").hidden = false;
  });
});
