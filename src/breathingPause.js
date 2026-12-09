(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else (root.CQ = root.CQ || {}).breathingPause = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function createState() {
    return Object.freeze({ active: false });
  }

  function setActive(state, active) {
    if (!state || typeof state.active !== 'boolean' || typeof active !== 'boolean') return state;
    if (state.active === active) return state;
    return Object.freeze({ active });
  }

  function toggle(state) {
    if (!state || typeof state.active !== 'boolean') return state;
    return setActive(state, !state.active);
  }

  function statusMessage(state) {
    return state && state.active
      ? 'The breathing pause is on. Follow the circle only at a comfortable pace, and stop whenever you like.'
      : 'The breathing pause is ready whenever you are.';
  }

  return Object.freeze({ createState, setActive, toggle, statusMessage });
});
