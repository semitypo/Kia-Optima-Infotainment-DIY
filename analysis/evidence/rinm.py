"""Validate indexed RINM payloads without writing decoded images."""
from collections import Counter
import json
from pathlib import Path
import struct
import sys
import zlib


def inspect(path):
    data = path.read_bytes()
    if data[:4] != b"PRNM":
        raise ValueError("Unexpected container")
    offset, size = struct.unpack_from("<II", data, 36)
    section = memoryview(data)[offset:offset + size]
    if section[:8] != b"RINM0001":
        raise ValueError("Unexpected resource section")
    count, = struct.unpack_from("<I", section, 28)
    headers, pixels = Counter(), Counter()
    for i in range(count):
        key, start, length = struct.unpack_from("<III", section, 32 + 24 * count + 12 * i)
        if length == 0:
            continue
        record = section[start:start + length]
        width, height, flags, channels, packed = struct.unpack_from("<HHBB2xI", record)
        header = length - packed
        if len(record) != length or header < 12 or not packed:
            raise ValueError((i, key, "invalid length"))
        stream = zlib.decompressobj()
        decoded = stream.decompress(record[header:], 16 << 20)
        if not stream.eof or stream.unused_data or stream.unconsumed_tail:
            raise ValueError((i, key, "invalid stream"))
        headers[header] += 1
        pixels[str(channels) if len(decoded) == width * height * channels else "other"] += 1
    return dict(records=count, empty=count-sum(headers.values()), header_bytes=dict(headers), bytes_per_pixel=dict(pixels))


folder = Path(sys.argv[1]) / "BIN" / "G40"
names = ("oem_std5_ecn_kmc.npkg", "oem_std5_kia.npkg")
print(json.dumps({name: inspect(folder / name) for name in names}, indent=2))
