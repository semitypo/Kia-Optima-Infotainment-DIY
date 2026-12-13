"""Bounded read-only probe for zlib streams, including a positive control."""
from collections import Counter
import re
from pathlib import Path
import sys
import zlib

# All legal DEFLATE window sizes and header checksums, without preset dictionaries.
HEADERS = {bytes((cmf, flg)) for cmf in range(8, 121, 16)
           for flg in range(256) if not flg & 32 and (cmf*256 + flg) % 31 == 0}
FIRST = re.escape(bytes(sorted({h[0] for h in HEADERS})))
SECOND = re.escape(bytes(sorted({h[1] for h in HEADERS})))
PATTERN = re.compile(b"[" + FIRST + b"](?=[" + SECOND + b"])")
BLOCK = 4 << 20
INPUT = 4 << 20
OUTPUT = 4 << 20


def decode_length(source):
    # Avoid copying megabytes of unused data for a rejected two-byte header.
    decoder = zlib.decompressobj()
    length = 0
    for pos in range(0, len(source), 4096):
        length += len(decoder.decompress(source[pos:pos+4096], OUTPUT - length))
        if decoder.eof:
            return length
        if length == OUTPUT:
            break
    return None


def scan(path):
    counts = Counter()
    examples = []
    with path.open("rb") as stream:
        data = stream.read(BLOCK + INPUT)
        offset = 0
        while data:
            for hit in PATTERN.finditer(data, 0, BLOCK + 1):
                start = hit.start()
                if start >= BLOCK:
                    break
                if data[start:start+2] not in HEADERS:
                    continue
                counts["headers"] += 1
                try:
                    length = decode_length(memoryview(data)[start:start+INPUT])
                except zlib.error:
                    counts["rejected"] += 1
                    continue
                if length is not None:
                    counts["checksum_ok"] += 1
                    if len(examples) < 3:
                        examples.append((offset + start, length))
                else:
                    counts["incomplete"] += 1
            if len(data) <= BLOCK:
                break
            offset += BLOCK
            data = data[BLOCK:] + stream.read(BLOCK)
    print(path.name, dict(counts), "offsets and decoded lengths", examples, flush=True)
    return counts


if __name__ == "__main__":
    root = Path(sys.argv[1])
    for filename in ("BIN/G40/oem_std5_ecn_kmc.npkg", "BIN/G40/libExSLAndroidJNI.enc",
                     "BIN/G40/libExSLNavi.enc", "CAVNEU_K/upgrade.lgk"):
        scan(root / filename)
