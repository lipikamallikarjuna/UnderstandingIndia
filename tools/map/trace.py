# Assign regions to states, trace outlines, simplify, and write site/data/india-map.json
import sys, pickle, json, math, collections
D = pickle.load(open(sys.argv[1], 'rb')); C = pickle.load(open(sys.argv[2], 'rb')); out = sys.argv[3]
GW, GH = D['GW'], D['GH']; lab = C['lab']; comps = {c['id']: c for c in C['comps']}
BIG = {7: "ladakh", 11: "jammu-and-kashmir", 16: "himachal-pradesh", 18: "punjab", 20: "uttarakhand", 22: "haryana",
       33: "delhi", 29: "uttar-pradesh", 30: "rajasthan", 54: "madhya-pradesh", 100: "gujarat", 122: "maharashtra",
       102: "chhattisgarh", 89: "jharkhand", 49: "bihar", 50: "west-bengal", 97: "west-bengal", 46: "sikkim", 119: "odisha",
       142: "telangana", 151: "andhra-pradesh", 158: "karnataka", 165: "goa", 191: "tamil-nadu", 199: "kerala",
       31: "arunachal-pradesh", 35: "assam", 36: "assam", 39: "assam", 48: "nagaland", 66: "meghalaya", 81: "manipur",
       98: "tripura", 99: "mizoram", 177: "andaman-and-nicobar-islands", 266: "andaman-and-nicobar-islands",
       23: "chandigarh", 132: "dadra-and-nagar-haveli-and-daman-and-diu", 134: "dadra-and-nagar-haveli-and-daman-and-diu",
       136: "dadra-and-nagar-haveli-and-daman-and-diu"}
assign = dict(BIG)
for c in comps.values():
    if c['id'] in assign: continue
    if c['colour'] == 14: assign[c['id']] = "lakshadweep"; continue
    if c['colour'] == 10 and c['id'] != 33: assign[c['id']] = "puducherry"; continue
    if c['colour'] in (20,): assign[c['id']] = "dadra-and-nagar-haveli-and-daman-and-diu"; continue
    # other small pieces join the nearest big region of the same colour, if close
    best, bd = None, 1e9
    for bid, sid in BIG.items():
        b = comps[bid]
        if b['colour'] != c['colour']: continue
        d = math.hypot(b['cx'] - c['cx'], b['cy'] - c['cy'])
        if d < bd: best, bd = sid, d
    if best and (bd < 260 or c['n'] >= 20) and c['colour'] not in (22, 23, 24, 25, 26):
        # sanity: must touch or be within 25 cells of a cell of that state -> approximate with centroid distance to region bbox later
        assign[c['id']] = best
ids = sorted(set(assign.values())); index = {s: i + 1 for i, s in enumerate(ids)}
cell = bytearray(GW * GH)
for p in range(GW * GH):
    l = lab[p]
    if l and l in assign: cell[p] = index[assign[l]]

# close river channels and fill lakes: gaps with the same state on both sides become that state
CLOSE = {index[x] for x in ("assam", "bihar", "arunachal-pradesh")}
NOCLOSE = set(range(1, 256)) - CLOSE
MAXGAP = 16
for _ in range(2):
    for y in range(GH):  # horizontal runs
        row = y * GW; x = 0
        while x < GW:
            if cell[row + x] == 0 and x > 0 and cell[row + x - 1] and cell[row + x - 1] not in NOCLOSE:
                k = cell[row + x - 1]; e = x
                while e < GW and cell[row + e] == 0 and e - x <= MAXGAP: e += 1
                if e < GW and cell[row + e] == k and e - x <= MAXGAP: cell[row + x: row + e] = bytes([k]) * (e - x)
                x = e
            else: x += 1
    for x in range(GW):  # vertical runs
        y = 0
        while y < GH:
            p = y * GW + x
            if cell[p] == 0 and y > 0 and cell[p - GW] and cell[p - GW] not in NOCLOSE:
                k = cell[p - GW]; e = y
                while e < GH and cell[e * GW + x] == 0 and e - y <= MAXGAP: e += 1
                if e < GH and cell[e * GW + x] == k and e - y <= MAXGAP:
                    for yy in range(y, e): cell[yy * GW + x] = k
                y = e
            else: y += 1
# enclosed holes (not reachable from the page edge) take the state around them
outside = bytearray(GW * GH); st = [p for p in range(GW)] + [(GH - 1) * GW + p for p in range(GW)] + [y * GW for y in range(GH)] + [y * GW + GW - 1 for y in range(GH)]
for p in st: outside[p] = 1
while st:
    p = st.pop(); y, x = divmod(p, GW)
    for q in (p - 1 if x else -1, p + 1 if x < GW - 1 else -1, p - GW, p + GW):
        if 0 <= q < GW * GH and not outside[q] and cell[q] == 0: outside[q] = 1; st.append(q)
