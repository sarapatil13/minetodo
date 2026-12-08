(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else (root.CQ = root.CQ || {}).moodCheckin = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const MOODS = Object.freeze([
    Object.freeze({ id: 'very-low', label: 'Very low', icon: '😞' }),
    Object.freeze({ id: 'low', label: 'Low', icon: '😕' }),
    Object.freeze({ id: 'okay', label: 'Okay', icon: '😐' }),
    Object.freeze({ id: 'good', label: 'Good', icon: '🙂' }),
    Object.freeze({ id: 'great', label: 'Great', icon: '😊' })
  ]);

  function createState(selectedMoodId = null) {
    return Object.freeze({ selectedMoodId });
  }

  function moodFor(id) {
    return MOODS.find((mood) => mood.id === id) || null;
  }

  function selectMood(state, id) {
    if (!state || !moodFor(id)) return state;
    if (state.selectedMoodId === id) return state;
    return createState(id);
  }

  return Object.freeze({ MOODS, createState, moodFor, selectMood });
});
