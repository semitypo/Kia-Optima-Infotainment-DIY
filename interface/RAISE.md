# Raise modules for the Optima JF PHEV

Reviewed 2026-12-14 for the European 2018 Sportswagon with LG 96560-A8970WK
and the catalogue-listed Harman 96370-D4300. No module was purchased or powered.
No vehicle connection, live CAN or UART test was made.

**Decision.** Investigate HYK64 first as a way to avoid designing an ADC,
clock and digital output stage. Keep the HYK73 with a supported Android MCU
and its matching loom if such a kit is demonstrated. Neither module has
verified D4300 compatibility. Do not select either by plug shape alone.

## What the sources support

|Module|Likely role|Limits|
|---|---|---|
|RZ-HYK64 / G-RZ-HYK64|Nominal 12 V, 16-position PH2.0 audio converter. The guides describe analogue stereo in and S/PDIF out. The word “decoder” in sales material can obscure the direction.|No verified input sensitivity, output swing, source impedance, sample rate, channel status, startup sequence or fixed versus variable level.|
|RZ-HYK73 / G-RZ-HYK73|Nominal 12 V, 20-position PH2.0 vehicle interface. The loom links the box to an Android receiver's serial connector, often described as eight positions. The receiver needs a corresponding Raise vehicle profile.|No verified UART levels, bitrate, message specification, CAN bitrate, transmit behaviour, D4300 volume control or sleep current. No evidence that it is a transparent USB or CAN adapter.|