for _ in range(40):
    changed = 0
    for p in range(GW * GH):
        if cell[p] == 0 and not outside[p]:
            y, x = divmod(p, GW)
            for q in (p - 1, p + 1, p - GW, p + GW):
                if 0 <= q < GW * GH and cell[q]: cell[p] = cell[q]; changed += 1; break
    if not changed: break

def trace(k):
    edges = {}
    for p in range(GW * GH):
        if cell[p] != k: continue
        y, x = divmod(p, GW)
        if y == 0 or cell[p - GW] != k: edges[(x, y)] = (x + 1, y)            # top, left->right
        if x == GW - 1 or cell[p + 1] != k: edges[(x + 1, y)] = (x + 1, y + 1) if (x + 1, y) not in edges else edges[(x + 1, y)]
        if y == GH - 1 or cell[p + GW] != k: edges.setdefault((x + 1, y + 1), (x, y + 1))
        if x == 0 or cell[p - 1] != k: edges.setdefault((x, y + 1), (x, y))
    # rebuild robustly with multimap
    return edges

def trace_multi(k):
    out = collections.defaultdict(list)
    for p in range(GW * GH):
        if cell[p] != k: continue
        y, x = divmod(p, GW)
        if y == 0 or cell[p - GW] != k: out[(x, y)].append((x + 1, y))
        if x == GW - 1 or cell[p + 1] != k: out[(x + 1, y)].append((x + 1, y + 1))
        if y == GH - 1 or cell[p + GW] != k: out[(x + 1, y + 1)].append((x, y + 1))
        if x == 0 or cell[p - 1] != k: out[(x, y + 1)].append((x, y))
    rings = []
    while out:
        start = next(iter(out)); ring = [start]; cur = start
        while True:
            nxts = out[cur]; nxt = nxts.pop()
            if not nxts: del out[cur]
            if nxt == start: break
            ring.append(nxt); cur = nxt
            if cur not in out: break
        rings.append(ring)
    return rings

def dp(pts, tol):
    if len(pts) < 3: return pts
    keep = [False] * len(pts); keep[0] = keep[-1] = True; st = [(0, len(pts) - 1)]
    while st:
        a, b = st.pop(); ax, ay = pts[a]; bx, by = pts[b]; dx, dy = bx - ax, by - ay; L = math.hypot(dx, dy) or 1e-9
        md, mi = -1, -1
        for i in range(a + 1, b):
            px, py = pts[i]; d = abs(dy * (px - ax) - dx * (py - ay)) / L
            if d > md: md, mi = d, i
        if md > tol: keep[mi] = True; st += [(a, mi), (mi, b)]
    return [p for p, k in zip(pts, keep) if k]

def simplify_ring(r, tol):
    # split the closed ring at its two farthest-apart points so DP has fixed anchors
    i0 = 0; i1 = max(range(len(r)), key=lambda i: (r[i][0] - r[0][0]) ** 2 + (r[i][1] - r[0][1]) ** 2)
    a = dp(r[i0:i1 + 1], tol); b = dp(r[i1:] + r[:1], tol)
    return a[:-1] + b[:-1]

shapes = {}; minx = miny = 1e9; maxx = maxy = -1e9; npts = 0
for sid in ids:
    rings = trace_multi(index[sid]); parts = []
    for r in rings:
        area = abs(sum(r[i][0] * r[(i + 1) % len(r)][1] - r[(i + 1) % len(r)][0] * r[i][1] for i in range(len(r)))) / 2
        tol = 0.9 if area > 60 else 0.35
        s = simplify_ring(r, tol) if len(r) > 8 else r
        if len(s) < 3: continue
        parts.append("M" + "L".join("%d %d" % p if all(float(v).is_integer() for v in p) else "%.1f %.1f" % p for p in s) + "Z")
        npts += len(s)
        for x, y in s: minx, miny, maxx, maxy = min(minx, x), min(miny, y), max(maxx, x), max(maxy, y)
    shapes[sid] = "".join(parts)
pad = 6
json.dump({"source": "Survey of India, Political Map of India (23 January 2026), traced", "viewBox": [minx - pad, miny - pad, maxx - minx + 2 * pad, maxy - miny + 2 * pad],
           "states": shapes}, open(out, 'w'), separators=(",", ":"))
print("states", len(shapes), "points", npts, "viewBox", minx, miny, maxx, maxy)
