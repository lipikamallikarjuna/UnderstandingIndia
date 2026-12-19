# Rasterise every state-coloured fill from the decoded map onto a grid, then label connected regions.
import sys, re, json, math, collections, pickle
content = open(sys.argv[1], 'rb').read().decode('latin-1')
CELL = 1.6; PW, PH = 2197.1543, 2608.1773
GW, GH = int(PW / CELL) + 1, int(PH / CELL) + 1
EXCLUDE = {(0.0, 0.0, 0.0, 0.05), (0.3, 0.0, 0.0, 0.0), (0.0, 0.0, 0.0, 1.0), (1.0, 0.0, 0.0, 0.0), (0.0, 1.0, 1.0, 0.0), ('g', 1.0)}
grid = bytearray(GW * GH)
colours = {}
tok = re.compile(r'(-?\d*\.?\d+)|([A-Za-z\*]+)|\[[^\]]*\]|/\w+')
stack = []; fill = None; path = []; sub = []; nfills = 0
def paint(rings, ci):
    rows = collections.defaultdict(list)
    for r in rings:
        n = len(r)
        for i in range(n):
            x1, y1 = r[i]; x2, y2 = r[(i + 1) % n]
            gy1, gy2 = (PH - y1) / CELL, (PH - y2) / CELL
            if gy1 == gy2: continue
            if gy1 > gy2: gy1, gy2, x1, x2 = gy2, gy1, x2, x1
            gx1, gx2 = x1 / CELL, x2 / CELL
            for row in range(math.ceil(gy1 - .5), math.ceil(gy2 - .5)):
                yc = row + .5
                rows[row].append(gx1 + (yc - gy1) * (gx2 - gx1) / (gy2 - gy1))
    for row, xs in rows.items():
        if row < 0 or row >= GH: continue
        xs.sort(); base = row * GW
        for a, b in zip(xs[0::2], xs[1::2]):
            c0, c1 = max(0, math.ceil(a - .5)), min(GW - 1, math.ceil(b - .5) - 1)
            if c1 >= c0: grid[base + c0: base + c1 + 1] = bytes([ci]) * (c1 - c0 + 1)
for m in tok.finditer(content):
    num, op = m.group(1), m.group(2)
    if num is not None: stack.append(float(num)); continue
    if op is None: stack = []; continue
    if op == 'k': fill = tuple(round(x, 3) for x in stack[-4:])
    elif op == 'g': fill = ('g', round(stack[-1], 3))
    elif op == 'm':
        if sub: path.append(sub)
        sub = [(stack[-2], stack[-1])]
    elif op in ('l', 'c'): sub.append((stack[-2], stack[-1]))
    elif op in ('f*', 'f', 'S', 'n', 'B', 'B*'):
        if sub: path.append(sub)
        if op in ('f*', 'f') and path and fill not in EXCLUDE:
            if fill not in colours: colours[fill] = len(colours) + 1
            paint(path, colours[fill]); nfills += 1
        path = []; sub = []
    stack = []
print("grid", GW, GH, "fills painted", nfills, "colours", len(colours))
pickle.dump({'grid': bytes(grid), 'GW': GW, 'GH': GH, 'CELL': CELL, 'colours': {str(k): v for k, v in colours.items()}}, open(sys.argv[2], 'wb'))
