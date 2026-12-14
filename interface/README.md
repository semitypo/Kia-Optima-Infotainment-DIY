# Optima JF interface prototype v1

The objective is a reusable interface between an Android receiver and the original
vehicle electronics. This first implementation is an offline JavaScript model.
There is no physical I/O, CAN socket, Android service, video feed or audio conversion.
Open index.html locally next to bridge.js. Choose **Suomi** or **English** at any time. Finnish is the default.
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

Run `node --test interface/bridge.test.js interface/bench.test.js` from the repository
root with Node 22. The bench test runs the page handlers against element stubs.
It does not check browser rendering, the Android OS or a physical amplifier.

The next milestone is a read-only input adapter for a documented source. Obtain the
A97 wiring or a trace with known provenance before assigning any signal. First test
reverse, video presence and steering independently. Keep amplifier command output
absent under the current no-transmission constraint. If retaining D4300 requires
active control, this offline design alone cannot complete that function.
