// Understanding India — the browsing app. Reads data/library.json (built by tools/build.py).
(function () {
  var C = window.CONFIG, esc = MD.esc, L = null, byId = {}, titles = {}, typeLabel = {};
  var app = document.getElementById("app");

  function h(tag, attrs, html) {
    var a = Object.keys(attrs || {}).map(function (k) { return " " + k + '="' + esc(String(attrs[k])) + '"'; }).join("");
    return "<" + tag + a + ">" + (html || "") + "</" + tag + ">";
  }
  function badge(s) { var x = C.STATUS[s] || {}; return '<span class="badge s-' + s + '" title="' + esc(x.note || "") + '">' + (x.icon || "") + " " + esc(x.label || s) + "</span>"; }
  function year(y) { return y == null ? "" : y < 0 ? (-y) + " BCE" : y < 1000 ? y + " CE" : String(y); }
  function plain(s) { return String(s).replace(/\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g, function (_, id, t) { return t || titles[id] || id.replace(/-/g, " "); }); }
  function themeOf(id) { return L.themes.filter(function (t) { return t.id === id; })[0]; }
  function card(e) {
    return '<a class="card" href="#/e/' + e.id + '"><span class="kind">' + esc(typeLabel[e.type] || e.type) + "</span>" +
      h("strong", {}, esc(e.title)) + h("span", { class: "sum" }, esc(plain(e.summary))) + "</a>";
  }
  function cards(list) { return list.length ? '<div class="cards">' + list.map(card).join("") + "</div>" : '<p class="muted">Nothing here yet — <a href="#/about">add the first entry</a>.</p>'; }
  function editUrl(e) { return "https://github.com/" + C.REPO + "/edit/" + C.BRANCH + "/" + e.path; }
  function issueUrl(template, title) { return "https://github.com/" + C.REPO + "/issues/new?template=" + template + "&title=" + encodeURIComponent(title); }

  // ---------------------------------------------------------------- views
  function home() {
    var recent = L.entries.slice().sort(function (a, b) { return a.updated < b.updated ? 1 : -1; }).slice(0, 6);
    return '<section class="hero"><h1>Understanding India</h1><p>An open library about the country in every aspect — the festivals and what they mean, food, clothing, languages and practices; the gods, philosophers, poets and fighters; the empires, invasions and the freedom struggle; and today\'s states, cities, industries, defence and politics. Every entry shows its sources and how well it has been checked, and anyone can add to it.</p>' +
      '<p class="legend">' + Object.keys(C.STATUS).map(badge).join(" ") + "</p></section>" +
      '<div class="themes">' + L.themes.map(function (t) {
        var n = L.entries.filter(function (e) { return e.theme === t.id; }).length;
        return '<a class="theme" href="#/t/' + t.id + '"><span class="icon">' + t.icon + "</span>" + h("strong", {}, esc(t.title)) +
          h("span", { class: "sum" }, esc(t.about)) + h("span", { class: "count" }, n + (n === 1 ? " entry" : " entries")) + "</a>";
      }).join("") + "</div>" +
      "<h2>Recently updated</h2>" + cards(recent) +
      '<p class="muted">' + L.entries.length + " entries · " + L.wanted.length + ' topics already linked but not yet written — see <a href="#/wanted">Help wanted</a>.</p>';
  }

  function theme(id, type) {
    var t = themeOf(id); if (!t) return notFound();
    var list = L.entries.filter(function (e) { return e.theme === id; });
    var present = t.types.filter(function (ty) { return list.some(function (e) { return e.type === ty; }); });
    var shown = type ? list.filter(function (e) { return e.type === type; }) : list;
    var groups = {};
    shown.forEach(function (e) { (groups[e.type] = groups[e.type] || []).push(e); });
    return '<p class="crumbs"><a href="#/">Home</a> › ' + esc(t.title) + "</p>" +
      "<h1>" + t.icon + " " + esc(t.title) + "</h1><p class=lead>" + esc(t.about) + "</p>" +
      '<div class="chips"><a class="chip' + (type ? "" : " on") + '" href="#/t/' + id + '">All</a>' +
      present.map(function (ty) { return '<a class="chip' + (ty === type ? " on" : "") + '" href="#/t/' + id + "/" + ty + '">' + esc(typeLabel[ty]) + "</a>"; }).join("") + "</div>" +
      (id === "land-and-people" && !type ? '<p><a class="button" href="#/states">See all states and union territories by region →</a></p>' : "") +
      Object.keys(groups).map(function (ty) { return "<h2>" + esc(typeLabel[ty] || ty) + "</h2>" + cards(groups[ty]); }).join("") +
      (shown.length ? "" : cards([])) +
      '<p class="muted">Types this theme can hold: ' + t.types.map(function (ty) { return esc(typeLabel[ty]); }).join(" · ") + "</p>";
  }

  function entry(id) {
    var e = byId[id];
    if (!e) {
      var w = L.wanted.filter(function (x) { return x.id === id; })[0];
      return '<p class="crumbs"><a href="#/">Home</a></p><h1>' + esc(id.replace(/-/g, " ")) + "</h1>" +
        '<p class="lead">This topic is linked from the library but has not been written yet.</p>' +
        (w ? "<p>Linked from: " + w.wanted_by.map(function (x) { return '<a href="#/e/' + x + '">' + esc(titles[x] || x) + "</a>"; }).join(", ") + "</p>" : "") +
        '<p><a class="button" target="_blank" rel="noopener" href="' + issueUrl("1_add_entry.yml", "Add: " + id) + '">Suggest content for it</a></p>';
    }
    var t = themeOf(e.theme), type = L.types[e.type] || { suggested: [] };
    var facts = Object.keys(e.facts).filter(function (k) { return e.facts[k] !== ""; });
    var gaps = type.suggested.filter(function (k) { return !e.facts[k]; });
    var rel = e.related.concat(e.states).filter(function (x, i, a) { return a.indexOf(x) === i; });
    var states = L.entries.filter(function (o) { return o.states.indexOf(e.id) >= 0; });
    return '<p class="crumbs"><a href="#/">Home</a> › <a href="#/t/' + t.id + '">' + esc(t.title) + '</a> › <a href="#/t/' + t.id + "/" + e.type + '">' + esc(typeLabel[e.type]) + "</a></p>" +
      '<article class="entry"><div class="main">' +
      "<h1>" + esc(e.title) + "</h1><p class=lead>" + esc(e.summary) + "</p>" +
      '<p class="meta">' + badge(e.status) + " Updated " + esc(e.updated) + (e.tags.length ? " · " + e.tags.map(function (x) { return '<a class="tag" href="#/search/' + encodeURIComponent(x) + '">' + esc(x) + "</a>"; }).join(" ") : "") + "</p>" +
      '<div class="body">' + MD.render(e.body, titles) + "</div>" +
      (states.length ? "<h2>Linked to this place</h2>" + cards(states) : "") +
      "<h2>Sources</h2><ol class=sources>" + e.sources.map(function (s) {
        return "<li>" + (s.url ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.title) + "</a>" : esc(s.title)) + "</li>";
      }).join("") + "</ol>" +
      '<p class="actions"><a class="button" target="_blank" rel="noopener" href="' + editUrl(e) + '">Edit this entry</a> ' +
      '<a class="button ghost" target="_blank" rel="noopener" href="' + issueUrl("2_correction.yml", "Correction: " + e.title) + '">Report a mistake</a> ' +
      '<a class="button ghost" target="_blank" rel="noopener" href="https://github.com/' + C.REPO + "/blob/" + C.BRANCH + "/" + e.path + '">View source file</a></p>' +
      "</div><aside>" +
      (facts.length || gaps.length ? "<h3>Key facts</h3><dl>" + facts.map(function (k) { return "<dt>" + esc(k) + "</dt><dd>" + MD.render(String(e.facts[k]), titles).replace(/^<p>|<\/p>$/g, "") + "</dd>"; }).join("") +
        gaps.map(function (k) { return '<dt>' + esc(k) + '</dt><dd class="gap">not filled yet</dd>'; }).join("") + "</dl>" : "") +
      (e.start != null ? "<h3>When</h3><p>" + year(e.start) + (e.end != null ? " – " + year(e.end) : "") + ' · <a href="#/timeline">timeline</a></p>' : "") +
      (rel.length ? "<h3>Related</h3><ul class=rel>" + rel.map(function (x) { return '<li><a class="' + (byId[x] ? "" : "missing") + '" href="#/e/' + x + '">' + esc(titles[x] || x.replace(/-/g, " ")) + "</a></li>"; }).join("") + "</ul>" : "") +
      (e.linked_from.length ? "<h3>Mentioned in</h3><ul class=rel>" + e.linked_from.map(function (x) { return '<li><a href="#/e/' + x + '">' + esc(titles[x]) + "</a></li>"; }).join("") + "</ul>" : "") +
      "</aside></article>";
  }

  function statesView() {
    var list = L.entries.filter(function (e) { return e.type === "state" || e.type === "union-territory"; });
    var regions = C.REGIONS.concat(["Other"]);
    return '<p class="crumbs"><a href="#/">Home</a> › States &amp; UTs</p><h1>States and union territories</h1>' +
      '<p class="lead">' + list.filter(function (e) { return e.type === "state"; }).length + " states and " + list.filter(function (e) { return e.type === "union-territory"; }).length +
      " union territories, grouped by region. Each will grow into its own section: languages, food, festivals, crafts, history, people, economy and politics.</p>" +
      regions.map(function (r) {
        var inR = list.filter(function (e) { return (e.region || "Other") === r; });
        if (!inR.length) return "";
        return "<h2>" + r + '</h2><div class="cards">' + inR.map(function (e) {
          var n = L.entries.filter(function (o) { return o.states.indexOf(e.id) >= 0; }).length;
          return '<a class="card" href="#/e/' + e.id + '"><span class="kind">' + esc(typeLabel[e.type]) + "</span>" + h("strong", {}, esc(e.title)) +
            h("span", { class: "sum" }, esc(plain(e.facts["Known for"] || e.summary))) + h("span", { class: "count" }, "Capital: " + esc(plain(e.facts.Capital || "—")) + (n ? " · " + n + " linked" : "")) + "</a>";
        }).join("") + "</div>";
      }).join("");
  }

  function timeline(themeId) {
    var list = L.entries.filter(function (e) { return e.start != null && (!themeId || e.theme === themeId); })
      .sort(function (a, b) { return a.start - b.start; });
    var used = L.themes.filter(function (t) { return L.entries.some(function (e) { return e.start != null && e.theme === t.id; }); });
    return '<p class="crumbs"><a href="#/">Home</a> › Timeline</p><h1>Timeline</h1><p class="lead">Every entry with a date, oldest first. Dates before the Common Era are shown as BCE; early dates are approximate.</p>' +
      '<div class="chips"><a class="chip' + (themeId ? "" : " on") + '" href="#/timeline">All</a>' + used.map(function (t) { return '<a class="chip' + (t.id === themeId ? " on" : "") + '" href="#/timeline/' + t.id + '">' + t.icon + " " + esc(t.title) + "</a>"; }).join("") + "</div>" +
      '<ol class="tl">' + list.map(function (e) {
        return '<li class="th-' + e.theme + '"><span class="yr">' + year(e.start) + (e.end != null ? " – " + year(e.end) : "") + '</span><a href="#/e/' + e.id + '">' + esc(e.title) + "</a>" +
          ' <span class="kind">' + esc(typeLabel[e.type]) + '</span><span class="sum">' + esc(e.summary) + "</span></li>";
      }).join("") + "</ol>";
  }

  function search(q) {
    q = (q || "").trim().toLowerCase();
    document.getElementById("q").value = q;
    if (!q) return home();
    var words = q.split(/\s+/);
    var scored = L.entries.map(function (e) {
      var title = e.title.toLowerCase(), hay = [e.title, e.summary, e.tags.join(" "), e.region, JSON.stringify(e.facts), e.body].join(" ").toLowerCase();
      var s = 0;
      words.forEach(function (w) { if (title.indexOf(w) >= 0) s += 5; if (e.tags.join(" ").toLowerCase().indexOf(w) >= 0) s += 3; if (hay.indexOf(w) >= 0) s += 1; else s -= 100; });
      return { e: e, s: s };
    }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s; });
    return '<p class="crumbs"><a href="#/">Home</a> › Search</p><h1>Results for “' + esc(q) + "”</h1>" + cards(scored.map(function (x) { return x.e; }));
  }

  function wanted() {
    return '<p class="crumbs"><a href="#/">Home</a> › Help wanted</p><h1>Help wanted</h1><p class="lead">Topics other entries already point to, but which nobody has written yet. Pick one: write it in a file, or open a suggestion with what you know and your sources.</p>' +
      '<div class="tablewrap"><table><thead><tr><th>Topic</th><th>Wanted by</th></tr></thead><tbody>' + L.wanted.map(function (w) {
        return '<tr><td><a href="#/e/' + w.id + '">' + esc(w.id.replace(/-/g, " ")) + "</a></td><td>" + w.wanted_by.map(function (x) { return '<a href="#/e/' + x + '">' + esc(titles[x]) + "</a>"; }).join(", ") + "</td></tr>";
      }).join("") + "</tbody></table></div>";
  }

  function about() {
    return '<p class="crumbs"><a href="#/">Home</a> › About</p><h1>About &amp; contribute</h1>' +
      "<p class=lead>Understanding India is an open library built from openly available sources: government records, census and survey data, encyclopaedias, books and archives. It aims to explain, not to take sides.</p>" +
      "<h2>How each entry is marked</h2><ul>" + Object.keys(C.STATUS).map(function (k) { return "<li>" + badge(k) + " " + esc(C.STATUS[k].note) + "</li>"; }).join("") + "</ul>" +
      "<h2>Ways to add</h2><ol><li><strong>Suggest an entry</strong> with a short form — no coding: <a target=_blank rel=noopener href=\"" + issueUrl("1_add_entry.yml", "Add: ") + "\">open the form</a>.</li>" +
      "<li><strong>Report a mistake</strong> from any entry's page.</li>" +
      "<li><strong>Edit directly</strong>: every entry is a plain text file. Use “Edit this entry” on GitHub, or copy a file, change it, and open a pull request.</li></ol>" +
      "<h2>Ground rules</h2><ul><li>Every entry lists its sources; no invented numbers.</li><li>On politics and contested history, give each side's own account and the evidence; keep fact and claim apart.</li><li>On faith and tradition, describe what the tradition itself says and what it means to people, respectfully.</li><li>Plain words first.</li></ul>" +
      '<p><a href="https://github.com/' + C.REPO + '/blob/' + C.BRANCH + '/CONTRIBUTING.md" target="_blank" rel="noopener">Full contributor guide</a></p>';
  }

  function notFound() { return '<h1>Not found</h1><p><a href="#/">Back home</a></p>'; }

  // ---------------------------------------------------------------- routing
  function route() {
    var p = decodeURIComponent(location.hash.replace(/^#\/?/, "")).split("/");
    var html;
    if (!p[0]) html = home();
    else if (p[0] === "t") html = theme(p[1], p[2]);
    else if (p[0] === "e") html = entry(p[1]);
    else if (p[0] === "states") html = statesView();
    else if (p[0] === "timeline") html = timeline(p[1]);
    else if (p[0] === "search") html = search(p.slice(1).join("/"));
    else if (p[0] === "wanted") html = wanted();
    else if (p[0] === "about") html = about();
    else html = notFound();
    app.innerHTML = html;
    var h1 = app.querySelector("h1");
    document.title = (h1 && p[0] ? h1.textContent + " · " : "") + "Understanding India";
    window.scrollTo(0, 0);
  }

  document.getElementById("searchForm").addEventListener("submit", function (ev) {
    ev.preventDefault(); location.hash = "#/search/" + encodeURIComponent(document.getElementById("q").value);
  });

  fetch("data/library.json").then(function (r) { return r.json(); }).then(function (data) {
    L = data;
    L.entries.forEach(function (e) { byId[e.id] = e; titles[e.id] = e.title; });
    Object.keys(L.types).forEach(function (k) { typeLabel[k] = L.types[k].label; });
    document.getElementById("built").textContent = "Library built " + L.built;
    window.addEventListener("hashchange", route);
    route();
  }).catch(function () {
    app.innerHTML = "<h1>Couldn't load the library</h1><p>Run <code>python3 tools/build.py</code>, then serve the <code>site/</code> folder (for example <code>cd site && python3 -m http.server 8000</code>).</p>";
  });
})();
