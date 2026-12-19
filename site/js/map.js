// Tile map of India: one tile per state or union territory, placed roughly where it lies.
// IndiaMap.draw(host, { places, mode, selected, onSelect, onOpen, counts, compact })
(function () {
  var NS = "http://www.w3.org/2000/svg", C = window.CONFIG;
  var S = 64, G = 7, PAD = 4;

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(e);
    return e;
  }
  function lum(hex) {
    var n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  }

  // Colour schemes: each returns { colour(place), legend: [[colour, label]] }.
  var YEAR_BINS = [[-9999, 1950, "By 1950"], [1951, 1960, "1951–60"], [1961, 1970, "1961–70"], [1971, 1980, "1971–80"], [1981, 2000, "1981–2000"], [2001, 9999, "2001 on"]];
  var COUNT_BINS = [[0, 0, "none yet"], [1, 1, "1"], [2, 3, "2–3"], [4, 6, "4–6"], [7, 10, "7–10"], [11, 9999, "11+"]];
  function binColour(bins, v) {
    for (var i = 0; i < bins.length; i++) if (v >= bins[i][0] && v <= bins[i][1]) return C.RAMP[i];
    return "var(--tile)";
  }
  var MODES = {
    region: {
      label: "Region",
      colour: function (p) { return (C.REGIONS[p.region] || {}).colour || "#cccccc"; },
      legend: function () { return Object.keys(C.REGIONS).map(function (r) { return [C.REGIONS[r].colour, r]; }); }
    },
    formed: {
      label: "Year formed",
      colour: function (p) { return p.start == null ? "var(--tile)" : binColour(YEAR_BINS, p.start); },
      legend: function () { return YEAR_BINS.map(function (b, i) { return [C.RAMP[i], b[2]]; }); }
    },
    written: {
      label: "Entries written so far",
      colour: function (p, counts) { return binColour(COUNT_BINS, counts[p.id] || 0); },
      legend: function () { return COUNT_BINS.map(function (b, i) { return [C.RAMP[i], b[2]]; }); }
    }
  };

  function draw(host, o) {
    host.innerHTML = "";
    var mode = MODES[o.mode] || MODES.region, counts = o.counts || {};
    var cols = 9, rows = 8, W = cols * (S + G) - G + PAD * 2, H = rows * (S + G) - G + PAD * 2;
    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, class: "india", role: "img", "aria-label": "Tile map of India's states and union territories" }, host);
    var tip = document.getElementById("maptip");
    var byId = {};
    o.places.forEach(function (p) { byId[p.id] = p; });

    Object.keys(C.TILES).forEach(function (id) {
      var t = C.TILES[id], p = byId[id];
      if (!p) return;
      var ut = p.type === "union-territory";
      var x = PAD + t[1] * (S + G), y = PAD + t[2] * (S + G);
      var fill = mode.colour(p, counts);
      var dark = fill.charAt(0) === "#" && lum(fill) < 0.5;
      var g = el("g", { class: "tile" + (ut ? " ut" : "") + (o.selected === id ? " sel" : "") + (dark ? " dark" : ""),
        tabindex: 0, role: "button", "aria-label": p.title }, svg);
      var inset = ut ? 9 : 0;
      el("rect", { x: x + inset, y: y + inset, width: S - inset * 2, height: S - inset * 2, rx: ut ? (S - inset * 2) / 2 : 11, style: "fill:" + fill }, g);
      var label = el("text", { x: x + S / 2, y: y + S / 2 + (o.compact ? 5 : 2) }, g);
      label.textContent = t[0];
      if (!o.compact && !ut) {
        var n = counts[id] || 0;
        var sub = el("text", { x: x + S / 2, y: y + S / 2 + 16, class: "sub" }, g);
        sub.textContent = n ? n + (n === 1 ? " entry" : " entries") : "";
      }
      function show(ev) {
        tip.innerHTML = "<b>" + MD.esc(p.title) + "</b>" + (ut ? "Union territory" : "State") +
          (p.facts && p.facts.Capital ? " · capital " + MD.esc(String(p.facts.Capital).replace(/\[\[([a-z0-9-]+)(\|[^\]]+)?\]\]/g, function (_, i) { return (byId[i] || {}).title || i.replace(/-/g, " "); }).split(" (")[0]) : "");
        tip.style.display = "block";
        tip.style.left = Math.min(ev.clientX + 14, window.innerWidth - tip.offsetWidth - 8) + "px";
        tip.style.top = (ev.clientY + 14) + "px";
      }
      g.addEventListener("pointermove", show);
      g.addEventListener("pointerleave", function () { tip.style.display = "none"; });
      g.addEventListener("click", function () { tip.style.display = "none"; (o.onSelect || o.onOpen)(id); });
      g.addEventListener("dblclick", function () { if (o.onOpen) o.onOpen(id); });
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); (o.onSelect || o.onOpen)(id); } });
    });
    // selected tile on top so its outline isn't covered
    var sel = svg.querySelector(".sel"); if (sel) svg.appendChild(sel);

    if (!o.compact) {
      var L = document.createElement("div"); L.className = "legend";
      L.innerHTML = mode.legend().map(function (x) { return '<span><i style="background:' + x[0] + '"></i>' + MD.esc(x[1]) + "</span>"; }).join("") +
        '<span><i style="background:var(--tile);border-radius:50%"></i>round = union territory</span>';
      host.appendChild(L);
    }
    return svg;
  }

  window.IndiaMap = { draw: draw, MODES: MODES };
})();
