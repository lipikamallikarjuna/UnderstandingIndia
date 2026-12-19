import sys, pickle, zlib, struct, json, base64
D = pickle.load(open(sys.argv[1], 'rb')); g = D['grid']; GW, GH = D['GW'], D['GH']
lab = [0] * (GW * GH); comps = []
for start in range(GW * GH):
    c = g[start]
    if not c or lab[start]: continue
    cid = len(comps) + 1; stack = [start]; lab[start] = cid; n = 0; sx = sy = 0
    while stack:
        p = stack.pop(); n += 1; y, x = divmod(p, GW); sx += x; sy += y
        for q in (p - 1 if x else -1, p + 1 if x < GW - 1 else -1, p - GW, p + GW):
            if 0 <= q < GW * GH and not lab[q] and g[q] == c:
                lab[q] = cid; stack.append(q)
    comps.append({'id': cid, 'colour': c, 'n': n, 'cx': sx / n, 'cy': sy / n})
big = [c for c in comps if c['n'] >= 150]
print("components", len(comps), "with >=150 cells:", len(big))
# PNG of the grid coloured by colour index
pal = {}
import random; random.seed(3)
def colour(ci):
    if ci not in pal: pal[ci] = (random.randint(120, 235), random.randint(120, 235), random.randint(120, 235))
    return pal[ci]
rows = bytearray()
for y in range(GH):
    rows.append(0)
    for x in range(GW):
        c = g[y * GW + x]; rows += bytes(colour(c)) if c else b'\xff\xff\xff'
def chunk(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', GW, GH, 8, 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(bytes(rows), 9)) + chunk(b'IEND', b'')
svg = ['<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 %d %d" width="%d" height="%d">' % (GW, GH, GW, GH),
       '<image width="%d" height="%d" xlink:href="data:image/png;base64,%s"/>' % (GW, GH, base64.b64encode(png).decode())]
for c in big:
    svg.append('<text x="%.0f" y="%.0f" font-size="%d" font-family="Helvetica" font-weight="bold" text-anchor="middle" fill="#000">%d</text>' % (c['cx'], c['cy'] + 6, 18 if c['n'] > 2000 else 13, c['id']))
svg.append('</svg>')
open(sys.argv[2], 'w').write("".join(svg))
pickle.dump({'lab': lab, 'comps': comps}, open(sys.argv[3], 'wb'))
