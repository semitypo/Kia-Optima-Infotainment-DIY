import json, platform, subprocess, sys
from pathlib import Path
if len(sys.argv) != 2:
    sys.exit("Usage: wsl_check.py PACKAGE_ROOT")
src = Path(sys.argv[1]).resolve()
base = Path(__file__).resolve().parent
release = platform.release()
if "wsl2" not in release.lower():
    sys.exit("Expected WSL2 kernel: " + release)
print(release, flush=True)
for name in ("resources_scan", "lgk_scan"):
    data = subprocess.check_output([sys.executable, "-I", "-B", str(base / (name + ".py")), str(src)])
    if json.loads(data) != json.loads((base / (name + ".json")).read_text()):
        sys.exit("Result differs: " + name)
    print(name, "matches", flush=True)