The two [Pinmany listing guides](https://manuals.plus/ae/1005009220709427)
and [second listing, connector table](https://manuals.plus/ae/1005009222212183)
are secondary descriptions of related products. They may share the same
source. The first excludes cables. The second describes a choice of one
box. Treat G-prefixed labels as search leads and request the actual revision.
The original diagram images could not be visually checked due to a site
verification page. The following is a transcription of **signal groups** from
the indexed descriptions and text table. It is insufficient for wiring.

### HYK64 audio path

- BATT, GND and P.CONT appear separately. P.CONT could be an enable input.
  Direction, polarity, voltage, timing and the device driving it are unknown.
  Never infer a 12 V trigger from the box supply rating.
- AUX IN-L, AUX IN-R and AUX IN-GND suggest a stereo source. Check the
  actual radio's line outputs and maximum levels before selecting a converter.
- SPDIF+, SPDIF− and SPDIF-GND suggest a paired electrical output. No proof
  of complementary drive or compatibility with the D4300 load follows from
  these names. Keep the audio return and digital reference distinct in the
  design until a schematic shows their relationship.
- No CAN or UART is named in the [16-way diagram description](https://manuals.plus/ae/1005009220709427/images/S3acbf2be6147473fba1ceaddfc0d40531.jpg).
  A [different HYK80/HYK64 listing, section 2.2](https://manuals.plus/ae/1005013240842433)
  explicitly claims both stereo conversion and dual CAN for HYK64. The
  discrepancy could be a listing error or a revision difference. HYK64
  standalone operation remains a testable hypothesis.

### HYK73 control path

- The text table groups BATT/GND, CAN-H/L and UART-RX/TX. The latter link
  is between the decoder and receiver MCU. Do not conflate receiver serial
  data with raw CAN frames or route it into the candump parser.
- Other labels include ACC-IN, ILL-OUT, PARK-OUT, REV-IN, REV-OUT and
  CAM-PWR. Do not infer switched accessory power output from ACC-IN, or
  a suitable camera voltage, video converter or video presence from CAM-PWR.
- VOL-EN1/2, TUNE-EN1/2, SW-KEY, SWC-IN and KEY1/2 are leads for panel
  and steering controls. Their labels do not establish amplifier gain
  commands, wiring type, logic levels or support for the original panel.
- [VwRaiseCanbox](https://github.com/icarome/VwRaiseCanbox) describes a
  Volkswagen-specific Raise serial profile. Its baud rate and message
  definitions must not be assigned to HYK73 without a matching source.

## Fitment evidence

1. A [DUDUAUTO owner's starting configuration](https://forum.dudu-auto.com/d/2110-canbus-integration-not-working/4)
   was a 2016 Middle East Hyundai Grand Santa Fe with factory navigation and
   amplification. The [follow-up](https://forum.dudu-auto.com/d/2110-canbus-integration-not-working/19)
   reports improved operation with DUDU7, HYK73, HYK64 and a different harness.
   Multiple things changed. This does not isolate a single module, prove
   autonomy, or establish fit on a Kia wagon.
2. The [receiver-specific compatibility table, p. 76](https://reiaudio.com.br/wp-content/uploads/2025/08/CANBUS_Compatibility_list.pdf#page=76)
   lists G-RZ-HYK64 as HYK-Amplifier. [Page 88](https://reiaudio.com.br/wp-content/uploads/2025/08/CANBUS_Compatibility_list.pdf#page=88)
   lists G-RZ-HYK63 for Optima 2017 and K5 2016–19, with different support
   marks. The marks apply to DMH-AP6650BT/SPH-PF97BT. They cannot establish
   Android compatibility. No HYK73 entry was found. There is no evidence in
   this table that HYK73 supersedes HYK63. PDF size 1,712,835 bytes, SHA-256
   `72dda79394f0850102dd082020f66eca5cb9d2969a34e727481e12406e86e6ab`.
3. [Trioma](https://trioma.ru/instructions/base/instruktsiya-k-audio-interfejsu-kantri-1/)
   supports investigating separate digital audio and CAN control in the H1
   family. It replaces the amplifier. It cannot certify either Raise box.

## Integration choices

|Design|What our module would do|Feasibility gate|
|---|---|---|
|Matched Android receiver, HYK73, HYK64 and loom|Keep receiver MCU and decoder paired. Our software can compare offline observations and expose status independently.|Obtain a demonstrated A97/D4300 package. A powered decoder may transmit automatically, so no in-car test under the current restriction.|
|HYK64 as audio subassembly|Feed verified stereo line audio into a tested converter. Use documented power control only after its electrical specification is known.|Show independent startup, decoded stereo and clean restart with HYK73 and vehicle absent. Original amplifier wake and gain remain separate unsolved requirements.|
|Our controller in place of the receiver MCU|First define an offline UART trace format from documented data. Preserve direction, timing and revision. Keep both data lines undriven by our hardware.|Defer active control until an exact HYK73 protocol and electrical interface are known. No vehicle transmissions are authorized.|

For [the existing test bench](README.md), a reverse request can only become
`reverse` after source verification. It cannot set `video`. Box power or a
serial response cannot set `digital` or `amplifier`. A decoded S/PDIF signal
could support `digital` at the measurement point. It still cannot establish
D4300 readiness. Keep the normalized Android volume separate from amplifier
gain. No live adapter was added.

## Evidence to request before spending

- Photos of both labels, hardware and firmware revisions, keyed connector faces
  with view direction and a continuity map for the supplied loom. Identify
  the receiver model, MCU and exact Raise menu profile. Ask how HYK63 and
  HYK73 differ for this pre-facelift wagon.
- A supplier bench recording with HYK64 alone and documented P.CONT conditions.
  Use identifiable left and right sources. Show receiver lock, decoded channel
  order, sample rate and restart after loss of power. Record differential
  amplitude and common mode with the specified load. A lock indication alone
  cannot establish the input sensitivity or impedance of the original amp.
- Separate proof from an existing A97/D4300 installation of volume, mute,
  fade, calls, prompts, alerts and sleep. Ask which component controls gain,
  whether a separate voice path exists and whether camera power is regulated.
- Require the full installed parts list under EUR 200 including Finnish taxes,
  shipping, trim, cables and all adapters. No verified package price yet.
