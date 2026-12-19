// Timeline: equal-width eras across, one lane per kind of entry; bars for periods, dots for moments.
// Timeline.draw(host, { entries, themes, era, onEra, onOpen })
(function () {
  var NS = "http://www.w3.org/2000/svg", C = window.CONFIG;
  var W = 1200, LABEL = 150, ROW = 15, LANE_PAD = 10;

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(e);
    return e;
  }
  function eraIndex(y) {
    for (var i = 0; i < C.ERAS.length; i++) if (y < C.ERAS[i].to) return Math.max(0, i);
    return C.ERAS.length - 1;
  }
  function x(y) {
    var eraW = (W - LABEL) / C.ERAS.length;
    y = Math.max(C.ERAS[0].from, Math.min(C.ERAS[C.ERAS.length - 1].to, y));
    var i = eraIndex(y), e = C.ERAS[i];
    return LABEL + (i + (y - e.from) / (e.to - e.from)) * eraW;
  }
  function year(y) { return y == null ? "" : y < 0 ? (-y) + " BCE" : String(y); }
  function span(e) { return year(e.start) + (e.end != null && e.end !== e.start ? "–" + year(e.end) : ""); }

  function draw(host, o) {
    host.innerHTML = "";
    var ink = {};
    o.themes.forEach(function (t) { ink[t.id] = t.ink; });
    var dated = o.entries.filter(function (e) { return e.start != null; });
    var tip = document.getElementById("maptip");

    // era buttons, aligned with the chart columns
    var bar = document.createElement("div");
    bar.className = "eras";
    bar.style.gridTemplateColumns = (LABEL / W * 100) + "% repeat(" + C.ERAS.length + ", 1fr)";
    bar.innerHTML = "<div></div>" + C.ERAS.map(function (e) {
      return '<button class="era' + (o.era === e.id ? " on" : "") + '" data-era="' + e.id + '"><b>' + e.title + "</b><span>" + e.span + "</span></button>";
    }).join("");
    bar.addEventListener("click", function (ev) { var b = ev.target.closest("[data-era]"); if (b) o.onEra(b.dataset.era); });
    host.appendChild(bar);

    // lay out lanes: greedy sub-rows so marks don't overlap
    var lanes = C.LANES.map(function (L) {
      var items = dated.filter(function (e) { return L.themes.indexOf(e.theme) >= 0; })
        .sort(function (a, b) { return a.start - b.start; });
      var rowsEnd = [];
      items.forEach(function (e) {
        var x0 = x(e.start), x1 = e.end != null && e.end > e.start ? Math.max(x(e.end), x0 + 8) : x0 + 10;
        var r = 0; while (r < rowsEnd.length && rowsEnd[r] > x0 - (L.slim ? 2 : 4)) r++;
        rowsEnd[r] = x1; e._row = r; e._x0 = x0; e._x1 = x1;
      });
      return { title: L.title, items: items, rows: Math.max(1, rowsEnd.length), row: L.slim ? 7 : ROW, bar: L.slim ? 4 : 10 };
    });
    var H = 22 + lanes.reduce(function (s, l) { return s + l.rows * l.row + LANE_PAD * 2 + 4; }, 0);
    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, class: "lanes", role: "img", "aria-label": "Timeline of dated entries by era" }, host);

    if (o.era) {
      var ei = C.ERAS.map(function (e) { return e.id; }).indexOf(o.era), ew = (W - LABEL) / C.ERAS.length;
      el("rect", { x: LABEL + ei * ew, y: 0, width: ew, height: H, class: "era-shade" }, svg);
    }
    var yy = 0;
    lanes.forEach(function (L) {
      var h = L.rows * L.row + LANE_PAD * 2;
      el("rect", { x: LABEL, y: yy, width: W - LABEL, height: h, rx: 8, class: "lane-bg" }, svg);
      var t = el("text", { x: 0, y: yy + h / 2 + 4, class: "lane-label" }, svg); t.textContent = L.title;
      L.items.forEach(function (e) {
        var cy = yy + LANE_PAD + e._row * L.row + L.row / 2, colour = ink[e.theme] || "#666";
        var g = el("g", { class: "mark", tabindex: 0 }, svg), isSpan = e.end != null && e.end > e.start;
        if (isSpan) el("rect", { x: e._x0, y: cy - L.bar / 2, width: Math.max(6, e._x1 - e._x0), height: L.bar, rx: L.bar / 2, fill: colour, opacity: .8 }, g);
        else el("circle", { cx: e._x0, cy: cy, r: 5, fill: colour }, g);
        g.addEventListener("pointermove", function (ev) {
          tip.innerHTML = "<b>" + MD.esc(e.title) + "</b>" + span(e);
          tip.style.display = "block";
          tip.style.left = Math.min(ev.clientX + 14, window.innerWidth - tip.offsetWidth - 8) + "px";
          tip.style.top = (ev.clientY + 14) + "px";
        });
        g.addEventListener("pointerleave", function () { tip.style.display = "none"; });
        g.addEventListener("click", function () { tip.style.display = "none"; o.onOpen(e.id); });
        g.addEventListener("keydown", function (ev) { if (ev.key === "Enter") o.onOpen(e.id); });
      });
      yy += h + 4;
    });
    // era separators and year ticks
    C.ERAS.forEach(function (e, i) {
      var ex = x(e.from);
      if (i) el("line", { x1: ex, y1: 0, x2: ex, y2: yy, class: "era-sep" }, svg);
      var t = el("text", { x: ex + 4, y: yy + 14, class: "tick" }, svg); t.textContent = year(e.from);
    });
    return svg;
  }

  window.Timeline = { draw: draw, eraIndex: eraIndex, year: year, span: span };
})();
