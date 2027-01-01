// Timeline: an overview of every age, or one era up close. Every bar and dot carries its name.
// Timeline.draw(host, { entries, themes, era, states, onOpen })   era = null for the overview
(function () {
  var NS = "http://www.w3.org/2000/svg", C = window.CONFIG;
  var ROW = 23, BAR = 17, PAD = 8, HEAD = 22;
  var pen = document.createElement("canvas").getContext("2d");

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(e);
    return e;
  }
  function year(y) { return y == null ? "" : y < 0 ? (-y) + " BCE" : String(y); }
  function span(e) { return year(e.start) + (e.end != null && e.end !== e.start ? "–" + year(e.end) : ""); }
  function inEra(e, era) {
    var end = e.end != null ? e.end : e.start;
    return e.start != null && e.start < era.to && (end > era.from || e.start >= era.from || era === C.ERAS[0]);
  }
  // State histories carry a region; a few southern kingdoms shaped the whole country.
  function national(e) { return !e.region || C.TIMELINE_ALSO.indexOf(e.id) >= 0; }
  function isMoment(e) { return e.end == null || e.end <= e.start || /^(event|election|war-or-operation)$/.test(e.type); }

  function scale(era, W) {
    var E = C.ERAS;
    if (era) return function (y) { return Math.max(0, Math.min(1, (y - era.from) / (era.to - era.from))) * W; };
    return function (y) {
      y = Math.max(E[0].from, Math.min(E[E.length - 1].to, y));
      for (var i = 0; i < E.length - 1 && y >= E[i].to; i++);
      return (i + (y - E[i].from) / (E[i].to - E[i].from)) * W / E.length;
    };
  }
  function ticks(era, W) {
    if (!era) return C.ERAS.map(function (e) { return e.from; });
    var len = era.to - era.from, want = W < 560 ? 4 : 8;
    var step = [10, 20, 25, 50, 100, 200, 500, 1000].filter(function (s) { return len / s <= want; })[0] || 1000;
    var out = [];
    for (var y = Math.ceil(era.from / step) * step; y < era.to; y += step) if (y !== 0) out.push(y);
    return out;
  }

  function draw(host, o) {
    host.innerHTML = "";
    var W = Math.max(300, host.clientWidth), ink = {}, tip = document.getElementById("maptip");
    var x = scale(o.era, W);
    o.themes.forEach(function (t) { ink[t.id] = t.ink; });
    pen.font = "600 12px " + getComputedStyle(document.body).fontFamily;

    var shown = o.entries.filter(function (e) {
      return e.start != null && C.TIMELINE_THEMES.indexOf(e.theme) >= 0 && (o.states || national(e)) && (!o.era || inEra(e, o.era));
    });
    var lanes = [
      { title: "Kingdoms and ages", items: shown.filter(function (e) { return !isMoment(e); }) },
      { title: "Turning points", items: o.era ? shown.filter(isMoment) : [] }
    ].filter(function (l) { return l.items.length; });

    // lay out: a mark and its name share a row with others only if nothing touches
    lanes.forEach(function (L) {
      var rows = [];
      L.items.sort(function (a, b) { return a.start - b.start || (b.end || 0) - (a.end || 0); }).forEach(function (e) {
        var m = { e: e, dot: e.end == null || e.end <= e.start }, tw = pen.measureText(e.title).width + 2;
        m.x0 = x(e.start); m.x1 = m.dot ? m.x0 + 10 : Math.max(x(e.end), m.x0 + 8);
        if (m.x1 > W) { m.x0 -= m.x1 - W; m.x1 = W; }
        if (!m.dot && m.x1 - m.x0 >= tw + 14) m.tx = m.x0 + 7;
        else if (m.x1 + 5 + tw <= W) m.tx = m.x1 + 5;
        else m.tx = Math.max(0, m.x0 - 5 - tw);
        var from = Math.min(m.x0, m.tx), to = Math.max(m.x1, m.tx + tw);
        for (var r = 0; ; r++) {
          rows[r] = rows[r] || [];
          if (rows[r].every(function (s) { return to + 8 <= s[0] || from >= s[1] + 8; })) break;
        }
        rows[r].push([from, to]); m.row = r; (L.marks = L.marks || []).push(m);
      });
      L.h = HEAD + rows.length * ROW + PAD;
    });

    var H = 20 + lanes.reduce(function (s, l) { return s + l.h + 8; }, 0);
    var svg = el("svg", { width: W, height: H, viewBox: "0 0 " + W + " " + H, class: "lanes", role: "group", "aria-label": "Timeline" }, host);
    var bg = el("g", {}, svg);
    ticks(o.era, W).forEach(function (y) {
      var tx = x(y);
      if (tx > 1) el("line", { x1: tx, y1: 16, x2: tx, y2: H, class: "era-sep" }, bg);
      if (tx < W - 46) el("text", { x: tx + (tx > 1 ? 4 : 0), y: 11, class: "tick" }, bg).textContent = year(y);
    });
    var yy = 20;
    lanes.forEach(function (L) {
      el("text", { x: 0, y: yy + 13, class: "lane-label" }, svg).textContent = L.title;
      L.marks.forEach(function (m) {
        var e = m.e, top = yy + HEAD + m.row * ROW, mid = top + BAR / 2, colour = ink[e.theme] || "#666";
        var g = el("g", { class: "mark", tabindex: 0, role: "link", "aria-label": e.title + ", " + span(e) }, svg);
        if (m.dot) el("circle", { cx: m.x0 + 5, cy: mid, r: 4.5, fill: colour }, g);
        else el("rect", { x: m.x0, y: top, width: m.x1 - m.x0, height: BAR, rx: 4, fill: colour, "fill-opacity": .24 }, g);
        el("text", { x: m.tx, y: mid + 4, class: "mark-name" }, g).textContent = e.title;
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
      yy += L.h + 8;
    });
  }

  window.Timeline = { draw: draw, inEra: inEra, national: national, year: year, span: span };
})();
