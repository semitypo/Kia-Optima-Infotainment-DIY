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

## Comparing a saved amplifier log

Open **Vahvistimen lokivertailu / Amplifier log comparison** and choose
**Näytä kuvitteellinen esimerkki / Show synthetic example**. The demonstration
shows an invented maximum of 45, a setting of 7, a request for 8 and a later
setting of 8. This illustrates the comparison only. The example leaves pasted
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

The display field on lines 567–570 is addressed to the cluster and HUD.
It is excluded because it cannot confirm the amplifier setting. Neither the
mute code nor the S/PDIF code is interpreted as a Boolean. A coincident ID,
a maximum of 45 or a matching pair alone cannot establish the profile.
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
