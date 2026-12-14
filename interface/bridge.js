// Transport-independent prototype. No I/O and no vehicle-specific frame IDs.
'use strict';
const Optima = (() => {
  const keys = Object.freeze({
    louder: 'KEYCODE_VOLUME_UP', quieter: 'KEYCODE_VOLUME_DOWN',
    next: 'KEYCODE_MEDIA_NEXT', previous: 'KEYCODE_MEDIA_PREVIOUS',
    play: 'KEYCODE_MEDIA_PLAY_PAUSE'
  });
  const bool = x => typeof x === 'boolean';
  const empty = () => ({acc: null, reverse: null, video: null, digital: null,
    amplifier: null, muted: true, volume: null});
  const validators = {
    acc: bool, reverse: bool, video: bool, digital: bool, amplifier: bool,
    muted: bool, volume: v => Number.isInteger(v) && v >= 0 && v <= 100,
    button: v => typeof v === 'string' && Object.hasOwn(keys, v),
    disconnect: v => v === true
  };
  function create() {
    let state = empty();
    let sequence = 0;
    function snapshot() {
      const active = state.acc === true;
      const camera = !active ? 'inactive' : state.reverse === null ? 'unknown'
        : !state.reverse ? 'hidden' : state.video === null ? 'waiting'
        : state.video ? 'visible' : 'missing';
      const audio = !active ? 'inactive' : state.amplifier !== true ? 'amp_unconfirmed'
        : state.digital !== true ? 'digital_unconfirmed' : state.muted ? 'muted'
        : state.volume === null ? 'level_unknown' : 'ready';
      return {v: 1, sequence, ...state, camera, audio};
    }
    function accept(event) {
      if (!event || event.v !== 1 || typeof event.type !== 'string'
          || !Object.hasOwn(validators, event.type) || !validators[event.type](event.value)
          || Object.keys(event).some(k => !['v', 'type', 'value'].includes(k))) {
        throw new TypeError('Invalid Optima v1 input');
      }
      const {type, value} = event;
      let androidKey = null;
      if (type === 'disconnect') state = empty();
      else if (type === 'acc') {
        if (state.acc !== value) state = {...empty(), acc: value};
      } else if (state.acc === true) {
        if (type === 'button') androidKey = keys[value];
        else if (type === 'video' && state.reverse !== true) {
          // A frame from an earlier reverse session must not satisfy a new one.
        } else {
          state[type] = value;
          if (type === 'reverse' && !value) state.video = null;
          if ((type === 'digital' || type === 'amplifier') && !value) state.muted = true;
        }
      }
      sequence++;
      return {...snapshot(), androidKey};
    }
    return {accept, snapshot};
  }
  return {create};
})();
if (typeof module !== 'undefined') module.exports = Optima;
