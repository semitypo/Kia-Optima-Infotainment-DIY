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

## Multi-region comparison and interface evidence

Run `python3 -I -B analysis/evidence/variant_compare.py PACKAGE_ROOT` from the repository root.
Offsets below are decimal, zero-based file positions. Results apply to the downloaded update.

### Which Optima profiles are comparable?

The G40 and G45 copies of `oem_variant_resource.npkg` match byte for byte. All 25 directory
entries decode to JSON after Base64 decoding. Nine vehicle lists contain 206 region and
vehicle pairs, ten blocks carry label mappings and six contain regional settings.

|Block / byte|Region|Profile|Platform|
|---|---|---|---|
|5 / 40072|EUR|JFPHEV|ECN-LGE|
|5 / 40072|EUR|JF17|ECN-LGE|
|5 / 40072|EUR|JF, JFPE, JFPEPHEV|STD5-LGE|
|18 / 227676|NAM|JFPHEV19, JFPEPHEV|STD5-MOBIS|

The best profile for this investigation is EUR JFPHEV. The update does not prove which
profile the installed unit selects at runtime. JF17 differs in VehicleCode, FuelType,
ECOVersion, ClusterType and ISLAType. Treat North American listings and the European
facelift as separate fitment cases. A shared tag alone cannot confirm a harness.

All 41 European profiles and 196 of 206 profiles worldwide share CANVersion 2 and
CCANSupport No. Neither field distinguishes the amplifier interface or specifies CAN
bitrate. The other combinations are 2/Yes (6) and 3/No (4). EUR JFPHEV uses HEV,
ECOVersion 1.0, GPS/DR, ClusterType N/A and ClusterAdvancedTBTSupport No. These
navigation fields leave energy display, charging controls and physical inputs open.

### Audio and camera findings

Block 7 at byte 85692 declares EUR regional defaults. All six regions share 800 x 480
front and rear session windows, volume limits 0 to 45, defaultQuiteModeVolume 7
(spelling in file) and defaultTalkModeVolume 20. These are shared settings. Do not
derive panel resolution, camera video format or D4300 commands from them.

In both G40 PRNM files the RSNM0001 section points to a byte-identical 19295-byte
dMiN table at section-relative fields 32 and 36. It starts at file offset 34290706
in oem_std5_ecn_kmc.npkg and 36558000 in oem_std5_kia.npkg. The 16-byte header
contains five counts (108, 282, 148, 141, 13) matching 692 terminated UTF-8 entries.

|ECN byte|Entry|Interpretation|
|---|---|---|
|34293244|Setting_GuideVolumeMute|Guidance UI|
|34293268|Setting_EffectVolumeMute|Effect UI|
|34293293|Setting_VolumePriority|Volume priority UI|
|34295740|mapVehicleSpeedVisible|Map visibility, speed source unknown|
|34300930|rgCameraGuidanceSpeedLimitType|Speed warning context|
|34308914|chargerType|Charger UI, no charging control established|

All 11 WAV files under DATA/NATION/EUR/RES/SOUND have one channel, 16 bits and
22050 Hz. The playback link to the factory amplifier remains unknown.
DATA/NATION/EUR/SEARCH/EVInfo.json lists EV level, EV type and hydrogen pressure
filters. No vehicle-specific charging protocol was identified here.

### Bounded zlib verification

Run `python3 -I -B analysis/evidence/zlib_probe.py PACKAGE_ROOT`. The scanner tests
all byte offsets for dictionary-free zlib headers with DEFLATE, validates stream end
and checksum, and caps compressed input and decoded output at 4 MiB each per candidate.
No decoded files are saved. Synthetic streams beginning one byte before, at and one
byte after the read boundary passed. Corrupt checksums at all three positions failed.

|File|Candidate headers|Validated streams|
|---|---:|---:|
|BIN/G40/oem_std5_ecn_kmc.npkg|20165|7662|
|BIN/G40/libExSLAndroidJNI.enc|250|0|
|BIN/G40/libExSLNavi.enc|23829|0|
|CAVNEU_K/upgrade.lgk|517423|0|

The positive control total matches 7391 images plus 271 layout records. No valid
standalone zlib streams were detected in the other three files under these conditions.
This test cannot exclude raw DEFLATE, dictionary compression, other containers or
encryption. CPU, OS, power routines and driver implementations remain unresolved.

