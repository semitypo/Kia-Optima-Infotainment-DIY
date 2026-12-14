# Kia Optima Infotainment DIY

Developing a custom interface for replacing the LG LAN7D23EKJF (96560-A8970WK) in a 2018 European Optima Sportswagon PHEV. The main open questions are factory Harman Kardon audio and amplifier control, rear camera input, steering controls and sleep behaviour.

[Check compatibility and purchase criteria](analysis/FITMENT.md). [Read the offline analysis](analysis/DEEP_SCAN.md). No adapter or pin assignment is confirmed by these scans.

## Custom interface

[Offline prototype and test instructions](interface/README.md). Open interface/index.html locally with bridge.js and audio-trace.js in the same folder. Switch between **Suomi** and **English** during a test. The simulator and the read-only amplifier log comparison operate independently. The log reader uses a generic Hyundai reference profile, unverified on this Kia.

## Reproduce the checks

Use a local copy of the Kia updater package containing CAVNEU_K/upgrade.lgk and BIN/G40 and BIN/G45. The scripts use Python 3.10+ standard library only. They read package data without executing firmware or extracting maps.

From the repository root in Ubuntu on WSL2, replace the example path with the package directory.

```sh
python3 -I -B analysis/evidence/wsl_check.py "/path/to/Optima_WGN_PHEV_MY_17_EU"
```

The check compares parsed JSON with the two recorded scan results. A different package revision can produce different results. Individual scans work outside WSL2 using the same argument with lgk_scan.py or resources_scan.py.

## Publication

Only reviewed paths are allowed by .gitignore. Keep vehicle identifiers, photos, original packages, extracted files and private correspondence local. Review staged changes before each push. Never run extracted binaries, flash the unit or transmit vehicle network messages during this offline analysis.
