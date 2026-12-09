(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else (root.CQ = root.CQ || {}).taskSearch = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function normalizeQuery(query) {
    return typeof query === 'string' ? query.trim().toLowerCase() : '';
  }

  function filterTasks(tasks, options = {}) {
    if (!Array.isArray(tasks)) return [];
    const query = normalizeQuery(options.query);
    const status = options.status;
    const date = typeof options.date === 'string' && options.date ? options.date : null;

    return tasks.filter((task) => {
      if (!task || typeof task !== 'object') return false;
      if (date && task.date !== date) return false;
      if (status === 'open' && task.done === true) return false;
      if (status === 'done' && task.done !== true) return false;
      if (!query) return true;
      return typeof task.title === 'string' && task.title.toLowerCase().includes(query);
    });
  }

  return Object.freeze({ normalizeQuery, filterTasks });
});
