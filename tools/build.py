#!/usr/bin/env python3
"""Understanding India — check the library and build the website's data.

    python3 tools/build.py                 check every entry, then write site/data/library.json
    python3 tools/build.py check           check only (exit code 1 on errors)
    python3 tools/build.py new TYPE ID "Title" [THEME/FOLDER]
                                           create a new entry from the template
    python3 tools/build.py types           list entry types and their facts

No third-party packages: entries use a small, strict subset of YAML (see CONTRIBUTING.md).
"""
import datetime
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONTENT = os.path.join(ROOT, "content")
OUT = os.path.join(ROOT, "site", "data", "library.json")
STATUSES = {"checked", "secondary", "to-verify"}
REQUIRED_KEYS = ["title", "type", "summary", "status", "updated", "sources"]
ID_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
URL_RE = re.compile(r"https?://\S+")
LINK_RE = re.compile(r"\[\[([a-z0-9-]+)(?:\|[^\]]+)?\]\]")


def load_json(name):
    with open(os.path.join(ROOT, "schema", name), encoding="utf-8") as f:
        return json.load(f)


# ---------------------------------------------------------------- front matter
def _scalar(v):
    v = v.strip()
    if len(v) >= 2 and v[0] == v[-1] and v[0] in "\"'":
        return v[1:-1]
    if re.fullmatch(r"-?\d+", v):
        return int(v)
    return v


def _inline_list(v):
    inner = v.strip()[1:-1].strip()
    return [_scalar(x) for x in inner.split(",")] if inner else []


def parse_front_matter(text, path):
    """Return (meta dict, body). Supports: key: value / key: [a, b] /
    key: + indented '- item' lines / key: + indented 'Sub key: value' lines."""
    if not text.startswith("---\n"):
        raise ValueError("must start with a '---' line")
    end = text.find("\n---", 4)
    if end < 0:
        raise ValueError("front matter has no closing '---' line")
    head, body = text[4:end], text[end + 4:].lstrip("\n")
    meta, current = {}, None
    for n, raw in enumerate(head.split("\n"), start=2):
        if not raw.strip() or raw.lstrip().startswith("#"):
            continue
        if raw[0] in " \t":
            if current is None:
                raise ValueError("line %d: indented line with no key above it" % n)
            line = raw.strip()
            if line == "-" or line.startswith("- "):
                if meta[current] == {}:
                    meta[current] = []
                if not isinstance(meta[current], list):
                    raise ValueError("line %d: mixing '- item' and 'key: value' under %s" % (n, current))
                item = _scalar(line[2:]) if len(line) > 2 else ""
                if item != "":
                    meta[current].append(item)
            else:
                k, sep, v = line.partition(":")
                if not sep:
                    raise ValueError("line %d: expected 'Name: value' under %s" % (n, current))
                if meta[current] == {}:
                    meta[current] = {}
                if not isinstance(meta[current], dict):
                    raise ValueError("line %d: mixing '- item' and 'key: value' under %s" % (n, current))
                meta[current][k.strip()] = _scalar(v)
            continue
        k, sep, v = raw.partition(":")
        if not sep:
            raise ValueError("line %d: expected 'key: value'" % n)
        k, v = k.strip(), v.strip()
        if v == "":
            meta[k], current = {}, k
        elif v.startswith("[") and v.endswith("]"):
            meta[k], current = _inline_list(v), None
        else:
            meta[k], current = _scalar(v), None
    return meta, body


def parse_source(s):
    s = str(s)
    m = URL_RE.search(s)
    url = m.group(0) if m else ""
    title = s.replace(url, "").strip(" —-|:") if url else s
    return {"title": title or url, "url": url}


