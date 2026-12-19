import sys, re, base64, collections
src, out = sys.argv[1], sys.argv[2]
d = open(src, 'rb').read()
m = re.search(rb'/Filter\s*\[\s*/ASCII85Decode\s*/LZWDecode\s*\][^>]*>>\s*stream\r?\n', d)
if not m:  # filter may follow Length; find the stream belonging to the big object
    m = re.search(rb'ASCII85Decode', d)
start = d.find(b'stream', m.start()) + len(b'stream')
while d[start:start+1] in b'\r\n': start += 1
end = d.find(b'~>', start) + 2
a85 = re.sub(rb'\s', b'', d[start:end])
raw = base64.a85decode(a85, adobe=True) if a85.startswith(b'<~') else base64.a85decode(b'<~' + a85, adobe=True)

def lzw(data, early=1):
    out = bytearray(); bitpos = 0; nbits = 9
    table = [bytes([i]) for i in range(256)] + [None, None]
    prev = None; total = len(data) * 8
    while bitpos + nbits <= total:
        byte = bitpos >> 3; chunk = int.from_bytes(data[byte:byte+3], 'big')
        code = (chunk >> (24 - (bitpos & 7) - nbits)) & ((1 << nbits) - 1)
        bitpos += nbits
        if code == 256:
            table = table[:258]; nbits = 9; prev = None; continue
        if code == 257: break
        if prev is None:
            entry = table[code]
        elif code < len(table):
            entry = table[code]; table.append(prev + entry[:1])
        else:
            entry = prev + prev[:1]; table.append(entry)
        out += entry; prev = entry
        n = len(table) + early
        if n >= 4096: nbits = 12
        elif n >= 2048: nbits = 12
        elif n >= 1024: nbits = 11
        elif n >= 512: nbits = 10
    return bytes(out)
content = lzw(raw)
open(out, 'wb').write(content)
print("decoded", len(raw), "->", len(content))
ops = collections.Counter(re.findall(rb'(?<=[\s\]])(re|m|l|c|v|y|h|f\*?|F|S|s|B\*?|b\*?|n|g|G|rg|RG|k|K|cs|CS|sc|scn|SC|SCN|Tj|TJ|Tf|BT|ET|Do|W\*?|q|Q|cm|gs|w)(?=\s)', content))
print(ops.most_common(30))
