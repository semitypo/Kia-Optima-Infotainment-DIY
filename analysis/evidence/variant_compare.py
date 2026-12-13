"""Summarise the multi-region catalogue. No raw resources are written."""
from collections import Counter
import base64
import json
from pathlib import Path
import struct
import sys
import wave


def blocks(blob):
    _, version, count = struct.unpack_from("<III", blob)
    next_pos = 12 + count*12
    if version != 1000 or next_pos > len(blob):
        raise ValueError("Unexpected variant index")
    for index in range(count):
        _, pos, size = struct.unpack_from("<III", blob, 12 + index*12)
        if pos != next_pos or pos + size > len(blob):
            raise ValueError((index, pos))
        raw = base64.b64decode(blob[pos:pos+size], validate=True)
        try:
            text = raw.decode("utf8")
        except UnicodeDecodeError:
            text = raw.decode("cp949")
        yield index, pos, json.loads(text)
        next_pos += size
    if next_pos != len(blob):
        raise ValueError("Unexpected trailing bytes")


def ui_table(path):
    data = path.read_bytes()
    signature, version, count = struct.unpack_from("<4sII", data)
    if (signature, version, count) != (b"PRNM", 1000, 3):
        raise ValueError(path.name)
    offset, size = struct.unpack_from("<II", data, 60)
    if data[offset:offset+8] != b"RSNM0001" or offset + size != len(data):
        raise ValueError("Unexpected third section")
    relative, length = struct.unpack_from("<II", data, offset + 32)
    table = data[offset + relative:]
    if len(table) != length or table[:4] != b"dMiN":
        raise ValueError("Invalid UI footer")
    start, *groups = struct.unpack_from("<6H", table, 4)
    parts = table[start:].split(bytes(1))
    if start != 16 or len(parts) != sum(groups) + 1 or parts[-1]:
        raise ValueError("Invalid UI counts")
    print(path.name, "footer", offset + relative, length, groups)
    position = offset + relative + start
    for i, raw in enumerate(parts[:-1]):
        name = raw.decode("utf8")
        if name in {"Setting_GuideVolumeMute", "Setting_EffectVolumeMute",
                    "Setting_VolumePriority", "rgCameraGuidanceSpeedLimitType",
                    "mapVehicleSpeedVisible", "exVolume", "chargerType"}:
            print(i, position, name)
        position += len(raw) + 1
    return table


def main(root):
    folder = root / "BIN/G40"
    if ui_table(folder / "oem_std5_ecn_kmc.npkg") != ui_table(folder / "oem_std5_kia.npkg"):
        raise ValueError("UI tables differ")
    blob = (root / "BIN/G40/oem_variant_resource.npkg").read_bytes()
    if blob != (root / "BIN/G45/oem_variant_resource.npkg").read_bytes():
        raise ValueError("G45 differs")
    vehicles, settings = {}, {}
    fields = ("frontSessionWindowSize", "rearSessionWindowSize", "minVolumeValue",
              "maxVolumeValue", "defaultQuiteModeVolume", "defaultTalkModeVolume")
    sections = Counter()
    for i, pos, doc in blocks(blob):
        if "CAR_LIST" in doc:
            sections["vehicle"] += 1
            for key, row in doc["CAR_LIST"].items():
                pair = row["Region"], key
                if pair in vehicles:
                    raise ValueError(pair)
                vehicles[pair] = row
                if key.startswith("JF") and row["Region"] in ("NAM", "EUR"):
                    print(i, pos, *pair, row["Platform"], row["CANVersion"], row["CCANSupport"])
        elif "System" in doc:
            sections["settings"] += 1
            region = doc["MetaInfo"]["baseRegion"]
            settings[region] = [doc["System"][f] for f in fields]
            print(i, pos, region, settings[region])
        elif "ID" in doc.get("Data", {}):
            sections["labels"] += 1
        else:
            raise ValueError(i)
    print("Sections", sections)
    print("Profiles", len(vehicles), "fields", len(set().union(*vehicles.values())))
    for region in ("ALL", "EUR"):
        rows = [v for (r, _), v in vehicles.items() if region in ("ALL", r)]
        print(region, Counter((v["CANVersion"], v["CCANSupport"]) for v in rows))
    eur = vehicles["EUR", "JFPHEV"]
    for field in ("FuelType", "ECOVersion", "VehicleSpeedType", "ClusterType", "ClusterAdvancedTBTSupport"):
        print(field, eur[field])
    for key in ("JF17", "JFPEPHEV"):
        other = vehicles["EUR", key]
        print(key, "different fields", sorted(f for f in eur.keys() | other.keys()
                                              if eur.get(f) != other.get(f)))
    folder = root / "DATA/NATION/EUR"
    formats = Counter()
    for path in (folder / "RES/SOUND").glob("*.wav"):
        with wave.open(str(path)) as audio:
            formats[(audio.getnchannels(), audio.getsampwidth()*8, audio.getframerate())] += 1
    print("WAV channels/bits/Hz", formats)
    ev = json.loads((folder / "SEARCH/EVInfo.json").read_text(encoding="utf-8-sig"))
    print("EVInfo keys", sorted(ev))


if __name__ == "__main__":
    main(Path(sys.argv[1]))
