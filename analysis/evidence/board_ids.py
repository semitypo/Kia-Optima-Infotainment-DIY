"""Read-only search for target and comparison IDs in the update, excluding maps."""
from pathlib import Path
import sys

TOKENS = ("LAN7D23", "A8970", "LAN6120", "D4781", "LAN7727", "TCC893",
          "R7F701", "SAF775", "MTFC4G", "D029321", "D4300", "D4200",
          "LAN7227", "7227AUPD", "65352951", "EBR82752", "EBR88536",
          "D4785", "D4780", "EAX65352", "LAN7F23", "A8990")
FORMATS = ("ascii", "utf-16le", "utf-16be")
PATTERNS = [(token, encoding, token.lower().encode(encoding))
            for token in TOKENS for encoding in FORMATS]
KEEP = max(len(pattern) for _, _, pattern in PATTERNS) - 1


def scan(stream, block_size=4 << 20):
    tail = b""
    count = 0
    while chunk := stream.read(block_size):
        data = tail + chunk.lower()
        for token, encoding, pattern in PATTERNS:
            pos = data.find(pattern, max(0, len(tail) + 1 - len(pattern)))
            while pos >= 0:
                yield token, encoding, count - len(tail) + pos
                pos = data.find(pattern, pos + 1)
        tail = data[-KEEP:]
        count += len(chunk)


def main(root):
    paths = [root / "CAVNEU_K/upgrade.lgk", root / "Optima_WGN_PHEV_MY_17_EU.ver"]
    paths += sorted(p for p in (root / "BIN").rglob("*") if p.is_file())
    total = hits = 0
    for path in paths:
        if not path.resolve().is_relative_to(root.resolve()):
            raise ValueError("Outside package")
        with path.open("rb") as stream:
            for token, encoding, offset in scan(stream):
                print(path.relative_to(root), token, encoding, offset, flush=True)
                hits += 1
            total += stream.tell()
    print(len(paths), "files", total, "bytes", hits, "literal matches")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
