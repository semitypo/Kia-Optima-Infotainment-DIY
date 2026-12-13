# Phase B | LG LAN7D23EKJF and offline package analysis

## Scope and hardware
Target 96560-A8970WK, LG LAN7D23EKJF.AEU1KP (local photo 16744.jpg), rear chassis MBS63125401 (local photo 28852.jpg). Spare identity still unknown. No PCB photos available.

[LG parts listing](https://www.ersatzteileshop.de/geraete/lg-lan7d23ekjf-car-infotainment-ekhq-lan7d23ekjfaeu1kp-14210000) matches the service code. [Certification listing](https://fixedassets.ru/Classificators/Cert/1933219/) groups multiple LG models. [Sportage listing](https://www.ebay.de/itm/406894931434) also reports MBS63125401 for another radio. These sources do not establish board equivalence.

|Unresolved part|Evidence needed from unpowered spare after checking label|
|---|---|
|CPU / SoC|Package code or verified board BOM|
|Companion MCU|Controller marking and board reference|
|CAN transceiver|Marking and link to connector pair|
|S/PDIF path|Audio circuit and output stage markings, separate transmitter may be absent|
|Video decoder|Camera input stage markings, possible integrated decoder|
|Power management|Regulator and supervisor codes near inductors|
|RAM and flash|Full memory markings and revision|

Photograph both board faces straight on, include PCB revision and connector edge. Prioritize audio interface to D4300 and camera input before CPU identification. No evidence here validates a particular Android harness, amplifier wake or volume protocol, sleep or camera supply.

## CAVNEU_K/upgrade.lgk
1,058,281,221 bytes. SHA256 be1f30c160060dee65589de7df835c0021e5ebf846f41f8b2522686b98eebf41. All 16,148 full 64 KiB windows measured 7.99609 to 7.99804 bits/byte. No duplicate full aligned 4 KiB blocks by 128-bit hash. High entropy alone cannot identify encryption or compression.

Only ELF marker at 612644251 starts 7f454c46b9a0b895 (invalid class). Five ext magic hits assuming 4096-aligned image starts had impossible s_log_block_size values at magic minus 32 (all above 500 million). No gzip candidate passed the bounded probe. No recognizable Android boot header, plain Linux version or tested control strings. OS, CPU ISA, CAN, audio, camera, Android Auto, USB and power routines remain unresolved. Probes cannot exclude wrapped or unaligned content.

## BIN/G40
Both ExSL .enc files, signatures and variant resource match G45 byte for byte. EUR variant block 5 distinguishes JFPHEV (ECN-LGE) from JFPEPHEV (STD5-LGE). 21 ECN-LGE profiles share a platform tag, not necessarily hardware. The extracted profile stays local. CANVersion 2 is a configuration value only.

oem_std5_ecn_kmc.npkg and oem_std5_kia.npkg use PRNM with three contiguous little-endian id/offset/size entries at byte 32. Offsets below refer to the ECN file.
- RINM0001 at 68. Partial zlib probe at record +28 decoded 747 of 7393 entries (standard 826 of 8246). The variable-header scan below supersedes this partial probe.
- RLNM0001 at 28214499. Identical section body after 32 bytes across packages. 23 x 4336 UTF-16LE entries passed bounds and terminator checks per package. Length fields use code units. USB and volume labels are UI text only. No literal SPDIF or Android Auto match.
- RSNM0001 at 33238223. Index begins at relative 40. All 271 indexed records per package decompressed at record +4 with matching length and internal ID. Likely layout dimensions include 800x480 and 800x425. Physical screen resolution remains unknown.

## Reproduction
Run evidence/lgk_scan.py and evidence/resources_scan.py with Python 3 and the updater package root as sole argument. JSON stdout is recorded in the corresponding .json files. G45 comparison false also covers absent files. No extracted code executed or map datasets unpacked.

## WSL2 follow-up

Ubuntu 24.04 reproduced both recorded JSON results on kernel 6.18.58.1-microsoft-standard-WSL2.
Run python3 -I -B analysis/evidence/rinm.py PACKAGE_ROOT from the repository root for full image validation.

RINM record byte 8 holds a little-endian uint32 compressed length. Subtracting it from the indexed record length locates the zlib stream. Observed headers range from 12 to 406 bytes. Every nonempty record reached stream end without trailing bytes and decoded to width times height times the byte at offset 5.

|G40 package|Indexed|Empty|3 bytes/pixel|4 bytes/pixel|
|---|---:|---:|---:|---:|
|oem_std5_ecn_kmc.npkg|7393|2|85|7306|
|oem_std5_kia.npkg|8246|5|105|8136|

No decoded images were retained. This identifies navigation graphics and does not establish camera signal format, panel resolution or amplifier control.

## Package boundaries and ConB v2

Run python3 -I -B analysis/evidence/package_check.py PACKAGE_ROOT from the repository root.
WSL2 verified lengths and unsigned CRC32 against Optima_WGN_PHEV_MY_17_EU.ver for ten files. This checks consistency only. No signatures were authenticated.

- CAVNEU_K/upgrade.lgk CRC32 df8237be. A streaming scan including block boundaries found zero exact matches for the G40 libraries' 32-byte common prefix. Wrapped content remains possible.
- HKMC_Navi_LCN.apk has expected size zero. It provides no Android manifest or code.
- BIN/G40 and BIN/G45 libExSLAndroidJNI.enc and libExSLNavi.enc are 485024 and 48849232 bytes. Both lengths are multiples of 16. The two G40 files first differ at zero-based offset 32. Each .sign file is 256 bytes. These observations and the optional Rijndael notice in Text.Info/COPYRIGHT.TXT cannot identify a cipher, signature scheme or CPU.

All 145 BIN/Config/**/*.bin files parse as ConB v2. Little-endian uint32 fields at 8, 12 and 16 give total bytes, non-root record count and string storage units. At offset 32 each record starts with four uint16 fields. The first two specify key and value lengths in UTF-16LE units. Each nonempty string has a trailing zero unit. The last two fields sum to an apparent child count. All 73545 records including roots satisfy tree balance, exact end offsets and string terminators.

- BIN/Config/PRM6/EUR/SoundCodeGenConfig.bin contains sound_output_type 3 in language settings. No mapping to a physical output is established.
- EUR/NaviLifecycle.bin includes navigation component labels for route and positioning. No vehicle shutdown timing is established.
- PRM6/NAM/TpegCamera.bin references a North American speed-camera map. It is unrelated to rear video.
- No exact case-insensitive key matched spdif, canbus, amplifier, ignition, rear_camera, android_auto, usb or acc. Other names and other packages remain possible.
