'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {create} = require('./bridge.js');
function session() {
  const bridge = create();
  return (type, value = true) => bridge.accept({v:1, type, value});
}
test('unknown, ACC off and disconnect suppress key events', () => {
  const send = session();
  for (const [type,value] of [['disconnect',true],['acc',false]]) {
    send(type,value);
    assert.equal(send('button','louder').androidKey, null);
  }
});
test('one Android intent per press, volume feedback is separate', () => {
  const send=session(); send('acc'); send('volume',30);
  const event=send('button','louder');
  assert.equal(event.androidKey,'KEYCODE_VOLUME_UP');
  assert.equal(event.volume,30);
  assert.equal(send('volume',34).androidKey,null);
});
test('reverse trigger is distinct from intermittent video', () => {
  const send=session(); send('acc'); send('video');
  assert.equal(send('reverse').camera,'waiting');
  assert.equal(send('video',false).camera,'missing');
  assert.equal(send('video').camera,'visible');
  assert.equal(send('reverse',false).camera,'hidden');
  assert.equal(send('reverse').camera,'waiting');
});
test('wake does not reuse camera, volume or amplifier state', () => {
  const send=session(); send('acc'); send('reverse'); send('video');
  send('amplifier'); send('volume',83); send('acc',false);
  const fresh=send('acc');
  assert.equal(fresh.camera,'unknown');
  assert.equal(fresh.volume,null);
  assert.equal(fresh.amplifier,null);
  assert.equal(fresh.muted,true);
});
test('audio readiness requires separate confirmations, level and unmute', () => {
  const send=session();
  assert.equal(send('acc').audio,'amp_unconfirmed');
  assert.equal(send('amplifier').audio,'digital_unconfirmed');
  assert.equal(send('digital').audio,'muted');
  assert.equal(send('muted',false).audio,'level_unknown');
  assert.equal(send('volume',35).audio,'ready');
  assert.equal(send('acc').audio,'ready');
  send('digital',false);
  assert.equal(send('digital').audio,'muted');
  send('muted',false); send('amplifier',false);
  assert.equal(send('amplifier').audio,'muted');
  assert.equal(send('disconnect').acc,null);
});
test('malformed, unsupported and out-of-range events leave state unchanged', () => {
  const b=create(), before=b.snapshot();
  for (const e of [{type:'volume',value:-1},{type:'volume',value:101},
    {type:'volume',value:1.2},{type:'acc',value:1},{type:'frame',value:1},
    {type:'button',value:'constructor'}, {type:'acc',value:true,v:2},
    {type:'acc',value:true,extra:true}]) {
    assert.throws(()=>b.accept({v:1,...e}),TypeError);
    assert.deepEqual(b.snapshot(),before);
  }
});
