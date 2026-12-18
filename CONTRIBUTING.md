# Contributing

Everyone who knows something about India — a festival in their village, a family recipe, a historical source, a correction — is welcome.

## The easy way (no coding)
Open a form on GitHub: **Suggest an entry**, **Report a mistake**, or **Share a source**. A maintainer turns it into an entry.

## The direct way
1. Create an entry from the template:
   ```bash
   python3 tools/build.py new TYPE ID "Title"
   ```
   e.g. `python3 tools/build.py new festival navaratri "Navaratri"`. See all types with `python3 tools/build.py types`.
2. Fill it in (format below), then check it:
   ```bash
   python3 tools/build.py check
   ```
3. Preview: `python3 tools/build.py && cd site && python3 -m http.server 8000`.
4. Open a pull request.

## The entry format
Each entry is one Markdown file. The **file name is its id** (lower-case words joined by hyphens) and must be unique. The **top folder is its theme**; sub-folders are free, so you can add layers (e.g. `content/traditions/festivals/karnataka/`).

```markdown
---
title: Ugadi
type: festival
summary: One sentence that says what it is.
status: secondary            # checked | secondary | to-verify
updated: 2026-12-18
region: South                # optional
start: 1956                  # optional year for the timeline; negative = BCE
end: 1960                    # optional
tags: [new year, Karnataka]
related: [karnataka, makar-sankranti]   # ids of other entries
states: [karnataka]          # optional: places this entry belongs to
facts:
  When: Chaitra Shukla Pratipada — March or April
  Where: "[[karnataka]], [[andhra-pradesh]]"
sources:
  - Wikipedia — Ugadi — https://en.wikipedia.org/wiki/Ugadi
  - Book title, Author (Year), page 12
---

Body in Markdown. Link other entries with [[karnataka]] or [[karnataka|the state]].
```

Rules of the header: `key: value` lines; lists as `[a, b]` or as indented `- item` lines; `facts` as indented `Name: value` lines. Links to entries that don't exist yet are allowed — they appear on the site's **Help wanted** page.

## Ground rules
1. **Sources for everything that can be disputed or go out of date.** No invented numbers. Prefer official and primary sources; Wikipedia is a fine starting point but mark the entry `secondary`.
2. **Be honest about status.** `checked` only when confirmed against an official or primary source.
3. **Politics and contested history:** describe each side in its own words, give the evidence, and keep fact and claim apart. Avoid loaded words unless quoting.
4. **Faith and tradition:** explain what the tradition itself says and what it means to the people who keep it, respectfully. Where scholars disagree (dates, origins), say so.
5. **Your own words.** Summarise sources; don't paste copyrighted text. Short quotes in quotation marks, with credit.
6. **Plain words first.** Explain terms; add them to `docs/glossary.md`.
7. **Dates on current affairs.** Write "as of <month year>" for anything that changes (ministers, office-holders, figures).