## Board evidence from public photographs (2026-12-14)

Target: LG LAN7D23EKJF.AEU1KP, A97, 96560-A8970WK. No dismantling requested.
The [LG parts index](https://www.ersatzteileshop.de/geraete/lg-lan7d23ekjf-car-infotainment-ekhq-lan7d23ekjfaeu1kp-14210000)
matches the service code but supplies no board assembly number.
[TR24](https://tr24.ru/177-repair-car-multimedia-system-kia-hyundai.html)
and its [repair test video description](https://www.youtube.com/watch?v=uxy69clHO5s)
list multiple models including the target. The dedicated [repair page](https://tr24.ru/105-93600-remont-shtatnogo-golovnogo-ustroystva-kia-optima-lan6120ekjf.html)
names LAN6120EKJF. No inspected teardown pairs the target label with its own PCB.

### Comparison gallery

The [ANRCETI product list, p. 190](https://ro.anrceti.md/files/doc/lista_produselor_oc/Lista%20Web_01.07.2025.pdf#page=190)
lists both models together under Bluetooth/WLAN multimedia products. This provides a
reason to compare them without assuming common electronics.

The [D140 gallery at BazaDampov](https://bazadampov.ru/dampy-shtatnyh-golovnyh-ustrojstv/lan6120ekjf-aruskp1-96560-d4781wk-kia-optima)
shows a Russian-market **LAN6120EKJF, 96560-D4781WK**. The public photos were
reviewed in a browser. No firmware dump was downloaded or purchased.

|Photo|Observation|
|---|---|
|[Label](https://bazadampov.ru/image/cache/webp/cache/1-1000/229/additional/58b6-d140-12-0-1-1200x800.webp)|DGC instead of A97. Both labels show Bluetooth DID D029321.|
|[Rear](https://bazadampov.ru/image/cache/webp/cache/1-1000/229/additional/7c07-d140-13-0-1-1200x800.webp)|The LAN5000/5100KHAD rear cover marking and layout of the paired main sockets, blue coax and small sockets resemble the owner photographs.|
|[Open unit](https://bazadampov.ru/image/cache/webp/cache/1-1000/229/additional/9031-d140-14-0-1-1200x800.webp)|Board and display ribbons visible inside the case.|
|[Component side](https://bazadampov.ru/image/cache/webp/cache/1-1000/229/additional/65fb-d140-15-0-1-1200x800.webp) and [reverse](https://bazadampov.ru/image/cache/webp/cache/1-1000/229/additional/ea60-d140-21-0-1-1200x800.webp)|Board layout visible. Chip markings are insufficient to independently confirm the parts list.|

### LAN7227AUPD identification and correction

**The board in both LAN6120EKJF photo sets reads LAN7227AUPD MAIN,
EAX65352951, 2015.07.31-VER1.0/H. The board in the European LAN7D23EKJF
(A97, 96560-A8970WK) remains unconfirmed.** The date belongs to the PCB marking.

The earlier LAN7727AUPD transcription comes from [ServisNavi](https://servisnavi.ru/lg-mobis.html)
and the [BazaDampov catalogue](https://bazadampov.ru/lg). The following two photographs
show LAN7227AUPD next to the metal connector. The
[Remont-Aud record](https://remont-aud.net/dump/car_audio/lg/lg_lan6120ekjf_shassi_main_board_lan7227aupd_eax65352951/358-1-0-107426)
also lists both printed identifiers for LAN6120EKJF. Prefer the PCB photographs.

|Gallery and outer label|Board inscription|Sticker on shield|
|---|---|---|
|D83 [96560-D4781WK, DGC](https://bazadampov.ru/image/cache/webp/cache/1-1000/139/additional/20ae-d83-18-0-1-1200x800.webp)|[LAN7227AUPD / EAX65352951](https://bazadampov.ru/image/cache/webp/cache/1-1000/139/additional/bb58-d83-6-0-1-1200x800.webp)|[EBR88536963, ARUSKP6](https://bazadampov.ru/image/cache/webp/cache/1-1000/139/additional/afb0-d83-7-0-1-1200x800.webp)|
|D267 [96560-D4785WK, DMF](https://bazadampov.ru/image/cache/webp/cache/1-1000/381/additional/18ee-d267-17-0-1-1200x800.webp)|[LAN7227AUPD / EAX65352951](https://bazadampov.ru/image/cache/webp/cache/1-1000/381/additional/e87d-d267-13-0-1-1200x800.webp)|[EBR82752063, ARUSKP5](https://bazadampov.ru/image/cache/webp/cache/1-1000/381/additional/61e0-d267-14-0-1-1200x800.webp)|

The D140 [shield sticker](https://bazadampov.ru/image/cache/webp/cache/1-1000/229/additional/361b-d140-1-0-1-1200x800.webp)
reads EBR82752006, ARUSKP1. Treat the gallery associations as published.
The stickers differ even where a PCB inscription agrees. The exact scope of the
EBR codes is undocumented here. No identical population or pin assignment follows.

**Target check.** The owner's A97 label and both reference labels share E11
10R-059208. The D83 and A97 labels also share D029321. These numbers and the rear
cover establish useful comparison points but cannot identify the PCB.
[PartSouq](https://partsouq.com/en/catalog/genuine/diagram?c=KIA202404&number=96560A8970WK&ssd=%24%2AKwFhXGFwBWA2ICsSLnVpJiJxGRABAQIUbzsyOn9wMHZpcB4eSzYoYWZlYHF-dyQoPjoScCgqDBI8NE08fgUDYRgwF3QpVVtYZWpnZS0NJSR-RFcWHysLIyEjFzMyLWViFGxqZWUAQQAAAACzL-cC%24&vid=1261183916)
lists the A8970WK wagon assembly with 961NFC (RDS) separately from A8990WK
with 961NFD (RDS plus DAB). The listing does not specify their main boards.
The [exact model listing](https://krik.bg/products/kia-optima-navigaciya-lan7d23ekjf-96560-a8970wk-2e4fc1188)
does not establish an internal board number.

The decisive evidence would be a service parts cross-reference for
LAN7D23EKJF.AEU1KP to the PCB code and revision or a single A97 teardown
showing both the original label and the printed PCB number. A seller can
supply this from an already dismantled unit. Until then use LAN7227AUPD as a
comparison lead only. Do not select an amplifier adapter or pinout from it.

### Reported parts for the comparison model only

The following parts are reported for the D140 comparison unit. A separate
[D83 close-up](https://bazadampov.ru/image/cache/webp/cache/1-1000/139/additional/9498-d83-13-0-1-1200x800.webp)
also shows the Telechips processor. The Remont-Aud entry gives a different
memory reference, so memory population should be checked per assembly.

|Function|Comparison lead|Limit|
|---|---|---|
|Processor|Telechips TCC8931|No target CPU or architecture confirmation.|
|MCU|R7F701D333|No identification of the external CAN transceiver.|
|Storage|JY001 / [Micron MTFC4GACAJCN-4M IT](https://www.digikey.com/en/products/detail/arcotek/MTFC4GACAJCN-4M-IT/24636249), 4 GB eMMC|Storage, not RAM. Target memory unknown.|
|Audio|[NXP SAF7751 family](https://www.digikey.com/en/products/detail/nxp-usa-inc/SAF7751HV-N205ZK/10238139), audio DSP|Does not establish a separate S/PDIF transmitter or D4300 control.|
|OS|Android 4.2.2 according to D140|Russian JF_17MY software. Do not assign to JF_PHEV.EUR.|

The CAN interface IC, camera decoder, power ICs, RAM and digital output stage
remain unidentified on A97. Shared enclosure, Bluetooth ID or connector geometry
cannot validate wiring. For an aftermarket replacement, stronger evidence would
be a tested A97 and D4300 harness with documented camera and standby behaviour.
The spare can remain in storage.

### Offline cross-check

Run `python3 -I -B analysis/evidence/board_ids.py PACKAGE_ROOT` to search the
manifest, CAVNEU_K/upgrade.lgk and BIN recursively for 22 candidate strings
in ASCII and both UTF-16 byte orders, ignoring ASCII case. WSL2 read 167 files
(1,377,297,465 bytes) and found zero literal matches. The scanner passed 330
synthetic tests varying token, encoding and block size. The repeat scan included
LAN7227, 7227AUPD, 65352951, EAX65352, EBR82752 and EBR88536 as well as
the older catalogue spelling. This is a raw-byte check.
It cannot exclude names inside packed or encoded content or identify the actual PCB.
