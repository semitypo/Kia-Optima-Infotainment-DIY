"""Read-only search for target and comparison IDs or audio field names in the update, excluding maps."""
from pathlib import Path

TOKENS = ("LAN7D23", "A8970", "LAN6120", "D4781", "LAN7727", "TCC893",
          "R7F701", "SAF775", "MTFC4G", "D029321", "D4300", "D4200",
          "LAN7227", "7227AUPD", "65352951", "EBR82752", "EBR88536",
          "D4785", "D4780", "EAX65352", "LAN7F23", "A8990")
AUDIO_TOKENS = ("AMP_MainVolumeSetting", "AMP_MainVolumeSet", "AMP_MaxVolumeStep",
                "AMP_MuteState", "AMP_SPDIFInfo", "AMP_HFVolumeState",
                "AMP_NaviVolumeState", "AMP_HU_", "HU_AMP_", "MainVolume",
                "SPDIF", "S/PDIF", "MaxVolumeStep", "D4300")
FORMATS = ("ascii", "utf-16le", "utf-16be")


def scan(stream, block_size=4 << 20, tokens=TOKENS):
    patterns = [(token, encoding, token.lower().encode(encoding))
                for token in tokens for encoding in FORMATS]
    keep = max(len(pattern) for _, _, pattern in patterns) - 1
    tail = b""
    count = 0
    while chunk := stream.read(block_size):
        data = tail + chunk.lower()
        for token, encoding, pattern in patterns:
            pos = data.find(pattern, max(0, len(tail) + 1 - len(pattern)))
            while pos >= 0:
                yield token, encoding, count - len(tail) + pos
                pos = data.find(pattern, pos + 1)
        tail = data[-keep:] if keep else b""
        count += len(chunk)


def main(root, tokens=TOKENS):
    paths = [root / "CAVNEU_K/upgrade.lgk", root / "Optima_WGN_PHEV_MY_17_EU.ver"]
    paths += sorted(p for p in (root / "BIN").rglob("*") if p.is_file())
    total = hits = 0
    for path in paths:
        if not path.resolve().is_relative_to(root.resolve()):
            raise ValueError("Outside package")
        with path.open("rb") as stream:
            for token, encoding, offset in scan(stream, tokens=tokens):
                print(path.relative_to(root), token, encoding, offset, flush=True)
                hits += 1
            total += stream.tell()
    print(len(paths), "files", total, "bytes", hits, "literal matches")


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path)
    parser.add_argument("--audio", action="store_true", help="search for audio field names instead of board IDs")
    args = parser.parse_args()
    main(args.root, AUDIO_TOKENS if args.audio else TOKENS)
