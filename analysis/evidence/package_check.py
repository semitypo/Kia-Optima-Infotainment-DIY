"""Read-only checks for the European Optima WGN update."""
from pathlib import Path
import struct
import sys
import zlib

root = Path(sys.argv[1])
manifest = next(root.glob("*.ver")).read_bytes().splitlines()
targets = {"upgrade.lgk", "HKMC_Navi_LCN.apk", "libExSLNavi.enc",
           "libExSLAndroidJNI.enc", "libExSLNavi.sign", "libExSLAndroidJNI.sign"}
verified = set()
prefixes = []
with (root / "BIN/G40/libExSLNavi.enc").open("rb") as source:
    marker = source.read(32)
if len(marker) != 32:
    raise ValueError("Missing prefix")
for line in manifest[1:]:
    fields = line.split(b"|")
    if len(fields) != 6 or fields[1].decode("ascii", "ignore") not in targets:
        continue
    folder, name, _, expected, size, _ = fields
    relative = Path(*folder.decode().split("\\")[1:], name.decode())
    if relative.is_absolute() or ".." in relative.parts:
        raise ValueError(relative)
    path = (root / relative).resolve()
    if not path.is_relative_to(root.resolve()):
        raise ValueError(relative)
    crc = total = 0
    with path.open("rb") as stream:
        if relative.suffix == ".enc" and relative.parent.name == "G40":
            prefixes.append(stream.read(128))
            stream.seek(0)
        tail = b""
        hits = 0
        while chunk := stream.read(4 << 20):
            if relative.suffix == ".lgk":
                hits += (tail + chunk).count(marker)
                tail = chunk[-31:]
            crc = zlib.crc32(chunk, crc)
            total += len(chunk)
    if total != int(size) or crc != (int(expected) & 0xffffffff):
        raise ValueError(relative)
    if relative.suffix == ".lgk":
        print("LGK prefix matches", hits)
    verified.add(relative)
    print(relative, total, f"{crc:08x}")
if len(verified) != 10 or len(prefixes) != 2:
    raise ValueError("Unexpected package layout")
print("G40 common prefix length", next(i for i, (a, b) in enumerate(zip(*prefixes)) if a != b))

def parse(data):
    magic, version, size, count, units = struct.unpack_from("<4s4I", data)
    if (magic, version, size) != (b"ConB", 2, len(data)) or size != 40 + count*8 + units*2:
        raise ValueError("Header mismatch")
    pos = 32
    rows = []
    for _ in range(count + 1):
        key_len, value_len, attributes, children = struct.unpack_from("<4H", data, pos)
        pos += 8
        parts = []
        for length in (key_len, value_len):
            end = pos + 2*length
            parts.append(data[pos:end].decode("utf-16le"))
            if not length:
                continue
            if data[end:end+2] != bytes(2):
                raise ValueError((pos, length))
            pos = end + 2
        rows.append((*parts, attributes, children))
    if pos != size:
        raise ValueError((pos, size))
    return rows

files = sorted((root / "BIN/Config").rglob("*.bin"))
total = 0
for path in files:
    rows = parse(path.read_bytes())
    total += len(rows)
    pending = 1
    for _, _, first, second in rows:
        if not pending:
            raise ValueError(path.name)
        pending += first + second - 1
    if pending:
        raise ValueError(path.name)
    if path.name in ("NaviLifecycle.bin", "TpegCamera.bin", "SoundCodeGenConfig.bin"):
        print(path.relative_to(root), sorted({v for k, v, _, _ in rows
              if k in ("CAMERA_FILE", "sound_output_type", "name")})[:6])
    for key, _, _, _ in rows:
        if key.lower() in {"spdif", "canbus", "amplifier", "ignition", "rear_camera", "android_auto", "usb", "acc"}:
            print("Exact key", path.name, key)
print("ConB files and records", len(files), total)
