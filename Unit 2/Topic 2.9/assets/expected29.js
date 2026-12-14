/* Topic 2.9. All state is local to a single activity on this page. */
(() => {
  "use strict";

  function repairs(root) {
    const counts = [0, 0, 0, 0];
    const cells = [...root.querySelectorAll("[data-count29]")];
    const status = root.querySelector("[data-status29]");
    const initial = status.textContent;

    function show() {
      const hours = counts.reduce((n, count) => n + count, 0);
      const total = counts.reduce((sum, count, x) => sum + count * x, 0);
      cells.forEach((cell, x) => { cell.textContent = counts[x].toLocaleString("en-CA") + " h"; });
      if (!hours) {
        status.textContent = initial;
        return;
      }
      status.textContent = total + (total === 1 ? " repair in " : " repairs in ") +
        hours + (hours === 1 ? " hour. " : " hours. ") +
        "Observed mean " + (total / hours).toFixed(3) + " repairs per hour. Model mean 1.7.";
    }

    root.querySelectorAll("[data-hours]").forEach(button => {
      button.addEventListener("click", () => {
        for (let i = 0; i < Number(button.dataset.hours); i++) {
          const u = Math.random();
          const x = u < 0.10 ? 0 : u < 0.40 ? 1 : u < 0.80 ? 2 : 3;
          counts[x]++;
        }
        show();
      });
    });
    root.querySelector("[data-reset29]").addEventListener("click", () => {
      counts.fill(0);
      show();
    });
    show();
  }

  function packing(root) {
    const choices = [...root.querySelectorAll("[data-gap]")];
    const slider = root.querySelector("input");
    const percent = root.querySelector("[data-percent29]");
    const bars = [...root.querySelectorAll("[data-bar29]")];
    const status = root.querySelector("[data-status29]");
    let gap = 1;

    function show() {
      const middle = Number(slider.value);
      const edge = (100 - middle) / 2;
      const weights = [0, 0, middle, 0, 0];
      weights[2 - gap] = weights[2 + gap] = edge;
      const variance = 2 * edge * gap ** 2 / 100;
      choices.forEach(button => button.setAttribute("aria-pressed", String(Number(button.dataset.gap) === gap)));
      slider.setAttribute("aria-valuetext", middle + " percent");
      percent.textContent = middle + "%";
      bars.forEach((bar, x) => {
        bar.style.setProperty("--prob29", weights[x] + "%");
        bar.firstElementChild.textContent = weights[x] + "%";
      });
      const left = 2 - gap, right = 2 + gap;
      status.textContent = edge + "% each at " + left + " and " + right + " minutes. " +
        "Mean 2 minutes. Variance " + variance.toFixed(2) + " min². Standard deviation " +
        Math.sqrt(variance).toFixed(3) + " min. " +
        (middle === 100 ? "Every order takes exactly 2 extra minutes." :
          "Each outer time contributes " + (variance / 2).toFixed(2) + " min² to the variance.");
    }
    choices.forEach(button => button.addEventListener("click", () => {
      gap = Number(button.dataset.gap);
      show();
    }));
    slider.addEventListener("input", show);
    root.querySelector("[data-reset29]").addEventListener("click", () => {
      gap = 1;
      slider.value = slider.defaultValue;
      show();
    });
    show();
  }

  document.querySelectorAll("[data-expected29]").forEach(root => {
    if (root.dataset.enhanced === "true") return;
    if (root.dataset.expected29 === "repairs") repairs(root);
    else packing(root);
    root.querySelector(".expected29-screen").hidden = false;
    root.dataset.enhanced = "true";
  });
})();
