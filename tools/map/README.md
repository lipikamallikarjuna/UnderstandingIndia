# How the state map is made

`site/data/india-map.json` holds the outline of every state and union territory.
It is traced from the Survey of India's **Political Map of India** (edition of
23 January 2026), the official map that shows India's full boundaries. The PDF
itself is not kept in this repository; download it from the Survey of India site
and save it locally.

The scripts use only the Python standard library:

```
python3 tools/map/decode.py POLMAP_ENGLISH-2026.pdf work/content.txt   # unpack the drawing
python3 tools/map/raster.py work/content.txt work/grid.pkl              # paint the coloured state areas onto a grid
python3 tools/map/components.py work/grid.pkl work/numbered.svg work/comps.pkl
python3 tools/map/trace.py work/grid.pkl work/comps.pkl site/data/india-map.json
```

`components.py` writes a picture with every area numbered. The `BIG` table at
the top of `trace.py` says which number is which state. Those numbers belong to
this edition of the map: if the PDF changes, look at the picture again and
update the table before tracing.

What the tracing does, so nobody is surprised:
- outlines follow a grid of about 1.6 points on the source page, then are simplified;
- river channels drawn inside Assam, Bihar and Arunachal Pradesh are closed up,
  and lakes are filled, so each state is one clickable shape;
- the shapes are for finding your way, not for measuring. For survey-grade
  boundaries use the Survey of India's own data.
