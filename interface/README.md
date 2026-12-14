# Optima JF interface prototype v1

The objective is a reusable interface between an Android receiver and the original
vehicle electronics. This first implementation is an offline JavaScript model.
There is no physical I/O, CAN socket, Android service, video feed or audio conversion.
Keep index.html, bridge.js and audio-trace.js together and open index.html locally. Choose **Suomi** or **English** at any time. Finnish is the default.
The browser remembers only the language if local storage is available.
Switching languages translates the event history without replaying inputs.
The raw JSON and Android key names stay unchanged.

- **Suomi** — Valitse **Toista kameravika** ja sitten **Videokuva**. Kuvan pitäisi palautua peruutuspyynnön pysyessä aktiivisena.
- **English** — Select **Simulate camera fault**, then **Video signal**. Video should return while reverse remains selected.

## Division of work

|Path|Our software|Required integration and missing evidence|
|---|---|---|
|Steering to Android|Map one button observation to one suggested Android key name.|Verify resistive or bus source, physical adapter and receiver input support. Key names alone do not generate Android input.|
|Rear camera|Keep reverse request and video presence separate.|Identify rear-only or surround equipment, supply, video type and receiver input. Image data stays outside the control interface.|
|D4300|Track amplifier confirmation, digital signal, mute and reported volume independently.|Verify amplifier control, audio levels, format, voice path and alerts. A hardware audio path is required. Software alone cannot produce a compatible physical output.|
|Power|Forget simulated session state on ACC changes or disconnect.|Validate actual ignition, standby, wake and sleep behavior separately. The prototype cannot switch power or verify parked current.|
|PHEV functions|No emulation.|Establish which settings are installed and which rely on AVN. Keep charging schedules conditional.|

A commercial harness or converter could supply individual physical functions. No
receiver, MCU, USB protocol or specific adapter has been selected. The total hardware
budget remains EUR 200. No vehicle transmissions, security system integration or
in-car testing are authorized by this prototype.

## USB audio feasibility for our interface

A possible bench source is a USB audio peripheral based on the TI PCM2903C.
This is a candidate for the digital audio stream only. It has no evidence of
compatibility with the electrical input or controls of the Kia amplifier.

