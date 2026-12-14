// Read-only comparison against opendbc's hyundai_2015_mcan, not a Kia profile.
// No CAN device access, frame generation, persistence or bridge events.
'use strict';
const AudioTrace = (() => {
  // Byte indices are zero-based. Single-byte Motorola fields use the low bit
  // of the field as the shift. Preserve raw codes, including reserved values.
  const layout = new Map([
    [0x197, [['displayLevel', 1, 2, 63], ['displayMute', 1, 0, 3]]],
    [0x00f, [['requested', 0]]],
    [0x183, [['reported', 0], ['balance', 1], ['fade', 2]]],
    [0x085, [['maximum', 0]]],
    [0x181, [['muteCode', 0, 0, 3], ['digitalMuteState', 2, 0, 3]]],
    [0x009, [['digitalMuteRequest', 2, 4, 3]]],
    [0x00a, [['modeRequest', 1, 0, 15]]],
    [0x080, [['modeState', 1, 0, 15]]],
    [0x580, [['modeSupport', 3, 2, 3]]],
    [0x0d6, [['canMajor', 2], ['canMinor', 3]]],
    [0x180, [['spdifCode', 1, 2, 7]]],
    [0x084, [['handsFree', 0]]],
    [0x082, [['navigation', 0]]]
  ]);

  const sharedIds = new Set([0x183, 0x080]);

  function inspect(text) {
    if (typeof text !== 'string' || text.length > 1048576) return {error:'sizeError'};
    // C-CAN defines REA11 and EMS_DCT11 with the same IDs and lengths. Check the
    // whole recording before labelling anything from it as audio.
    const records = [];
    let hasAmpContext = false;
    const fields = {};
    const changes = [];
    let skipped = 0, channel, previousTime, omitted = 0, sharedFrames = 0;
    for (const raw of text.split('\n')) {
      const row = raw.trim();
      if (!row) continue;
      const parts = /^\((\d{1,10}\.\d{1,6})\)\s+([\w.-]{1,15})\s+([0-7][0-9a-f]{2})#([0-9a-f]{16})$/i.exec(row);
      if (!parts) { skipped++; continue; }
      const [,stamp,bus,id,hex] = parts;
      if (channel !== undefined && channel !== bus) return {error:'mixedBus'};
      channel = bus;
      const code = parseInt(id,16);
      if (!layout.has(code)) { skipped++; continue; }
      // Compare integer microseconds to avoid rounding on epoch timestamps.
      const [seconds, fraction] = stamp.split('.');
      const time = BigInt(seconds)*1000000n + BigInt(fraction.padEnd(6,'0'));
      if (previousTime !== undefined && time < previousTime) return {error:'outOfOrder'};
      previousTime = time;
      records.push({stamp,code,hex});
      if (sharedIds.has(code)) sharedFrames++;
      else if (code !== 0x197) hasAmpContext = true;
    }

    const withheld = hasAmpContext ? 0 : sharedFrames;
    const matched = records.length - withheld;
    for (const {stamp,code,hex} of records) {
      if (sharedIds.has(code) && withheld) continue;
      for (const [name,byte,shift=0,mask=255] of layout.get(code)) {
        const value = (parseInt(hex.slice(byte*2,byte*2+2),16) >> shift) & mask;
        const field = fields[name] ??= {count:0, first:value, last:value, changes:0};
        if (!field.count || field.last !== value) {
          if (field.count) field.changes++;
          if (changes.length < 50) changes.push({stamp,name,value});
          else omitted++;
        }
        field.count++;
        field.last = value;
      }
    }
    return {matched, skipped, withheld, sharedFrames, fields, changes, omitted};
  }

  return {inspect};
})();
if (typeof module !== 'undefined') module.exports = AudioTrace;
