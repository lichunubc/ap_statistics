/* Reference-group explorer. Each question identifies cells, not stored percentages. */
(() => {
  "use strict";
  const cases = {
    joint: ["app-tea", "all", "Joint share of App and Tea", "Both categories describe the numerator. The whole table is eligible."],
    "tea-app": ["app-tea", "app", "Tea among App", "Start with the App row, then count its Tea orders."],
    "app-tea": ["app-tea", "tea", "App among Tea", "Start with the Tea column, then count its App orders."],
    marginal: ["tea", "all", "Marginal share of Tea", "The Tea column already includes both channels. Compare it with all orders."],
    "tea-counter": ["counter-tea", "counter", "Tea among Counter", "Start with the Counter row, then count its Tea orders."],
    "counter-coffee": ["counter-coffee", "coffee", "Counter among Coffee", "Start with the Coffee column, then count its Counter orders."]
  };
  function start(root) {
    if (root.dataset.enhanced === "true") return;
    const select = root.querySelector("[data-rel22-choice]");
    const display = root.querySelector("[data-rel22-result]");
    const predict = root.querySelector("[data-rel22-predict]");
    const picks = root.querySelector("[data-rel22-picks]");
    const cells = Object.fromEntries(Array.from(root.querySelectorAll("[data-rel22-cell]"),
      c => [c.dataset.rel22Cell, c]));

    function render(guess) {
      const [top, base, question, reason] = cases[select.value];
      const eligible = Number(cells[base].textContent);
      const n = Number(cells[top].textContent);
      const revealed = !predict.checked || guess === base;
      picks.hidden = !predict.checked;
      for (const [key, cell] of Object.entries(cells)) {
        cell.classList.toggle("rel22-mark", revealed && key === top);
        cell.classList.toggle("rel22-base", revealed && key === base);
      }
      if (!revealed) {
        let hint = "Which group are you starting with?";
        if (guess) {
          if (Number(cells[guess]?.textContent) === eligible) {
            hint = "That group has the same size, but it contains different orders. Read the category after “among” again.";
          } else if (base === "all") {
            hint = "“Overall” includes orders from every channel and every drink. Try again.";
          } else if (guess === "all") {
            hint = "“Among” limits which orders are eligible. Look at the named group and try again.";
          } else {
            hint = "Try again. Find the row or column named after “among”.";
          }
        }
        display.textContent = question + ". " + hint;
        return;
      }
      const rounded = (n * 1000) % eligible !== 0;
      const value = Math.round(n * 1000 / eligible) / 10;
      display.textContent = (predict.checked ? "Correct. " : "") + question + " is " +
        n + " / " + eligible + (rounded ? " ≈ " : " = ") + value + "%. " + reason;
    }

    select.addEventListener("change", () => render());
    predict.addEventListener("change", () => render());
    picks.querySelectorAll("[data-ref]").forEach(button =>
      button.addEventListener("click", () => render(button.dataset.ref)));
    root.querySelector("[data-rel22-reset]").addEventListener("click", () => {
      select.value = "joint";
      predict.checked = false;
      render();
    });
    render();
    root.dataset.enhanced = "true";
  }
  function ready() { document.querySelectorAll("[data-rel22]").forEach(start); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready, {once:true});
  else ready();
})();
