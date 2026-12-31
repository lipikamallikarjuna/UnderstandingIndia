// A small Markdown renderer: headings, paragraphs, lists, tables, quotes,
// bold/italic/code, links, and [[entry-id]] / [[entry-id|text]] links between entries.
(function () {
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function inline(s, titles) {
    s = esc(s);
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    s = s.replace(/\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g, function (_, id, text) {
      var known = titles[id];
      return '<a class="' + (known ? "xref" : "xref missing") + '" href="#/e/' + id + '"' +
        (known ? "" : ' title="Not written yet — help wanted"') + ">" + (text || known || id) + "</a>";
    });
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
    return s;
  }
  function render(src, titles) {
    titles = titles || {};
    var lines = src.replace(/\r/g, "").split("\n"), out = [], i = 0;
    while (i < lines.length) {
      var l = lines[i];
      if (!l.trim()) { i++; continue; }
      var h = /^(#{1,4})\s+(.*)$/.exec(l);
      if (h) { var lv = Math.min(Math.max(h[1].length, 2), 4); out.push("<h" + lv + ">" + inline(h[2], titles) + "</h" + lv + ">"); i++; continue; }
      if (/^---+\s*$/.test(l)) { out.push("<hr>"); i++; continue; }
      if (/^\|/.test(l) && i + 1 < lines.length && /^\|[\s:|-]+\|?\s*$/.test(lines[i + 1])) {
        var row = function (r) { return r.trim().replace(/^\||\|$/g, "").split(/\|(?![^\[]*\]\])/).map(function (c) { return c.trim(); }); };  // a "|" inside [[id|text]] is not a cell edge
        var head = row(l), body = []; i += 2;
        while (i < lines.length && /^\|/.test(lines[i])) { body.push(row(lines[i])); i++; }
        out.push('<div class="tablewrap"><table><thead><tr>' + head.map(function (c) { return "<th>" + inline(c, titles) + "</th>"; }).join("") +
          "</tr></thead><tbody>" + body.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + inline(c, titles) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>");
        continue;
      }
      if (/^>\s?/.test(l)) {
        var q = []; while (i < lines.length && /^>\s?/.test(lines[i])) { q.push(lines[i].replace(/^>\s?/, "")); i++; }
        out.push("<blockquote>" + inline(q.join(" "), titles) + "</blockquote>"); continue;
      }
      if (/^\s*([-*]|\d+\.)\s+/.test(l)) {
        var ordered = /^\s*\d+\./.test(l), items = [];
        while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
          var it = lines[i].replace(/^\s*([-*]|\d+\.)\s+/, ""); i++;
          while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*([-*]|\d+\.)\s+/.test(lines[i])) { it += " " + lines[i].trim(); i++; }
          items.push("<li>" + inline(it, titles) + "</li>");
        }
        var tag = ordered ? "ol" : "ul"; out.push("<" + tag + ">" + items.join("") + "</" + tag + ">"); continue;
      }
      var p = [];
      while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|>|\||---+\s*$|\s*([-*]|\d+\.)\s+)/.test(lines[i])) { p.push(lines[i].trim()); i++; }
      out.push("<p>" + inline(p.join(" "), titles) + "</p>");
    }
    return out.join("\n");
  }
  window.MD = { render: render, esc: esc };
})();
