(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else (root.CQ = root.CQ || {}).companion = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const responses = Object.freeze([
    'The little meadow friend gives you a cheerful wave.',
    'Your companion wiggles happily beside the path.',
    'A gentle hello drifts back from your meadow friend.'
  ]);
  function createState() { return Object.freeze({ responseIndex: -1 }); }
  function greet(state) {
    if (!state || !Number.isInteger(state.responseIndex)) return state;
    return Object.freeze({ responseIndex: (state.responseIndex + 1) % responses.length });
  }
  function response(state) {
    if (!state || !Number.isInteger(state.responseIndex) || state.responseIndex < 0) {
      return 'Your meadow friend is here whenever you want to say hello.';
    }
    return responses[state.responseIndex];
  }
  return Object.freeze({ createState, greet, response });
});
