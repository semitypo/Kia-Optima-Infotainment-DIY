# Kia Optima Sportswagon PHEV | Replacement decision

Review date 2026-12-14. Target is a European LHD 2018 JF PHEV wagon with LG
96560-A8970WK (LAN7D23EKJF) and factory Harman Kardon. The owner's parts
catalogue lookup identifies 96370-D4300 as the original amplifier application.
A physical label check and a matched European wiring diagram are still missing.

**Decision: hold purchase.** No reviewed 8 GB / 128 GB bundle demonstrates
this LG and D4300 combination, retained PHEV functions and a delivered total
of EUR 200 or less to Finland. This is a limit of the evidence, not a claim
that no such product exists.

## Build or buy under the EUR 200 ceiling

Buy a complete, proven Android receiver and vehicle interface together if the
supplier can demonstrate the features below. Keep the software, test bench and
log analysis in this project. A custom audio board is a fallback for a verified
gap. Developing a whole Android head unit adds display, processor, storage,
radio, power and integration costs before the original amplifier is addressed.

These are spending limits for comparing quotes, not retail price predictions.

|Receiver and trim, delivered including tax|Left for all other parts and charges|
|---:|---:|
|EUR 140|EUR 60|
|EUR 160|EUR 40|
|EUR 180|EUR 20|

Count the harness, amplifier interface, camera conversion, steering controls,
antenna and USB adapters and any additional taxes or shipping once. A single
all-inclusive quote avoids guessing which accessories a listing includes.
The supplied AliExpress screenshot shows EUR 217.45 for 8/128 GB. Even if the
EUR 15 coupon applies in full, EUR 202.45 exceeds the cap before extras.
A current delivered quote could not be verified.

