'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const html = fs.readFileSync(__dirname + '/index.html','utf8');

// Run the actual local handlers with minimal element stubs. No browser APIs required.
test('bench controls reproduce video loss and recovery, keys, audio and reset', () => {
  const elements = [...html.matchAll(/<(?:button|input|output|pre|span) ([^>]+)>/g)].map(([,attrs]) => ({
    id: attrs.match(/id="([^"]+)"/)?.[1],
    dataset: {flag:attrs.match(/data-flag="([^"]+)"/)?.[1], key:attrs.match(/data-key="([^"]+)"/)?.[1]},
    setAttribute(k,v) { this[k]=v; }
  }));
  const byId=id=>elements.find(e=>e.id===id);
  const control=name=>elements.find(e=>e.dataset.flag===name || e.dataset.key===name);
  const document={getElementById:byId,querySelectorAll:s=>elements.filter(e=>e.dataset[s.slice(6,-1)])};
  const context=vm.createContext({document});
  assert.match(html, /src="\.\/bridge\.js"/);
  vm.runInContext(fs.readFileSync(__dirname + '/bridge.js','utf8'),context);
  vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],context);
  assert.equal(control('video').disabled,true);
  byId('demo').onclick();
  assert.equal(byId('camera').dataset.error,'true');
  control('video').onclick();
  assert.equal(JSON.parse(byId('raw').textContent).camera,'visible');
  control('louder').onclick();
  assert.equal(byId('key').textContent,'KEYCODE_VOLUME_UP');
  for(const name of ['amplifier','digital','muted']) control(name).onclick();
  byId('volume').oninput({target:{value:'34'}});
  assert.equal(JSON.parse(byId('raw').textContent).audio,'ready');
  byId('reset').onclick();
  assert.equal(control('video').disabled,true);
  assert.equal(byId('volume').disabled,true);
  assert.equal(JSON.parse(byId('raw').textContent).acc,null);
});