# ---------------------------------------------------------------- load + check
def load_library():
    themes = load_json("themes.json")
    types = {k: v for k, v in load_json("types.json").items() if not k.startswith("_")}
    theme_ids = {t["id"]: t for t in themes}
    entries, errors, warnings = [], [], []

    for dirpath, _, files in os.walk(CONTENT):
        for fn in sorted(files):
            if not fn.endswith(".md") or fn.startswith("_"):
                continue
            path = os.path.join(dirpath, fn)
            rel = os.path.relpath(path, ROOT)
            theme = os.path.relpath(path, CONTENT).split(os.sep)[0]
            eid = fn[:-3]
            def err(msg):
                errors.append("%s: %s" % (rel, msg))
            try:
                with open(path, encoding="utf-8") as f:
                    meta, body = parse_front_matter(f.read(), rel)
            except ValueError as e:
                err(str(e))
                continue
            if not ID_RE.match(eid):
                err("file name must be lower-case words joined by hyphens")
            if theme not in theme_ids:
                err("top folder '%s' is not a theme in schema/themes.json" % theme)
                continue
            for k in REQUIRED_KEYS:
                if k not in meta or meta[k] in ("", [], {}):
                    err("missing '%s'" % k)
            etype = meta.get("type")
            if etype and etype not in types:
                err("unknown type '%s' (see: python3 tools/build.py types)" % etype)
            elif etype and etype not in theme_ids[theme]["types"]:
                err("type '%s' does not belong in theme '%s'" % (etype, theme))
            if meta.get("status") and meta["status"] not in STATUSES:
                err("status must be one of %s" % ", ".join(sorted(STATUSES)))
            facts = meta.get("facts") or {}
            if not isinstance(facts, dict):
                err("'facts' must be 'Name: value' lines")
                facts = {}
            if etype in types:
                for need in types[etype]["required"]:
                    if not facts.get(need):
                        err("type '%s' needs the fact '%s'" % (etype, need))
            sources = meta.get("sources") or []
            if not isinstance(sources, list):
                err("'sources' must be a list of '- Title — URL' lines")
                sources = []
            sources = [parse_source(s) for s in sources]
            if sources and not any(s["url"] for s in sources):
                err("at least one source needs a link")
            for key in ("start", "end"):
                if key in meta and meta[key] != "" and not isinstance(meta[key], int):
                    err("'%s' must be a whole year (negative for BCE)" % key)
            for key in ("tags", "related", "states"):
                if key in meta and not isinstance(meta[key], list):
                    err("'%s' must be a list like [a, b]" % key)
            entries.append({
                "id": eid, "path": rel.replace(os.sep, "/"), "theme": theme,
                "folder": "/".join(os.path.relpath(dirpath, CONTENT).split(os.sep)[1:]),
                "title": meta.get("title", eid), "type": etype, "summary": meta.get("summary", ""),
                "status": meta.get("status"), "updated": str(meta.get("updated", "")),
                "region": meta.get("region", ""), "states": meta.get("states", []) or [],
                "tags": meta.get("tags", []) or [], "related": meta.get("related", []) or [],
                "start": meta.get("start") if isinstance(meta.get("start"), int) else None,
                "end": meta.get("end") if isinstance(meta.get("end"), int) else None,
                "facts": facts, "sources": sources, "body": body,
            })

    ids = {}
    for e in entries:
        if e["id"] in ids:
            errors.append("%s: id '%s' already used by %s" % (e["path"], e["id"], ids[e["id"]]))
        ids[e["id"]] = e["path"]
    wanted = {}
    for e in entries:
        links = set(e["related"]) | set(e["states"]) | set(LINK_RE.findall(e["body"]))
        for target in sorted(links):
            if target not in ids:
                wanted.setdefault(target, []).append(e["id"])
    if wanted:
        warnings.append("%d linked entries don't exist yet (listed on the site as 'Help wanted')" % len(wanted))
    return themes, types, entries, wanted, errors, warnings


# ---------------------------------------------------------------- commands
def cmd_build(write=True):
    themes, types, entries, wanted, errors, warnings = load_library()
    for e in errors:
        print("ERROR  " + e)
    for w in warnings:
        print("note   " + w)
    print("%d entries, %d errors" % (len(entries), len(errors)))
    if errors:
        return 1
    if write:
        for e in entries:  # back-links: what points here
            e["linked_from"] = sorted(
                o["id"] for o in entries
                if o["id"] != e["id"] and (e["id"] in o["related"] or e["id"] in o["states"] or e["id"] in LINK_RE.findall(o["body"])))
        os.makedirs(os.path.dirname(OUT), exist_ok=True)
        with open(OUT, "w", encoding="utf-8") as f:
            json.dump({"built": datetime.date.today().isoformat(), "themes": themes, "types": types,
                       "entries": sorted(entries, key=lambda e: e["title"].lower()),
                       "wanted": [{"id": k, "wanted_by": v} for k, v in sorted(wanted.items())]},
                      f, ensure_ascii=False, indent=1)
        print("wrote " + os.path.relpath(OUT, ROOT))
    return 0


def cmd_new(etype, eid, title, folder=None):
    types = load_json("types.json")
    themes = load_json("themes.json")
    if etype not in types or etype.startswith("_"):
        sys.exit("unknown type '%s'; run: python3 tools/build.py types" % etype)
    if not ID_RE.match(eid):
        sys.exit("id must be lower-case words joined by hyphens, e.g. mysuru-dasara")
    if not folder:
        theme = next(t["id"] for t in themes if etype in t["types"])
        folder = os.path.join(theme, etype + "s")
    path = os.path.join(CONTENT, folder, eid + ".md")
    if os.path.exists(path):
        sys.exit("already exists: " + os.path.relpath(path, ROOT))
    os.makedirs(os.path.dirname(path), exist_ok=True)
    facts = "\n".join("  %s: " % f for f in types[etype]["required"] + types[etype]["suggested"])
    with open(path, "w", encoding="utf-8") as f:
        f.write("---\ntitle: %s\ntype: %s\nsummary: \nstatus: to-verify\nupdated: %s\n"
                "tags: []\nrelated: []\nfacts:\n%s\nsources:\n  - \n---\n\n"
                "## Overview\n\n## What it means\n\n## Then and now\n"
                % (title, etype, datetime.date.today().isoformat(), facts))
    print("created " + os.path.relpath(path, ROOT))


def cmd_types():
    themes = load_json("themes.json")
    types = load_json("types.json")
    for t in themes:
        print("\n%s %s  (content/%s/)" % (t["icon"], t["title"], t["id"]))
        for ty in t["types"]:
            d = types[ty]
            print("  %-22s needs: %s" % (ty, ", ".join(d["required"]) or "-"))


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a:
        sys.exit(cmd_build())
    if a[0] == "check":
        sys.exit(cmd_build(write=False))
    if a[0] == "new" and len(a) in (4, 5):
        cmd_new(*a[1:])
    elif a[0] == "types":
        cmd_types()
    else:
        sys.exit(__doc__)
