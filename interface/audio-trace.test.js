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
    '(1.2) bus 197#AA11000000000000','(1.3) bus 183#ZZ11111111111111',''].join('\n'));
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
