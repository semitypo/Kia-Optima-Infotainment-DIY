'use strict';
const assert = require('node:assert/strict');
const {test} = require('node:test');
const {inspect} = require('./audio-trace.js');

test('raw request, feedback and maximum stay independent, including zero and repeats', () => {
  const result = inspect([
    '(1.0) bench 085#2D00000000000000',
    '(1.1) bench 00F#0800000000000000',
    '(1.2) bench 183#0001020000000000',
    '(1.3) bench 183#0001020000000000',
    '(1.4) bench 183#0701020000000000'
  ].join('\r\n'));
  assert.equal(result.matched,5);
  assert.deepEqual(result.fields.reported,{count:3,first:0,last:7,changes:1});
  assert.equal(result.fields.maximum.last,45);
  assert.equal(result.fields.requested.last,8);
  assert.equal(result.fields.balance.last,1);
  assert.equal(result.fields.fade.last,2);
  assert.deepEqual(result.changes.at(-1),{stamp:'1.4',name:'reported',value:7});
  assert.equal(result.changes.length,6);
});

test('isolate raw Motorola subfields from adjacent bits', () => {
  for (let byte=0; byte<256; byte++) {
    const hex=byte.toString(16).padStart(2,'0');
    const data=inspect('(0.0) x 180#FF'+hex+'FFFFFFFFFFFF\n(0.1) x 181#'+hex+'FFFFFFFFFFFFFF');
    assert.equal(data.fields.spdifCode.last,Math.floor(byte/4)%8);
    assert.equal(data.fields.muteCode.last,byte%4);
  }
  const only=inspect('(1.0) x 084#ff00000000000000\n(1.0) x 082#0100000000000000');
  assert.equal(only.fields.handsFree.last,255);
  assert.equal(only.fields.navigation.last,1);
  assert.equal(only.fields.reported,undefined);
});

test('skip invalid lengths, nonstandard identifiers, unrelated frames and CAN FD', () => {
  const result=inspect(['183#1111111111111111','(1.1) bus 183#0102',
    '(1.1) bus 00000183#0100000000000000','(1.2) bus 183##01111111111111111',
    '(1.2) bus 198#AA11000000000000','(1.3) bus 183#ZZ11111111111111',''].join('\n'));
  assert.equal(result.skipped,6);
  assert.equal(result.matched,0);
  assert.deepEqual(result.fields,{});
});

test('refuse mixed channels, reversed chronology and oversized input', () => {
  const row='(1234567890.010001) x 183#FF00000000000000';
  assert.equal(inspect(row+'\n'+row.replace(' x ',' y ')).error,'mixedBus');
  assert.equal(inspect(row+'\n'+row.replace('010001','01')).error,'outOfOrder');
  assert.equal(inspect(' '.repeat(1048577)).error,'sizeError');
});

test('the timeline is bounded and totals still include every record', () => {
  const result=inspect(Array.from({length:80},(_,i)=>
    '('+i+'.0) x 085#'+i.toString(16).padStart(2,'0')+'00000000000000').join('\n'));
  assert.equal(result.changes.length,50);
  assert.equal(result.omitted,30);
  assert.equal(result.fields.maximum.last,79);
});

test('0x183 alone has another possible meaning, even with display and unrelated records', () => {
  const ambiguous='(1.0) a 183#0500010000000000\n(1.1) a 183#0600010000000000';
  const alone=inspect(ambiguous);
  assert.equal(alone.withheld,2);
  assert.equal(alone.matched,0);
  assert.deepEqual(alone.changes,[]);
  assert.deepEqual(alone.fields,{});
  const display=inspect(ambiguous+'\n(1.2) a 197#0018000000000000\n(1.3) a 198#0000000000000000\n(1.4) a 085#FF');
  assert.equal(display.withheld,2);
  assert.equal(display.matched,1);
  assert.equal(display.skipped,2);
  assert.equal(display.fields.displayLevel.last,6);
  assert.equal(display.fields.reported,undefined);
  assert.equal(display.changes.length,2);
  const supported=inspect(ambiguous+'\n(1.2) a 085#2D00000000000000');
  assert.equal(supported.withheld,0);
  assert.equal(supported.sharedFrames,2);
  assert.equal(supported.fields.reported.first,5);
  assert.equal(supported.fields.reported.last,6);
});

test('cluster level and mute remain independent of requests and amplifier feedback', () => {
  for (let b=0;b<256;b++) {
    const row='(0.0) test 197#FF'+b.toString(16).padStart(2,'0')+'FFFFFFFFFFFF';
    const {fields}=inspect(row);
    assert.equal(fields.displayLevel.last,Math.floor(b/4));
    assert.equal(fields.displayMute.last,b%4);
    assert.equal(fields.reported,undefined);
    assert.equal(fields.requested,undefined);
    assert.equal(fields.muteCode,undefined);
  }
  const split=inspect('(0.0) a 00F#0800000000000000\n(0.1) a 197#0025000000000000\n(0.2) a 183#0700000000000000');
  assert.deepEqual(['requested','displayLevel','reported'].map(k=>split.fields[k].last),[8,9,7]);
});

test('0x080 and 0x183 cannot corroborate each other, even with display traffic', () => {
  const r=inspect('(1.0) a 080#0005000000000000\n(1.1) a 183#0500000000000000\n(1.2) a 197#0014000000000000');
  assert.equal(r.withheld,2);
  assert.equal(r.matched,1);
  assert.equal(r.fields.modeState,undefined);
  assert.equal(r.fields.reported,undefined);
});

test('S/PDIF mode, mute and support use independent raw fields and preserve unassigned codes', () => {
  for (let b=0;b<256;b++) {
    const x=b.toString(16).padStart(2,'0');
    const y=(255-b).toString(16).padStart(2,'0');
    const rows=[
      '080#FF'+x+'FFFFFFFFFFFF','00A#FF'+y+'FFFFFFFFFFFF',
      '009#FFFF'+x+'FFFFFFFFFF','181#02FF'+y+'FFFFFFFFFF',
      '580#FFFFFF'+x+'FFFFFFFF','0D6#FFFF'+x+y+'FFFFFFFF'
    ];
    const r=inspect(rows.map((s,i)=>'('+i+'.0) test '+s).join('\n'));
    const f=r.fields;
    assert.equal(r.withheld,0);
    assert.equal(f.modeState.last,b%16);
    assert.equal(f.modeRequest.last,(255-b)%16);
    assert.equal(f.digitalMuteRequest.last,Math.floor(b/16)%4);
    assert.equal(f.digitalMuteState.last,(255-b)%4);
    assert.equal(f.muteCode.last,2);
    assert.equal(f.modeSupport.last,Math.floor(b/4)%4);
    assert.equal(f.canMajor.last,b);
    assert.equal(f.canMinor.last,255-b);
  }
});
