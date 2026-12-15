/* Rescore the same independent three-toss trials under either event. */
(() => {
  "use strict";
  const node = (tag, attrs = {}, text) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, String(value));
    if (text !== undefined) el.textContent = text;
    return el;
  };

  function install(root) {
    if (root.dataset.enhanced === "true") return;
    const field = key => root.querySelector("[data-sim23-" + key + "]");
    const plot = field("plot");
    const history = [];
    let last = "";
    let chart = null;

    function drawChart() {
      if (!chart) return;
      const {points, model, trials} = chart;
      const w = Math.max(205, Math.floor(plot.clientWidth - 18));
      const h = w < 380 ? 204 : 250;
      const left = 44, right = w - 12, top = 33, bottom = h - 39;
      const x = index => left + (right - left) * index / trials;
      const y = value => bottom - (bottom - top) * value;
      const svg = node("svg", {viewBox: "0 0 " + w + " " + h, "aria-hidden": "true", focusable: "false"});
      function label(tx, ty, text, anchor = "start") {
        svg.append(node("text", {x: tx, y: ty, "text-anchor": anchor, fill: "#244451", "font-size": 13}, text));
      }
      label(5, 16, "Running proportion");
      for (const value of [0, 0.25, 0.5, 0.75, 1]) {
        svg.append(node("line", {x1: left, x2: right, y1: y(value), y2: y(value),
          stroke: value === 0 ? "#647781" : "#d8e3e8"}));
        label(left - 6, y(value) + 4, value.toFixed(2), "end");
      }
      svg.append(node("line", {x1: left, x2: right, y1: y(model), y2: y(model),
        stroke: "#006a70", "stroke-width": 2, "stroke-dasharray": "6 4"}));
      const coords = points.map(([i, v]) => x(i) + "," + y(v)).join(" ");
      svg.append(node("polyline", {points: coords, fill: "none", stroke: "#905410",
        "stroke-width": 2.2, "stroke-linejoin": "round"}));
      const [, current] = points[points.length - 1];
      svg.append(node("circle", {cx: right, cy: y(current), r: 4.4, fill: "#905410", stroke: "white"}));
      label(left, bottom + 16, "0");
      if (trials >= 4 && w > 300) {
        const half = Math.floor(trials / 2);
        label(x(half), bottom + 16, String(half), "middle");
      }
      label(right, bottom + 16, String(trials), "end");
      label(w / 2, h - 3, "Completed trials", "middle");
      plot.replaceChildren(svg);
    }

    function render() {
      const exact = root.querySelector('input[value="exact"]').checked;
      const event = exact ? "exactly two heads" : "at least two heads";
      const model = exact ? 3 / 8 : 4 / 8;
      const success = heads => exact ? heads === 2 : heads >= 2;
      const trials = history.length;
      let hits = 0, triples = 0;
      const points = [];
      const stride = Math.max(1, Math.ceil(trials / 500));
      history.forEach((heads, i) => {
        if (success(heads)) hits++;
        if (heads === 3) triples++;
        if (i < 30 || i % stride === 0 || i === trials - 1) points.push([i + 1, hits / (i + 1)]);
      });
      const estimate = trials ? (hits / trials).toFixed(3) : "—";
      field("total").textContent = String(trials);
      field("hits").textContent = String(hits);
      field("share").textContent = estimate;
      field("model").textContent = model.toFixed(3);
      if (!trials) {
        chart = null;
        field("status").textContent = "No trials yet. Run one trial to start.";
        field("last").textContent = "Last complete trial: none yet.";
        field("difference").textContent = "";
        plot.replaceChildren(Object.assign(document.createElement("p"),
          {textContent: "The graph will show how your estimate changes as trials accumulate."}));
        plot.setAttribute("aria-label", "No simulated trials yet.");
        return;
      }
      const outcome = success(history[trials - 1]) ? "success" : "failure";
      const sameDisplay = exact && triples > 0 && ((hits + triples) / trials).toFixed(3) === estimate;
      const rounding = sameDisplay ? " Both estimates round to " + estimate + ", but they differ by " + triples + "/" + trials + " because of HHH." : "";
      field("status").textContent = hits + " of " + trials + (trials === 1 ? " trial had " : " trials had ") + event +
        ". The estimate is " + estimate + " and the dashed model line is at " + model.toFixed(3) + "." + rounding;
      field("last").textContent = "Last complete trial: " + last + " (" + outcome + ").";
      field("difference").textContent = exact ?
        "Only HHH changes from success to failure. It appeared " + triples +
        (triples === 1 ? " time. " : " times. ") + "The gap between the estimates is " + triples + " / " + trials + "." : "";
      plot.setAttribute("aria-label", "After " + trials + (trials === 1 ? " completed three-toss trial, " : " completed three-toss trials, ") +
        hits + " had " + event + ". The running proportion is " + estimate +
        ". The dashed model reference is " + model.toFixed(3) + ".");
      chart = {points, model, trials};
      drawChart();
    }

    function run(n) {
      for (let i = 0; i < n; i++) {
        last = "";
        let heads = 0;
        for (let toss = 0; toss < 3; toss++) {
          const c = Math.random() < 0.5 ? "H" : "T";
          last += c;
          if (c === "H") heads++;
        }
        history.push(heads);
      }
      render();
    }

    root.querySelectorAll("[data-sim23-n]").forEach(b =>
      b.addEventListener("click", () => run(Number(b.dataset.sim23N))));
    root.querySelectorAll('input[name="sim23-event"]').forEach(radio =>
      radio.addEventListener("change", render));
    field("reset").addEventListener("click", () => {
      history.length = 0;
      last = "";
      root.querySelector('input[value="atleast"]').checked = true;
      render();
    });
    root.dataset.enhanced = "true";
    render();
    if ("ResizeObserver" in window) new ResizeObserver(drawChart).observe(plot);
  }

  function start() { document.querySelectorAll("[data-sim23]").forEach(install); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, {once:true});
  else start();
})();
