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
