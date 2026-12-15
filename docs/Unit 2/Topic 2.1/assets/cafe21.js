/* Paired bars from the lesson's two-way table. */
(() => {
  "use strict";
  function setup(root) {
    if (root.dataset.enhanced === "true") return;
    const plot = root.querySelector("[data-cafe21-bars]");
    const status = root.querySelector("[data-cafe21-status]");
    const table = document.querySelector(".cafe21-data table");
    if (!plot || !status || !table) return;

    const drinks = Array.from(table.tHead.rows[0].cells, c => c.textContent.trim()).slice(1, -1);
    const groups = Array.from(table.tBodies[0].rows).slice(0, -1).map(row => ({
      name: row.cells[0].textContent.trim(),
      counts: Array.from(row.cells, c => Number(c.textContent.trim())).slice(1, -1),
      total: Number(row.cells[row.cells.length - 1].textContent.trim())
    }));
    if (!drinks.length || !groups.length || groups.some(g =>
      g.counts.length !== drinks.length || !(g.total > 0) ||
      g.counts.reduce((a, b) => a + b, 0) !== g.total)) return;
    const maxCount = Math.max(...groups.flatMap(g => g.counts));
    const percent = (n, total) => Math.round(1000 * n / total) / 10 + "%";

    function draw(mode) {
      const pct = mode === "percent";
      plot.replaceChildren();
      drinks.forEach((drink, index) => {
        const label = document.createElement("strong");
        label.textContent = drink;
        label.className = "cafe21-drink";
        plot.append(label);
        for (const group of groups) {
          const n = group.counts[index];
          const row = document.createElement("div");
          row.className = "cafe21-row";
          row.dataset.channel = group.name;
          const channel = document.createElement("span");
          channel.textContent = group.name;
          const track = document.createElement("div");
          track.className = "cafe21-track";
          const fill = document.createElement("span");
          fill.className = "cafe21-fill";
          fill.style.width = 100 * n / (pct ? group.total : maxCount) + "%";
          track.append(fill);
          const value = document.createElement("strong");
          value.textContent = pct ? percent(n, group.total) : String(n);
          row.append(channel, track, value);
          plot.append(row);
        }
      });
      status.textContent = pct
        ? groups.map(g => "Within " + g.name + ": " +
            drinks.map((d, i) => d + " " + percent(g.counts[i], g.total)).join(", ") + ".").join(" ") +
            " Each track runs from 0% to 100%."
        : groups.map(g => g.name + " has " + g.total + " orders.").join(" ") +
            " Each track runs from 0 to " + maxCount + " orders.";
      root.querySelectorAll("[data-view]").forEach(btn =>
        btn.setAttribute("aria-pressed", String(btn.dataset.view === mode)));
    }
    root.querySelectorAll("[data-view]").forEach(btn =>
      btn.addEventListener("click", () => draw(btn.dataset.view)));
    draw("counts");
    root.dataset.enhanced = "true";
  }
  function init() { document.querySelectorAll("[data-cafe21]").forEach(setup); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, {once: true});
  else init();
})();
