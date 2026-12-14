'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const html = fs.readFileSync(__dirname + '/index.html','utf8');

// Run the actual local handlers with minimal element stubs. No browser APIs required.
function openBench(localStorage) {
  const elements = [...html.matchAll(/<[a-z0-9]+ ([^>]+)>/g)].map(([,attrs]) => ({
    id: attrs.match(/id="([^"]+)"/)?.[1],
    dataset: Object.fromEntries([...attrs.matchAll(/data-(\w+)="([^"]+)"/g)].map(([,k,v])=>[k,v])),
    setAttribute(k,v) { this[k]=v; }
  }));
  const byId=id=>elements.find(e=>e.id===id);
  const control=name=>elements.find(e=>e.dataset.flag===name || e.dataset.key===name);
  const document={documentElement:{},getElementById:byId,querySelectorAll:s=>elements.filter(e=>e.dataset[s.slice(6,-1)])};
  const context=vm.createContext({document, localStorage});
  assert.match(html, /src="\.\/bridge\.js"/);
  for (const [,file] of html.matchAll(/<script src="\.\/([\w.-]+)"><\/script>/g)) {
    assert.ok(['bridge.js','audio-trace.js'].includes(file));
    vm.runInContext(fs.readFileSync(__dirname + '/' + file,'utf8'),context);
  }
  vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],context);
  const switchTo=lang=>elements.find(e=>e.dataset.locale===lang).onclick();
  return {byId, control, document, switchTo};
}

test('bench controls reproduce video loss and recovery, keys, audio and reset', () => {
  const {byId,control}=openBench();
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

test('language changes rerender the same session, including history and one-shot keys', () => {
  const {byId, control, document, switchTo}=openBench();
  assert.equal(document.documentElement.lang,'fi');
  byId('demo').onclick();
  for (const name of ['amplifier','digital','muted']) control(name).onclick();
  byId('volume').oninput({target:{value:'34'}});
  control('louder').onclick();
  const raw=byId('raw').textContent;
  const history=byId('events').textContent;
  assert.match(history,/Videokuva · pois/);
  switchTo('en');
  assert.equal(document.documentElement.lang,'en');
  assert.equal(document.title,'Optima JF · Interface test bench');
  assert.deepEqual(document.querySelectorAll('[data-locale]').map(b=>b['aria-pressed']),['false','true']);
  assert.equal(byId('demo').textContent,'Simulate camera fault');
  assert.equal(byId('camera').textContent,'Reverse detected, video missing');
  assert.equal(byId('audio').textContent,'Simulated audio path ready');
  assert.equal(byId('volume').value,34);
  assert.equal(byId('key').textContent,'KEYCODE_VOLUME_UP');
  assert.match(byId('events').textContent,/Video signal · off/);
  assert.match(byId('events').textContent,/Volume \+ → KEYCODE_VOLUME_UP/);
  assert.equal(byId('raw').textContent,raw);
  switchTo('fi');
  assert.equal(byId('events').textContent,history);
  assert.equal(byId('raw').textContent,raw);
  assert.equal(byId('camera').textContent,'Peruutus havaittu, video puuttuu');
  control('video').onclick();
  assert.equal(JSON.parse(byId('raw').textContent).sequence,10);
  assert.equal(byId('events').textContent.split('\n').length,9);
});

test('only the language preference persists and blocked storage is optional', () => {
  const preferences=new Map();
  const storage={getItem:k=>preferences.get(k),setItem:(k,v)=>preferences.set(k,v)};
  const bench=openBench(storage);
  bench.switchTo('en');
  bench.byId('demo').onclick();
  assert.deepEqual([...preferences.values()],['en']);
  const reopened=openBench(storage);
  assert.equal(reopened.document.documentElement.lang,'en');
  assert.equal(JSON.parse(reopened.byId('raw').textContent).sequence,0);
  const denied=()=>{throw Error('blocked')};
  const offline=openBench({getItem:denied,setItem:denied});
  assert.equal(offline.document.documentElement.lang,'fi');
  offline.switchTo('en');
  assert.equal(offline.byId('level').textContent,'unknown');
});

test('trace comparisons are bilingual, ephemeral and independent of simulation', () => {
  const {byId,switchTo}=openBench();
  byId('demo').onclick();
  const raw=byId('raw').textContent;
  const log=byId('log'), output=byId('comparison');
  log.value='(1.0) bench 183#0500000000000000';
  byId('example').onclick();
  assert.match(output.textContent,/Kuvitteellinen esimerkki/);
  assert.match(output.textContent,/Vahvistimen asetus  7 → 8/);
  switchTo('en');
  assert.match(output.textContent,/Synthetic example/);
  assert.match(output.textContent,/Level sent to cluster  8 → 8/);
  assert.match(output.textContent,/C-CAN also uses 0x183/);
  byId('compare').onclick();
  assert.match(output.textContent,/Pasted log/);
  assert.match(output.textContent,/Interpretation withheld/);
  assert.doesNotMatch(output.textContent,/Amplifier setting/);
  assert.doesNotMatch(output.textContent,/Head unit request/);
  switchTo('fi');
  assert.match(output.textContent,/Liitetty loki/);
  assert.match(output.textContent,/Tulkinta jätetty pois/);
  log.value='invalid';
  log.oninput();
  assert.equal(output.textContent,'');
  byId('compare').onclick();
  assert.match(output.textContent,/Ei sopivia rivejä/);
  byId('clear').onclick();
  assert.equal(log.value,'');
  assert.equal(output.textContent,'');
  assert.equal(byId('raw').textContent,raw);
});

test('mode feedback remains tentative and bilingual', () => {
  const {byId,switchTo}=openBench();
  byId('log').value='(1.0) a 080#0002000000000000\n(1.1) a 00A#0001000000000000';
  byId('compare').onclick();
  assert.match(byId('comparison').textContent,/S\/PDIF-tilan palaute  2 → 2/);
  switchTo('en');
  assert.match(byId('comparison').textContent,/S\/PDIF mode request  1 → 1/);
  assert.match(byId('comparison').textContent,/0x080/);
  assert.equal(JSON.parse(byId('raw').textContent).sequence,0);
});
