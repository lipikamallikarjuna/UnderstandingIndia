// Understanding India — the browsing app. Reads data/library.json (built by tools/build.py).
(function () {
  var C = window.CONFIG, esc = MD.esc, L = null, GEO = null, byId = {}, titles = {}, typeLabel = {}, themeById = {};
  var app = document.getElementById("app");
  var state = { mapMode: "region" };

  // ---------------------------------------------------------------- helpers
  function plain(s) {
    return String(s).replace(/\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g, function (_, id, t) { return t || titles[id] || id.replace(/-/g, " "); });
  }
  function inline(s) { return MD.render(String(s), titles).replace(/^<p>|<\/p>$/g, ""); }
  function tstyle(themeId) { var t = themeById[themeId] || {}; return ' style="--ink0:' + t.ink + ";--tint0:" + t.tint + '"'; }
  function badge(s) { var x = C.STATUS[s] || {}; return '<span class="badge s-' + s + '" title="' + esc(x.note || "") + '">' + esc(x.label || s) + "</span>"; }
  function isPlace(e) { return e && (e.type === "state" || e.type === "union-territory"); }
  function places() { return L.entries.filter(isPlace); }
  function editUrl(e) { return "https://github.com/" + C.REPO + "/edit/" + C.BRANCH + "/" + e.path; }
  function issueUrl(tpl, title) { return "https://github.com/" + C.REPO + "/issues/new?template=" + tpl + "&title=" + encodeURIComponent(title); }
  function item(e) {
    return '<a class="item" href="#/e/' + e.id + '"' + tstyle(e.theme) + "><small>" + esc(typeLabel[e.type] || e.type) + "</small><b>" + esc(e.title) + "</b><span>" + esc(plain(e.summary)) + "</span></a>";
  }
  function items(list) { return list.length ? '<div class="items">' + list.map(item).join("") + "</div>" : '<p class="muted">Nothing here yet.</p>'; }
  // A long theme list on a place page is split by kind (food, festivals...), overview entries first.
  function byKind(g) {
    var first = function (list) { return list.slice().sort(function (a, b) { return (b.tags.indexOf("overview") >= 0) - (a.tags.indexOf("overview") >= 0); }); };
    if (g.list.length <= 6) return items(first(g.list));
    var kinds = [];
    g.list.forEach(function (e) { if (kinds.indexOf(e.type) < 0) kinds.push(e.type); });
    var size = function (k) { return g.list.filter(function (e) { return e.type === k; }); };
    kinds.sort(function (a, b) { return size(b).length - size(a).length; });
    return kinds.map(function (k) { return '<h3 class="kindhead">' + esc(typeLabel[k] || k) + "</h3>" + items(first(size(k))); }).join("");
  }
  function linkedTo(id) {  // entries that point to this one, plus entries that list it as their place
    var set = {};
    (byId[id].linked_from || []).forEach(function (x) { set[x] = 1; });
    L.entries.forEach(function (e) { if (e.states.indexOf(id) >= 0) set[e.id] = 1; });
    return Object.keys(set).map(function (x) { return byId[x]; }).filter(function (e) { return e && !isPlace(e); });
  }
  function counts() {
    var c = {};
    places().forEach(function (p) { c[p.id] = linkedTo(p.id).length; });
    return c;
  }
  function groupByTheme(list) {
    return L.themes.map(function (t) { return { t: t, list: list.filter(function (e) { return e.theme === t.id; }) }; })
      .filter(function (g) { return g.list.length; });
  }
  function factTiles(e, keys, wide) {
    return keys.map(function (k) {
      var v = e.facts[k];
      return '<div class="fact' + (wide && wide.indexOf(k) >= 0 ? " wide" : "") + '"><span>' + esc(k) + "</span><b>" + (v ? inline(v) : '<em class="gap">not filled yet</em>') + "</b></div>";
    }).join("");
  }

  // ---------------------------------------------------------------- home: the map
  function home(selected) {
    var P = places(), sel = selected && byId[selected];
    var nStates = P.filter(function (p) { return p.type === "state"; }).length;
    var html = '<div class="homehead"><div><h1>Understanding India</h1><p class="lead">Every state and union territory: its languages, festivals, food, history, people and politics, with sources for everything.</p></div>' +
      '<div class="stats"><div><b>' + nStates + "</b><span>states</span></div><div><b>" + (P.length - nStates) + "</b><span>union territories</span></div><div><b>" +
      L.entries.length + "</b><span>entries</span></div></div></div>" +
      '<div class="home"><div class="card mapcard"><div class="maptools"><b>Choose a state</b><label>Colour by <select id="mapMode">' +
      Object.keys(IndiaMap.MODES).map(function (k) { return '<option value="' + k + '"' + (k === state.mapMode ? " selected" : "") + ">" + IndiaMap.MODES[k].label + "</option>"; }).join("") +
      '</select></label></div><div id="map"></div><p class="mapnote">' + (GEO ? "Boundaries traced from the Survey of India's Political Map of India (January 2026). Click a state to see it here; double-click to open it." : "Each tile is one state or union territory, placed roughly where it lies.") + '</p></div>' +
      '<div class="panel">' + (sel ? panel(sel) : welcome()) + "</div></div>" +
      '<div class="section-h"><h2>Explore by theme</h2><a href="#/explore" class="small">Everything →</a></div>' + themeGrid();
    app.innerHTML = html;
    IndiaMap.draw(document.getElementById("map"), {
      places: P, mode: state.mapMode, selected: selected, counts: counts(), geo: GEO,
      onSelect: function (id) { location.hash = "#/map/" + id; },
      onOpen: function (id) { location.hash = "#/e/" + id; }
    });
    document.getElementById("mapMode").addEventListener("change", function (ev) { state.mapMode = ev.target.value; home(selected); });
  }
  function welcome() {
    return '<div class="card"><span class="kind" style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--text-2)">Start here</span>' +
      "<h2>Pick a state on the map</h2><p class=muted>Click a state to see it at a glance; open it for everything written about it so far. The smallest ones have a circle to click.</p>" +
      "<h3>Or begin with what India lives by</h3><div class=chiplist>" + C.BEGIN_WITH.filter(function (b) { return byId[b[0]]; }).map(function (b) { return '<a class="chip" href="#/e/' + b[0] + '">' + esc(b[1]) + "</a>"; }).join("") + "</div>" +
      "<h3>Or go by theme</h3><div class=chiplist>" + L.themes.map(function (t) { return '<a class="chip" href="#/t/' + t.id + '"' + tstyle(t.id) + ">" + esc(t.title) + "</a>"; }).join("") + "</div>" +
      '<h3>Or by time</h3><p class=small><a href="#/timeline">The timeline</a> runs from the Indus cities to today, era by era.</p></div>';
  }
  function panel(p) {
    var linked = linkedTo(p.id), groups = groupByTheme(linked);
    return '<div class="card"><span class="kind">' + esc(typeLabel[p.type]) + " · " + esc(p.region || "") + "</span><h2>" + esc(p.title) + "</h2>" +
      '<div class="facts">' + factTiles(p, ["Capital", "Official language(s)", "Formed", "Known for"], ["Formed", "Known for"]) + "</div>" +
      (groups.length ? "<h3>In the library</h3><div class=chiplist>" + groups.map(function (g) {
        return '<a class="chip" href="#/e/' + p.id + "#" + g.t.id + '"' + tstyle(g.t.id) + ">" + esc(g.t.title) + " · " + g.list.length + "</a>";
      }).join("") + "</div>" : '<p class="muted small">Nothing written about this place yet beyond the basics. <a target="_blank" rel="noopener" href="' + issueUrl("1_add_entry.yml", "Add: " + p.title + " — ") + '">Suggest something</a>.</p>') +
      '<div class="actions"><a class="btn primary" href="#/e/' + p.id + '">Open ' + esc(p.title) + ' →</a><a class="btn" href="#/">Clear</a></div></div>';
  }
  function themeGrid() {
    return '<div class="themegrid">' + L.themes.map(function (t) {
      var n = L.entries.filter(function (e) { return e.theme === t.id; }).length;
      return '<a class="tcard" href="#/t/' + t.id + '"' + tstyle(t.id) + "><b>" + esc(t.title) + "</b><span>" + esc(t.about) + "</span><em>" + n + (n === 1 ? " entry" : " entries") + "</em></a>";
    }).join("") + "</div>";
  }

  // ---------------------------------------------------------------- state page
  function placePage(p) {
    var linked = linkedTo(p.id), groups = groupByTheme(linked);
    var html = '<p class="crumbs"><a href="#/">Map</a> › ' + esc(p.region || "") + " › " + esc(p.title) + "</p>" +
      '<div class="hero"' + tstyle("land-and-people") + '><div class="hero-split"><div><span class="kind">' + esc(typeLabel[p.type]) + " · " + esc(p.region || "") + "</span><h1>" + esc(p.title) + "</h1><p>" + esc(plain(p.summary)) + "</p>" +
      '<div class="facts three">' + factTiles(p, ["Capital", "Formed", "Official language(s)", "Known for"], ["Known for"]) + "</div>" +
      '<div class="meta">' + badge(p.status) + " Updated " + esc(p.updated) + "</div></div>" +
      '<div id="minimap"></div></div></div>' +
      '<div class="page"><div>' +
      (groups.length ? groups.map(function (g) { return '<section id="' + g.t.id + '"><h2>' + esc(g.t.title) + "</h2>" + byKind(g) + "</section>"; }).join("") : "") +
      '<section><h2>About ' + esc(p.title) + '</h2><div class="prose">' + MD.render(p.body, titles) + "</div></section>" +
      sourcesBlock(p) + "</div>" + sideBlock(p, true) + "</div>";
    app.innerHTML = html;
    IndiaMap.draw(document.getElementById("minimap"), { places: places(), mode: "region", selected: p.id, compact: true, geo: GEO, onOpen: function (id) { location.hash = "#/e/" + id; } });
  }

  // ---------------------------------------------------------------- entry page
  function entryPage(id) {
    var e = byId[id];
    if (!e) return missingPage(id);
    if (isPlace(e)) return placePage(e);
    var t = themeById[e.theme], type = L.types[e.type] || { required: [], suggested: [] };
    var keys = Object.keys(e.facts).filter(function (k) { return e.facts[k] !== ""; });
    if (e.tags.indexOf("overview") < 0) type.required.concat(type.suggested).forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); });
    var when = e.start != null ? Timeline.span(e) : "";
    app.innerHTML = '<p class="crumbs"><a href="#/">Map</a> › <a href="#/t/' + t.id + '">' + esc(t.title) + '</a> › <a href="#/t/' + t.id + "/" + e.type + '">' + esc(typeLabel[e.type]) + "</a></p>" +
      '<div class="hero"' + tstyle(e.theme) + '><span class="kind">' + esc(typeLabel[e.type]) + (when ? " · " + when : "") + "</span><h1>" + esc(e.title) + "</h1><p>" + esc(plain(e.summary)) + "</p>" +
      (keys.length ? '<div class="facts">' + factTiles(e, keys) + "</div>" : "") +
      '<div class="meta">' + badge(e.status) + " Updated " + esc(e.updated) + (e.tags.length ? " · " + e.tags.map(function (x) { return '<a href="#/search/' + encodeURIComponent(x) + '">' + esc(x) + "</a>"; }).join(", ") : "") + "</div></div>" +
      '<div class="page"><div><div class="prose">' + MD.render(e.body, titles) + "</div>" + sourcesBlock(e) + "</div>" + sideBlock(e) + "</div>";
  }
  function sourcesBlock(e) {
    return '<section class="prose"><h2>Sources</h2><ol class="sources">' + e.sources.map(function (s) {
      return "<li>" + (s.url ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.title) + "</a>" : esc(s.title)) + "</li>";
    }).join("") + '</ol><div class="actions"><a class="btn" target="_blank" rel="noopener" href="' + editUrl(e) + '">Edit this entry</a>' +
      '<a class="btn" target="_blank" rel="noopener" href="' + issueUrl("2_correction.yml", "Correction: " + e.title) + '">Report a mistake</a></div></section>';
  }
  function sideBlock(e, isPlacePage) {
    var rel = e.related.filter(function (x, i, a) { return a.indexOf(x) === i; });
    var placesHere = e.states.map(function (x) { return byId[x]; }).filter(Boolean);
    var from = (e.linked_from || []).map(function (x) { return byId[x]; }).filter(function (x) { return x && !isPlace(x); });
    function li(x) { return '<li><a class="' + (byId[x] ? "" : "missing") + '" href="#/e/' + x + '">' + esc(titles[x] || x.replace(/-/g, " ")) + "</a></li>"; }
    return '<aside class="side">' +
      (placesHere.length ? '<div class="card"><h3>Where</h3><ul>' + placesHere.map(function (p) { return li(p.id); }).join("") + "</ul></div>" : "") +
      (rel.length ? '<div class="card"><h3>Related</h3><ul>' + rel.map(li).join("") + "</ul></div>" : "") +
      (from.length && !isPlacePage ? '<div class="card"><h3>Mentioned in</h3><ul>' + from.map(function (x) { return li(x.id); }).join("") + "</ul></div>" : "") +
      '<div class="card"><h3>How reliable</h3><p class="small" style="margin:0">' + badge(e.status) + " " + esc((C.STATUS[e.status] || {}).note || "") + "</p></div></aside>";
  }
  function missingPage(id) {
    var w = L.wanted.filter(function (x) { return x.id === id; })[0];
    app.innerHTML = '<p class="crumbs"><a href="#/">Map</a></p><div class="hero"><span class="kind">Not written yet</span><h1>' + esc(id.replace(/-/g, " ")) + "</h1><p>Other entries point here, but nobody has written it yet.</p></div>" +
      (w ? "<p>Mentioned in: " + w.wanted_by.map(function (x) { return '<a href="#/e/' + x + '">' + esc(titles[x] || x) + "</a>"; }).join(", ") + "</p>" : "") +
      '<a class="btn primary" target="_blank" rel="noopener" href="' + issueUrl("1_add_entry.yml", "Add: " + id) + '">Suggest content for it</a>';
  }

  // ---------------------------------------------------------------- theme, explore, search
  function themePage(id, type) {
    var t = themeById[id]; if (!t) return notFound();
    var list = L.entries.filter(function (e) { return e.theme === id; });
    var present = t.types.filter(function (ty) { return list.some(function (e) { return e.type === ty; }); });
    var shown = type ? list.filter(function (e) { return e.type === type; }) : list;
    app.innerHTML = '<p class="crumbs"><a href="#/">Map</a> › ' + esc(t.title) + "</p>" +
      '<div class="hero"' + tstyle(id) + '><span class="kind">Theme · ' + list.length + " entries</span><h1>" + esc(t.title) + "</h1><p>" + esc(t.about) + "</p></div>" +
      '<div class="chiplist"' + tstyle(id) + '><a class="chip' + (type ? "" : " on") + '" href="#/t/' + id + '">All</a>' +
      present.map(function (ty) { return '<a class="chip' + (ty === type ? " on" : "") + '" href="#/t/' + id + "/" + ty + '">' + esc(typeLabel[ty]) + "</a>"; }).join("") + "</div>" +
      (id === "land-and-people" && !type ? '<p><a href="#/">See the states and union territories on the map →</a></p>' : "") +
      present.filter(function (ty) { return !type || ty === type; }).map(function (ty) {
        var group = shown.filter(function (e) { return e.type === ty; });
        if (ty === "state" || ty === "union-territory") group = group.slice().sort(function (a, b) { return a.title < b.title ? -1 : 1; });
        return "<h2>" + esc(typeLabel[ty]) + ' <span class="muted small">' + group.length + "</span></h2>" + items(group);
      }).join("") +
      '<p class="muted small" style="margin-top:24px">This theme can also hold: ' + t.types.filter(function (ty) { return present.indexOf(ty) < 0; }).map(function (ty) { return esc(typeLabel[ty]); }).join(" · ") + "</p>";
  }
  function explore() {
    var recent = L.entries.filter(function (e) { return !isPlace(e); }).sort(function (a, b) { return a.updated < b.updated ? 1 : a.updated > b.updated ? -1 : 0; }).slice(0, 9);
    app.innerHTML = '<h1>Explore</h1><p class="lead">Ten themes, from festivals and philosophy to defence and the economy.</p>' + themeGrid() +
      "<h2>Recently added</h2>" + items(recent) +
      '<h2>Help wanted <span class="muted small">' + L.wanted.length + '</span></h2><p class="muted">Topics other entries already point to, but nobody has written yet.</p>' +
      (L.wanted.length ? '<div class="chiplist">' + L.wanted.map(function (w) { return '<a class="chip off" href="#/e/' + w.id + '">' + esc(w.id.replace(/-/g, " ")) + "</a>"; }).join("") + "</div>" : "<p>None right now.</p>");
  }
  function search(q) {
    q = (q || "").trim().toLowerCase();
    document.getElementById("q").value = q;
    if (!q) return home();
    var words = q.split(/\s+/);
    var scored = L.entries.map(function (e) {
      var title = e.title.toLowerCase(), tags = e.tags.join(" ").toLowerCase();
      var hay = [e.title, e.summary, tags, e.region, JSON.stringify(e.facts), e.body].join(" ").toLowerCase(), s = 0;
      words.forEach(function (w) { if (title.indexOf(w) >= 0) s += 5; if (tags.indexOf(w) >= 0) s += 3; if (hay.indexOf(w) >= 0) s += 1; else s -= 100; });
      return { e: e, s: s };
    }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s; });
    app.innerHTML = '<p class="crumbs"><a href="#/">Map</a> › Search</p><h1>“' + esc(q) + '”</h1><p class="muted">' + scored.length + " results</p>" + items(scored.map(function (x) { return x.e; }));
  }

  // ---------------------------------------------------------------- timeline
  var tlStates = false;
  function timeline(eraId) {
    var era = C.ERAS.filter(function (e) { return e.id === eraId; })[0] || null;
    var all = L.entries.filter(function (e) { return e.start != null && !isPlace(e) && e.type !== "month-log"; });
    function tab(id, title, sub) {
      return '<a class="era' + ((era ? era.id : "") === id ? " on" : "") + '" href="#/timeline' + (id ? "/" + id : "") + '"><b>' + title + "</b><span>" + sub + "</span></a>";
    }
    app.innerHTML = '<p class="crumbs"><a href="#/">Map</a> › Timeline</p><h1>Timeline</h1>' +
      '<p class="lead">' + (era ? esc(era.about) + "." : "The long story on one page. Pick an era to see its turning points.") + "</p>" +
      '<div class="eras">' + tab("", "Overview", "all ages") + C.ERAS.map(function (e) { return tab(e.id, e.title, e.span); }).join("") + "</div>" +
      '<div class="card tl-wrap"><label class="tl-switch"><input type="checkbox" id="tlstates"' + (tlStates ? " checked" : "") + "> Add the states’ own histories</label>" + '<div id="tl"></div></div>' +
      (era ? C.TIMELINE_GROUPS.map(function (g) {
        var items = all.filter(function (e) {
          return g.themes.indexOf(e.theme) >= 0 && Timeline.inEra(e, era) && (g.states == null || g.states !== Timeline.national(e));
        }).sort(function (a, b) { return a.start - b.start; });
        return !items.length ? "" : '<details class="tl-group"' + (g.open ? " open" : "") + "><summary>" + esc(g.title) + ' <span class="muted small">' + items.length + '</span></summary><div class="tl-list">' +
          items.map(function (e) {
            return '<div class="tl-row"' + tstyle(e.theme) + '><span class="yr">' + Timeline.span(e) + '</span><div><a href="#/e/' + e.id + '">' + esc(e.title) + "</a><span>" + esc(plain(e.summary)) + "</span></div></div>";
          }).join("") + "</div></details>";
      }).join("") : "");
    drawTimeline = function () {
      var host = document.getElementById("tl");
      if (host) Timeline.draw(host, { entries: all, themes: L.themes, era: era, states: tlStates, onOpen: function (id) { location.hash = "#/e/" + id; } });
    };
    drawTimeline();
    document.getElementById("tlstates").addEventListener("change", function (ev) { tlStates = ev.target.checked; drawTimeline(); });
  }
  var drawTimeline = function () {}, tlTimer;
  window.addEventListener("resize", function () { clearTimeout(tlTimer); tlTimer = setTimeout(function () { drawTimeline(); }, 120); });

  function about() {
    app.innerHTML = '<p class="crumbs"><a href="#/">Map</a> › About</p><div class="page"><div class="prose"><h1>About</h1>' +
      "<p class=lead>Understanding India is an open library built from openly available sources — government records, census and survey data, encyclopaedias, books and archives. It aims to explain, not to take sides.</p>" +
      "<h2>How reliable is each entry?</h2><ul>" + Object.keys(C.STATUS).map(function (k) { return "<li>" + badge(k) + " " + esc(C.STATUS[k].note) + "</li>"; }).join("") + "</ul>" +
      "<h2>Add to it</h2><ol><li><b>Suggest an entry</b> with a short form, no coding: use “Suggest an entry” at the top.</li><li><b>Report a mistake</b> from any entry.</li><li><b>Edit directly</b>: every entry is a plain text file on GitHub.</li></ol>" +
      "<h2>Ground rules</h2><ul><li>Every entry lists its sources; no invented numbers.</li><li>Politics and contested history: each side's own account, with the evidence; fact and claim kept apart.</li><li>Faith and tradition: what the tradition itself says and what it means to people, respectfully.</li><li>Plain words first.</li></ul>" +
      '<p><a href="https://github.com/' + C.REPO + "/blob/" + C.BRANCH + '/CONTRIBUTING.md" target="_blank" rel="noopener">Contributor guide</a></p></div></div>';
  }
  function notFound() { app.innerHTML = '<h1>Not found</h1><p><a href="#/">Back to the map</a></p>'; }

  // ---------------------------------------------------------------- routing and chrome
  function route() {
    var raw = location.hash.replace(/^#\/?/, ""), p = decodeURIComponent(raw.split("#")[0]).split("/");
    var anchor = raw.split("#")[1];
    document.getElementById("maptip").style.display = "none";
    if (!p[0]) home();
    else if (p[0] === "map") home(p[1]);
    else if (p[0] === "e") entryPage(p[1]);
    else if (p[0] === "t") themePage(p[1], p[2]);
    else if (p[0] === "timeline") timeline(p[1]);
    else if (p[0] === "explore" || p[0] === "wanted") explore();
    else if (p[0] === "search") search(p.slice(1).join("/"));
    else if (p[0] === "about") about();
    else notFound();
    var top = p[0] === "map" ? "" : p[0];
    document.querySelectorAll("nav.main a").forEach(function (a) { a.classList.toggle("on", a.dataset.nav === top || (top === "e" && a.dataset.nav === "" && isPlace(byId[p[1]]))); });
    var themeOn = p[0] === "t" ? p[1] : p[0] === "e" && byId[p[1]] ? byId[p[1]].theme : "";
    document.querySelectorAll("nav.themes a").forEach(function (a) { a.classList.toggle("on", a.dataset.theme === themeOn); });
    var h1 = app.querySelector("h1");
    document.title = (p[0] && p[0] !== "map" && h1 ? h1.textContent + " · " : "") + "Understanding India";
    if (anchor) { var t = document.getElementById(anchor); if (t) { t.scrollIntoView(); return; } }
    if (p[0] !== "map") window.scrollTo(0, 0);
  }

  document.getElementById("searchForm").addEventListener("submit", function (ev) {
    ev.preventDefault(); location.hash = "#/search/" + encodeURIComponent(document.getElementById("q").value);
  });
  document.getElementById("themeBtn").addEventListener("click", function () {
    var root = document.documentElement, dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
  });
  document.getElementById("suggest").href = issueUrl("1_add_entry.yml", "Add: ");

  Promise.all([
    fetch("data/library.json", { cache: "no-cache" }).then(function (r) { return r.json(); }),
    fetch("data/india-map.json").then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
  ]).then(function (res) {
    var data = res[0]; GEO = res[1];
    L = data;
    L.entries.forEach(function (e) { byId[e.id] = e; titles[e.id] = e.title; });
    L.themes.forEach(function (t) { themeById[t.id] = t; });
    Object.keys(L.types).forEach(function (k) { typeLabel[k] = L.types[k].label; });
    document.getElementById("themenav").innerHTML = L.themes.map(function (t) {
      return '<a href="#/t/' + t.id + '" data-theme="' + t.id + '"' + tstyle(t.id) + ">" + esc(t.title) + "</a>";
    }).join("");
    document.getElementById("built").textContent = "library built " + L.built;
    window.addEventListener("hashchange", route);
    route();
  }).catch(function (err) {
    console.error(err);
    app.innerHTML = "<h1>Couldn't load the library</h1><p>Run <code>python3 tools/build.py</code>, then serve the <code>site/</code> folder.</p>";
  });
})();