First request a demonstration of the exact 96560-A8970WK and 96370-D4300
combination, including the harness and decoder labels. A listing mentioning
K5, Optima or CAN alone cannot close this gap. The [Raise guide](https://manuals.plus/ae/1005009220709427)
explicitly excludes cables. Do not buy loose boxes based on model years alone.
If the supplier cannot demonstrate amplifier control and normal vehicle sleep,
keep the purchase on hold. The [custom audio candidate](../interface/README.md#analogue-source-option-for-the-bench)
only addresses signal conversion. Its component price cannot establish a
complete hardware budget.

## What the sources establish

- [Kia European update matrix](https://update.kia.com/EU/EN/updateNoticeView/software-version)
  lists the 2017-18 WGN PHEV as JFAP.S5ALN.EU with JF_PHEV.EUR.SOP.017.1.240306.
  The separate PHEV 2018 entry JFBP.S5ALN.EU carries JF_PHEV_PE software.
  The downloaded manifest matches the first row. The installed build is unknown.
- [Kia Finland MY18 price and equipment list, pp. 4-5](https://www.kia.com/content/dam/kwcms/kme/fi/fi/assets/contents/Utility/price-list/Kia-Finland-Optima-PHEV-MY18-hinnasto-sedan-ja-wagon-tammikuu18.pdf#page=4)
  distinguishes the wagon's seven speakers plus 8-inch subwoofer from the
  sedan's nine plus subwoofer. Both use a separate 12-channel amplifier.
  Channel count does not establish input protocol. Rear view is listed for
  both trim columns, an additional 270-degree system for just one.
  Check which camera system is fitted before selecting a camera adapter.
- [Trioma Kantri-3, sections 1-3](https://trioma.ru/instructions/base/instruktsiya-k-audio-interfejsu-kantri-1/)
  names Harman 96370-D4300 as the reference for H1. Its H1 description uses
  CAN100 and a 0-45 volume range. The interface family receives stereo and
  calls via S/PDIF, control and alert information via CAN, and supports a
  separate differential analogue guidance path on some installations.
  This is strong evidence for the interface family. Trioma replaces the amp,
  whereas this project retains it. The adapter's own wake logic does not
  specify the original amp's behaviour. Do not select this device for the job.
- The [firmware comparison](DEEP_SCAN.md#multi-region-comparison-and-interface-evidence)
  independently found 0-45 defaults in six regions. The agreement with H1
  is interesting but cannot identify a decoder. CANVersion 2 is shared by
  all 41 European profiles. Neither value specifies a bus speed for the car.
- [PinoutGuide amplifier reference](https://pinoutguide.com/Car-Stereo-Hyundai-Kia/Kia_Optima_2014-2018_Harm_pinout.shtml)
  covers D4200. [Its PHEV radio reference](https://pinoutguide.com/Car-Stereo-Hyundai-Kia/Kia_Optima_PHEV_2017-2020_pinout.shtml)
  covers D4851WK. Do not transfer either set of terminal assignments to this car.

## Functions at risk beyond music

Source: [Kia Finland JF Plug-in Hybrid manual, 2017 edition](https://www.kia.com/content/dam/kwcms/kme/fi/fi/assets/contents/service/service-care/help-books/optima-phev-2017/Optima-PHEV-kayttoohjekirja-2017.pdf),
from the [Finnish handbook index](https://www.kia.com/fi/palvelut/huolto/ohjekirjat/).
This edition covers wagon examples and optional equipment. Verify fitted features
individually for MY18. Scheduled charging is conditional. The Finnish MY18 equipment list does not separately confirm it. Do not make it a purchase prerequisite if absent. For a read-only check, inspect the original PHEV menus for a schedule editor without changing any settings. A missing menu on a malfunctioning unit is inconclusive. PDF SHA-256 is
`284759f0b529b0eca408367c8f388137f5f3ff8f53595336802ee7dce16d05fd`.

|Reference|Dependency|Evidence required from the supplier|
|---|---|---|
|H5-H6, PDF 5-6|The original AVN sets and disables scheduled charging where present. An immediate charge override does not remove a recurring schedule.|Demonstrate viewing, editing, saving and clearing a schedule, including persistence across restart.|
|H23, PDF 23|Optional Coasting Guide uses a navigation route.|Show retained route information or disclose the loss. Android Auto display alone proves no integration.|
|4-142 to 4-143, PDF 280-281|Rear-view display and surround monitoring have distinct behaviour.|Identify rear-only or surround equipment. Document video format, supply and trigger, guidelines, view selection and original buttons.|
|6-65 to 6-66, PDF 546-547|Optional SLIF combines camera and navigation information. The cluster has its own setting.|Verify cluster and navigation functions separately. A loss of map input need not disable the entire recognition function.|
|8-56 to 8-59, PDF 699-702|AVN appears under MODULE 3, MULTI MEDIA and MODULE 2. MODULE 2 also lists AVM and amplifier. AMP has a separate listing.|Supply exact harness documentation and verified wake, mute, shutdown and standby behaviour. Fuse names cannot identify ACC pins or timeouts.|

Before any removal, document any available charge schedules, PHEV and assistance menus,
camera controls, steering buttons, warning sounds and radio settings. Record pre-existing
failures separately. The original navigation already fails and rear video is intermittent.
Do not promise a new receiver will fix an upstream video or USB fault.

## Candidate interfaces and exclusions

|Candidate|What is documented|Remaining issue|
|---|---|---|
|[Raise RZ-HYK73 + RZ-HYK64](https://manuals.plus/ae/1005009220709427)|Secondary guide lists amplified Optima 2017-21. Separate CAN and audio boxes with analogue stereo input and paired digital output.|[Module review](../interface/RAISE.md). HYK64 standalone operation and HYK73 fit remain unverified. Guide excludes cables. Require an exact populated harness, compatible Android MCU and evidence for LG plus D4300.|
|[Hiworld HYT2.20, TEYES 1875 B](https://teyes-market.ru/instrukcii-spravki/instrukcii/teyes-kia-optima-jf-komplekt-kamera/)|A JF retailer identifies this marking on one kit. Its amplifier reference is D4200.|Request kit label, both connector faces and D4300 validation.|
|[HYF2.20](https://manuals.plus/ae/1005008891035258)|Secondary guide claims integrated CAN and S/PDIF and lists Optima from 2018.|Different model code from HYT2.20. No documented interchangeability or pre-facelift wagon test.|
|[InCarTec 23-235](https://incartec.co.uk/product/Hyundai-and-Kia-Amplifier-Retention-Interface-2012-onwards-23-235)|Optima fitment listed for TF 2010-15.|Exclude from JF shortlist.|
|[Hyundai/Kia amplifier manager](https://github.com/baralgin1003/Hyundai_kia_amplifier_manager)|Open-source example requiring external hardware.|Generic Optima mention only. No D4300 verification. No code run or bus traffic generated.|

## Additional amplifier interface checks

- **Maestro RR and rSPDIF1.** Both Optima NAV + AMP sections use front RCA
  inputs and a 48 kHz setting. The [bench notes](../interface/README.md#analogue-source-option-for-the-bench)
  explain why this is a useful experiment. Neither section verifies our LG,
  amplifier, Android receiver integration or European wagon harness.
- **Maestro AR and aHK3.** The [Hybrid guide, PDF pp. 89–91](https://images.idatalink.com/corporate/Content/Manuals/AR-HK/ADS-AR-HK3-AUD-IG-EN_20230628.pdf#page=89)
  is for installing an aftermarket amplifier. Its table includes left and right
  surround outputs. The regional speaker difference above matters here. Do not
  copy the chart into the wagon wiring plan.
- **Axxess.** [Metra's AXSP-HK](https://www.metraonline.com/product/AXSP-HK)
  requires a companion radio interface. The [AXDIS-HK3 application table, p. 2](https://metra-static.s3.amazonaws.com/documents/INSTAXDIS-HK3_web.pdf#page=2)
  lists a 2019 Optima with manual climate control. The [AXDIS-HK4 installation guide, p. 1](https://metra-static.s3.amazonaws.com/documents/INSTAXDIS-HK4.pdf)
  lists Tucson and Sorento. These documents provide no fitment evidence for
  the 2018 Optima PHEV wagon.

## Minimum evidence for a purchase

1. A single supported hardware set with receiver model, RAM and storage, harness
   and decoder labels, MCU version, trim, camera interface, USB and antenna adapters.
   Compare plug keying and occupied cavities. The apparent 38 + 35 positions are a
   photographic estimate. Neither count nor a generic Kia CAN menu proves fit.
2. A documented test on the same LG and amplifier combination covering music,
   calls, prompts, mute, volume across restarts, balance, fader, subwoofer, parking
   sounds and alerts. Identify digital conversion and amplifier control separately.
3. Demonstrate the applicable PHEV and camera functions above, steering buttons,
   Bluetooth and Android Auto through the intended USB path. Document normal
   locking, alarm and parked sleep with no bypass, no cut wires and no persistent
   battery drain. The previous installation's alarm event remains unexplained.
4. Written delivered total including Finnish taxes, shipping and all required
   adapters, plus return terms for failed retention. No order has been placed.

If no supplier can demonstrate the above, the next most informative evidence
is the exact European AVN and amplifier schematic, the installed amp label,
the populated harness faces and the spare unit's PCB revision. Further scans
of map graphics cannot establish these electrical details.