|Boundary|Evidence|What still needs to be established|
|---|---|---|
|Android to USB|[Android USB audio, host mode and OEM requirements](https://source.android.com/docs/core/audio/usb) include 16-bit stereo at 32, 44.1 and 48 kHz.|Confirm USB host audio support and routing on the exact receiver. Check media, radio, calls, prompts and Android Auto separately, including simultaneous phone use.|
|USB to digital audio|[TI PCM2903C datasheet](https://www.ti.com/lit/ds/symlink/pcm2903c.pdf), pp. 4 and 17, documents S/PDIF on DOUT and the same three 16-bit stereo rates.|Start with 48 kHz stereo as a bench test choice. The chip has a single DOUT pin. Vehicle line levels, possible differential signalling, impedance and accepted rates are unknown. No direct connection is specified.|
|Digital audio to D4300|[Trioma Kantri-1 manual](https://trioma.ru/instructions/base/instruktsiya-k-audio-interfejsu-kantri-1/) identifies H1 as a replacement for Harman 96370-D4300.|That is the opposite direction to our project. Retaining the amplifier still requires evidence for wake, volume, mute and warning sounds.|

For a future read-only adapter, distinguish USB device detection from evidence
of digital audio at the output. Neither alone establishes amplifier readiness.
Leave `digital` and `amplifier` unknown without separate evidence. A USB volume
report cannot establish the D4300 volume. No part has been selected or ordered.

## Analogue source option for the bench

The [Maestro RR installation guide, Optima NAV + AMP 3.0, PDF p. 116](https://images.idatalink.com/corporate/Content/Manuals/RR-HK1/HK1-RR-AS-%28RR-HK2%29-EN_20231206.pdf#page=116)
and [NAV + AMP 4.0, PDF p. 123](https://images.idatalink.com/corporate/Content/Manuals/RR-HK1/HK1-RR-AS-%28RR-HK2%29-EN_20231206.pdf#page=123) both describe front RCA audio
feeding an rSPDIF1 at 48 kHz. This is a useful test rate for a prototype.
The numbers 3.0 and 4.0 identify applications in that guide. Neither identifies
our European Compact Gen5 unit. The [Optima Hybrid AR guide, pp. 89–91](https://images.idatalink.com/corporate/Content/Manuals/AR-HK/ADS-AR-HK3-AUD-IG-EN_20230628.pdf#page=89)
also describes copper S/PDIF and analogue/digital switching on the amplifier
replacement side. Its speaker chart includes rear surround channels, a reason
to avoid transferring its layout to the Finnish wagon.

If USB routing misses a source, one alternative to evaluate is the receiver's
stereo line output. Check that media, calls, prompts and Android Auto all
reach it. Verify independently how the receiver handles mute and gain. Two
stereo channels alone cannot carry independent front/rear levels. Whether
the original amplifier could apply its own fader remains an open question.

**Preferred candidate for a future bench experiment, 2026-12-14.**
TI lists the [PCM9211](https://www.ti.com/product/PCM9211) as active. Its
[datasheet, pp. 41, 46 and 93](https://www.ti.com/lit/ds/symlink/pcm9211.pdf#page=93)
documents an integrated stereo ADC and digital transmitter. Both transmitter
clock and audio source can select the ADC. The reset source is AUXIN1, so a
generic board using this chip needs verified routing and configuration.
The TXOUT function supplies a biphase signal. The correct electrical output
stage for the D4300 is still unknown. No direct vehicle connection is specified.

[DigiKey Finland](https://www.digikey.fi/en/products/detail/texas-instruments/PCM9211PTR/2351721)
listed a single PCM9211PTR at EUR 3.02 before VAT in an indexed price snapshot.
Recheck at purchase time. This covers the IC alone. A working interface would
also need a board, clock, power conditioning, input and output stages, controller,
connectors, harness, assembly, testing and shipping. No order has been placed.

**Earlier timing comparison only.** TI flags both [DIT4192IPW and DIT4192IPWR](https://www.ti.com/product/DIT4192/part-details/DIT4192IPW)
as Last Time Buy. The [DIT4096](https://www.ti.com/product/DIT4096) has the same
status. Avoid basing a new design on either family. The calculations below
describe the original two-chip example only. Recalculate levels and clocks
separately for any PCM9211 board.

**Component feasibility on paper.** A [TI PCM1808 ADC, pp. 4, 14 and 16](https://www.ti.com/lit/ds/symlink/pcm1808.pdf)
and a [TI DIT4192 transmitter, pp. 5–8](https://www.ti.com/lit/ds/symlink/dit4192.pdf)
have a common serial audio format. The following timing is a proposed test,
independent of the Kia wiring.

|Parameter|Proposed bench value|
|---|---|
|Serial data|Stereo 24-bit I²S between the chips, with the ADC supplying bit and frame clocks and the transmitter receiving them|
|Frame clock|48 kHz|
|Bit clock|64 × 48 kHz = 3.072 MHz|
|Shared master clock|256 × 48 kHz = 12.288 MHz|
|ADC full scale|3 V peak-to-peak at 5 V analogue supply, about 1.06 V RMS for a sine wave|

For example, a 2 V RMS sine source would produce 5.66 V peak-to-peak. It
would exceed the ADC's nominal range by about 5.5 dB before any headroom.
Require known line levels and suitable input conditioning. The rSPDIF1 gain
switch settings do not specify PCM1808 input limits.

The DIT4192 has a differential driver. Its existence cannot establish the
D4300 input type, voltage, impedance, isolation, word length or channel status.
No direct connection is proposed. This comparison does not address amplifier
wake, control or warning sounds. No cost or automotive qualification is assumed.

## Comparing a saved amplifier log

Open **Vahvistimen lokivertailu / Amplifier log comparison** and choose
**Näytä kuvitteellinen esimerkki / Show synthetic example**. The demonstration
shows an invented maximum of 45, a setting of 7, a request for 8, a display
level of 8 and a later setting of 8. This illustrates the comparison only. The example leaves pasted
text intact. **Vertaa lokia / Compare log** always analyses the text box.

The reader accepts a subset of [can-utils](https://github.com/linux-can/can-utils)
compact logs. Each line contains a timestamp in parentheses with 1–6 fractional
digits, channel, three hexadecimal digits for a standard identifier, then
`#` and 16 hexadecimal digits. Limit input to 1,048,576 characters. Use one
channel and one recording session at a time. The parser rejects mixed channels
among valid eight-byte records and decreasing timestamps among matches.
Unsupported records and unrelated identifiers count as skipped. The timeline
shows the first 50 initial observations and changes. Totals cover all matches.
The page does not save or upload logs. Avoid sharing raw recordings.

### Source of the comparison fields

[commaai/opendbc, hyundai_2015_mcan.dbc](https://github.com/commaai/opendbc/blob/a40652d341ea3161a6a10001fa74284d9d650f8c/opendbc/dbc/hyundai_2015_mcan.dbc)
at revision `a40652d341ea3161a6a10001fa74284d9d650f8c`, retrieved 2026-12-14.
The SHA-256 of the raw file was
`b18e69bdd30e53fe689b23fbd59779095249a1bb5b2391435e814a490fa924e4`.
Line numbers below refer to that raw file, including blank lines. This generic
description does not identify an Optima Sportswagon PHEV or a D4300.
All offsets are zero-based. The reader keeps the numerical values unscaled.

|Source lines|Candidate direction|Raw fields read in audio-trace.js|
|---|---|---|
|1346–1347|Head unit to amplifier|Main volume request, byte 0|
|797–800|Amplifier to head unit|Main setting, balance and fade, bytes 0–2|
|745–746|Amplifier to head unit|Maximum volume step, byte 0|
|818–819|Amplifier to head unit|Mute code, byte 0 bits 1–0|
|841–846|Amplifier to cluster and head unit|S/PDIF information, byte 1 bits 4–2|
|765–766 and 806–807|Amplifier to head unit|Call and guidance levels in separate records, byte 0|
|567–570|Head unit to cluster and HUD|Display level, byte 1 bits 7–2, and display mute code, byte 1 bits 1–0|

### Provenance and ambiguous identifiers

[Upstream PR 63](https://github.com/commaai/opendbc/pull/63) introduced the
[original Hyundai multimedia definition](https://github.com/commaai/opendbc/blob/ca352b3dc7e191c66063a4ec69a685f87bc8c700/hyundai_2015_mcan.dbc)
on 2017-12-28 without a description identifying a test car. Its SHA-256
matches the relocated 2024 file above. These two revisions count as one source.

There is a concrete ambiguity. Both tables define an eight-byte frame at
decimal 387 (0x183). The multimedia file calls it AMP_HU_PE_03. The
[2015 C-CAN file, line 386](https://github.com/commaai/opendbc/blob/a40652d341ea3161a6a10001fa74284d9d650f8c/opendbc/dbc/hyundai_2015_ccan.dbc#L386)
calls it REA11. Its raw file SHA-256 is
`d7f822e3a8d220cfde83aec2ae4ed28ddbc44a38ff29bea2e12e3e321d73a607`.
The [generic Hyundai/Kia definition, line 394](https://github.com/commaai/opendbc/blob/a40652d341ea3161a6a10001fa74284d9d650f8c/opendbc/dbc/hyundai_kia_generic.dbc#L394)
also calls it REA11 (SHA-256
`6eabe82bb0979caeb1e482d795f4c13e2153827cb29d50d9395632d4d8f74b73`).

The reader withholds both 0x183 and 0x080 unless at least one
other unshared amplifier-related identifier occurs in the same log.
It counts withheld rows separately from matches and skipped rows. The display
frame 0x197 cannot satisfy that condition. Even with more identifiers the
reader warns about this overlap. One additional identifier is a screening
rule only. It cannot prove the bus, sender, amplifier or signal mapping.

The [HyundaiCan receiver code](https://github.com/joshpatten/HyundaiCan/blob/main/receive.py)
uses HU_VolumeStatus and HU_MuteStatus. This is evidence for tracking a
display value separately. The test bench reports the candidate display level,
the head unit request and the amplifier setting independently. Their values
can differ. The reader never treats a matching display level as amplifier
acknowledgement or a raw mute or S/PDIF code as proof of sound.

The [HyundaiCan project](https://github.com/joshpatten/HyundaiCan) describes
fixed-level S/PDIF and separate volume control on a **2015 Genesis Lexicon**
system. This supports investigating that architecture on the Kia, with no
assumption that its audio levels or protocol match.

**Validation criterion.** Look for a documented recording from the same
head unit and amplifier with several independently annotated upward and
downward volume changes, pauses, mute and source changes. Compare the
request and returned setting across those changes. Preserve disagreements
and missing observations. A repeated correlation would support this mapping,
but would still leave electrical levels, wake, sleep and warning audio open.
No matching vehicle recording was available for this review. A failed match
can also reflect a different bus, recording format or missing traffic.

### Search of the Kia updater files

Run `python3 -I -B analysis/evidence/board_ids.py --audio PACKAGE_ROOT` from
the repository root. The audio option searches 14 terms listed in AUDIO_TOKENS
using ASCII and both UTF-16 byte orders, ignoring ASCII case. The manifest,
CAVNEU_K/upgrade.lgk and BIN subtree totalled 167 files and 1,377,297,465 bytes.
No literal matches were found. Maps were excluded. Compiled firmware need not
contain signal names, and packed data can hide them. This provides no independent
confirmation or exclusion of the profile. See [package analysis](../analysis/DEEP_SCAN.md).

## Local event contract

Call Optima.create() in a browser or require('./bridge.js').create() in Node.
The object has snapshot() and accept(event). One example input is
`{"v":1,"type":"button","value":"next"}`. The output is a new state snapshot plus
a one-shot androidKey field. sequence counts accepted inputs, including ignored ones.
Malformed events throw without updating state. The simulator expects ordered events.

|type|value|
|---|---|
|acc, reverse, video, digital, amplifier, muted|Boolean observation|
|volume|Integer 0-100 representing normalized Android feedback only|
|button|louder, quieter, next, previous or play|
|disconnect|true, resets all session observations|

ACC must be true before other observations are used. Reverse must be true before
video evidence is accepted. A video report remains current until replaced or cleared.
Loss of digital audio or amplifier confirmation resets the simulated mute flag.
These rules are design assumptions for testing. They are not Kia protocol discoveries.
There are no automatic timeouts yet. A future input adapter must invalidate stale
signals and handle reconnects before any reliance on live status.

## Reproduction and next milestone

Run `node --test interface/bridge.test.js interface/audio-trace.test.js interface/bench.test.js` from the repository
root with Node 22. The bench test runs the page handlers against element stubs.
It does not check browser rendering, the Android OS or a physical amplifier.

The next milestone is validation of the read-only log comparison against known
A97 and D4300 observations. Keep its results separate from live signal assignments. First test
reverse, video presence and steering independently. Keep amplifier command output
absent under the current no-transmission constraint. If retaining D4300 requires
active control, this offline design alone cannot complete that function.

## PCM9211 and D4300 compatibility review, 2026-12-14

**Decision.** Reject the bare PCM9211 or PCM9211EVM as a complete replacement
interface. Keep the chip as a possible audio source inside a larger design.
Compatibility of such a design with the retained D4300 remains unverified.

|Question|Evidence and limits|
|---|---|
|Is the amplifier relevant to this wagon?|The parts catalogue result is corroborated by the indexed [Swedish dismantler listing AL-L1178309](https://www.laga.se/visa-produkt?part=AL-L1178309). It records a visually identified 96370-D4300 from a 2018 Optima SW P-HEV. This is donor evidence only.|
|Can the chip generate digital audio?|[TI PCM9211 datasheet, pp. 7, 46, 93](https://www.ti.com/lit/ds/symlink/pcm9211.pdf) documents 48 kHz operation and selectable ADC to transmitter routing. TXOUT is a biphase function on MPO0 or MPO1. Table footnote 6 on p. 7 specifies logic levels for both outputs, high at least 2.8 V and low at most 0.5 V at the stated 4 mA test currents. These are logic limits, not a measured Kia waveform.|
|Are the two outputs a ready-made differential pair?|TI documents individually selectable output functions. No complementary automotive line pair is specified. The [TI evaluation board guide, pp. 9–10](https://www.ti.com/lit/ug/sbau174/sbau174.pdf#page=9) selects one MPO for optical output J3. Coaxial J5 is an input.|
|What is documented for the vehicle family?|[Trioma Kantri-3 sections 1–3](https://trioma.ru/instructions/base/instruktsiya-k-audio-interfejsu-kantri-1/) names 96370-D4300 as the H1 reference, describes electrical S/PDIF Hi and Lo plus separate CAN control, and mentions analogue guidance. Its device replaces the amplifier. Its startup rules and level scale do not establish original D4300 behaviour.|

Before choosing an output stage, obtain a matched electrical specification or
a documented original working pair with signal measurements covering voltage,
common mode, termination and format. Separately require evidence of wake, mute,
gain, calls, prompts, alerts and sleep with the amplifier retained. A documented
installation of the exact complete kit could establish practical fit without
establishing the internal signalling. No such demonstration or matched
recording was located. No purchase, connection or vehicle traffic occurred.

## D4300 input and control evidence, 2026-12-14

The target is the **input of the retained 96370-D4300**. No matched receiver
specification, board schematic or calibrated loaded waveform was found in the
public material reviewed. Search terms included 96370-D4300, 96370D4300,
35055510 (a seller cross-reference only), Optima JF SW, SPDIF, differential,
termination, voltage, impedance, CAN100 and the Russian equivalents.

|Parameter|Finding and design consequence|
|---|---|
|Signal voltage|Unknown. The [Trioma guide, section 5](https://trioma.ru/instructions/base/instruktsiya-k-audio-interfejsu-kantri-1/) identifies Hi and Lo on the adapter side. It gives no D4300 accepted differential swing, common-mode range or thresholds. Neither the PCM9211 logic limits nor a generic coax output rating can set the driver voltage.|
|Input impedance|Unknown. Neither cable impedance nor a DC resistance check establishes the amplifier's AC input impedance. No evidence selects a 75, 100, 110 or 120 ohm termination. Leave the termination and driver unspecified.|
|Control family|Trioma sections 1–3 associate H1 with 96370-D4300, CAN100 and a 0–45 volume scale on the emulator. Separate CAN control is the leading hypothesis. [A published Kia Ceed study](https://link.springer.com/article/10.1007/s11416-022-00430-5) measured 100 kbit/s on that car's M-CAN. It is a different vehicle. No Optima bus rate, wake sequence, timing, message set or acknowledgement semantics have been verified.|

### New read-only comparison fields

The [pinned multimedia description](https://github.com/commaai/opendbc/blob/a40652d341ea3161a6a10001fa74284d9d650f8c/opendbc/dbc/hyundai_2015_mcan.dbc)
defines separate mode, mute, information and capability fields. These are
hypotheses for inspecting saved logs. All byte offsets below start at zero,
with bit zero the least significant bit within that byte.

|Raw source lines|Reference field|Location|
|---|---|---|
|1376–1378, 831–833|AMP_SPDIFMode request and AMP_SPDIFModeState feedback|0x00A and 0x080, respectively, byte 1 bits 3–0|
|1383–1391, 818–823|AMP_SPDIFMute request and AMP_SPDIFMuteSt feedback|0x009 byte 2 bits 5–4 and 0x181 byte 2 bits 1–0|
|857–871|AMP_SupportSPDIFModeState|0x580 byte 3 bits 3–2|
|358–362|AMP_CANVerMajor and AMP_CANVerMinor|0x0D6 bytes 2 and 3. Version fields do not encode a verified bus speed.|

Keep these raw. The reference does not give a verified D4300 codebook.
The existing 0x180 information code and 0x181 general mute state remain
independent. A matching mode value does not show receiver lock or audible sound.

[Hyundai C-CAN line 482](https://github.com/commaai/opendbc/blob/a40652d341ea3161a6a10001fa74284d9d650f8c/opendbc/dbc/hyundai_2015_ccan.dbc#L482)
and [generic Hyundai/Kia line 491](https://github.com/commaai/opendbc/blob/a40652d341ea3161a6a10001fa74284d9d650f8c/opendbc/dbc/hyundai_kia_generic.dbc#L491)
assign 0x080 to EMS_DCT11. The reader withholds both 0x080 and 0x183 when
the only other hits are each other or the display. They cannot validate one
another. A source with confirmed provenance remains essential.

### Evidence needed to close the remaining gaps

1. Obtain the D4300 input circuit or a supplier specification for its load
   and allowed input levels. A documented, loaded Hi-minus-Lo waveform from
   an original A97/D4300 pair would show the operating swing at that point,
   but cannot alone reveal input impedance or all accepted levels.
2. Compare an existing, source-identified multimedia recording against
   timestamped volume changes, mute, source changes and normal power cycles.
   Require repeated agreement across sessions. Preserve contradictory cases.
3. Keep the hardware design provisional pending those results. The reader
   only processes saved text. No vehicle transmissions or hardware tests
   were performed.

## D4300 board photo review, 2026-12-14

**Result.** A verified exterior label gives an additional search term,
**2895269**. No matched open-board image was found with a readable input
stage. Receiver identity, differential input swing, common-mode range and
AC input impedance remain unknown.

|Evidence|Observation|Limit|
|---|---|---|
|[eBay 277407001607](https://www.ebay.com/itm/277407001607), visual review of photos 1–4|Finned HARMAN housing, two adjacent connector sections, closed back with D5 sticker, and a label with KIA 96370-D4300, HARMAN and 2895269.|Neither D5 nor 2895269 is established as a PCB revision or receiver part number. No internal component markings are visible.|
|[Swedish dismantler SV-L617314](https://laga.se/visa-produkt?part=SV-L617314), indexed catalogue text|Lists 2895269 as article number with 96370D4300 as original number.|Supports the label reading. No circuit details.|
|[Secondary catalogue](https://www.ebay.com/p/11060120087)|Also indexes 4912980E, 29461369 and 2614723.|Search leads only. No confirmed board interchangeability.|
|[AMP Performance repair listing](https://amp-performance.de/en/Hyundai-Santa-Fe-JBL-Amplifier.html) and [example gallery](https://amp-performance.de/en/photos-of-repair-examples.html)|The repair listing explicitly includes both 96370-D4300 and 96370-D4200. No D4300-labelled board could be identified in the public examples reviewed.|Shared repair service does not establish a common receiver or termination.|

Searches combined the part numbers above with Optima JF, Kia K5, Harman,
PCB, teardown, amplifier repair, Platine, naprawa, płytka, плата and 분해.
Some product galleries were inaccessible. Generic BMW Harman Logic7 images
and other Hyundai/Kia amplifiers were excluded. No third-party photos are
redistributed.

### What would resolve the electrical questions

Ask for existing photos of the same unit's label and both board faces,
including a legible close-up of the input connector, nearby small components,
IC markings and board revision. Trace the pair through protection, coupling,
termination and any line receiver to the digital decoder. The decoder may be
inside a DSP. The IC input rating alone cannot specify the connector voltage
or impedance. A schematic with component values or a documented impedance
measurement over the relevant frequency band is needed to establish the load.
A loaded differential waveform should state the measurement point, load,
peak-to-peak voltage and common-mode level. It describes an operating point,
not the full acceptance range.

### Unsent technical enquiry for the German repair specialist

Betreff – Technische Anfrage zum Harman 96370-D4300 / 2895269

Guten Tag,

wir möchten den Originalverstärker eines Kia Optima Sportswagon PHEV
(Modelljahr 2018) beim Radiowechsel weiterverwenden. Haben Sie bereits
Fotos der Platine eines 96370-D4300, auf denen die Bestückung am
S/PDIF-Eingang und die IC-Beschriftungen erkennbar sind? Können Sie den
Empfängerbaustein, die differentielle Eingangsimpedanz und den üblichen
Signalpegel in Vss zwischen Hi und Lo unter Last bestätigen? Auch ein
vorhandenes Oszillogramm mit Messbedingungen wäre hilfreich.

Wir suchen ausschließlich bereits vorliegende, kostenfrei mitteilbare
Informationen. Bitte keine kostenpflichtigen Arbeiten durchführen.

Vielen Dank!

## Raise integration options

[HYK64 audio conversion and HYK73 control interface](RAISE.md) covers the evidence for using each box, electrical unknowns and an isolated supplier test.
