const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const search = require('../src/taskSearch.js');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const moduleSource = fs.readFileSync(path.join(root, 'src/taskSearch.js'), 'utf8');
const storage = fs.readFileSync(path.join(root, 'src/storage.js'), 'utf8');
const transfer = fs.readFileSync(path.join(root, 'src/transfer.js'), 'utf8');

const tasks = [
  { id: 'a', title: 'Read a book', done: false, date: '2026-12-09' },
  { id: 'b', title: 'Book dentist', done: true, date: '2026-12-09' },
  { id: 'c', title: 'Send an email', done: false, date: '2026-12-10' },
  { id: 'd', title: 'Read a recipe', done: true, date: '' }
];

test('query normalization trims whitespace and ignores case', () => {
  assert.equal(search.normalizeQuery('  ReAd  '), 'read');
  assert.equal(search.normalizeQuery('   '), '');
  assert.equal(search.normalizeQuery(null), '');
});

test('title search is partial, case-insensitive, ordered and non-mutating', () => {
  const result = search.filterTasks(tasks, { query: 'BOOK' });
  assert.deepEqual(result.map((task) => task.id), ['a', 'b']);
  assert.deepEqual(tasks.map((task) => task.id), ['a', 'b', 'c', 'd']);
});

test('search combines with status and local-date filters', () => {
  assert.deepEqual(search.filterTasks(tasks, { query: 'book', status: 'open', date: '2026-12-09' }).map((task) => task.id), ['a']);
  assert.deepEqual(search.filterTasks(tasks, { query: 'book', status: 'done', date: '2026-12-09' }).map((task) => task.id), ['b']);
  assert.deepEqual(search.filterTasks(tasks, { date: '2026-12-10' }).map((task) => task.id), ['c']);
});

test('empty queries preserve the current list and unmatched queries return no tasks', () => {
  assert.deepEqual(search.filterTasks(tasks, { query: '   ' }), tasks);
  assert.deepEqual(search.filterTasks(tasks, { query: 'missing' }), []);
  assert.deepEqual(search.filterTasks(null, { query: 'read' }), []);
});

test('search module is pure and does not add search data to storage or backups', () => {
  assert.doesNotMatch(moduleSource, /localStorage|sessionStorage|setInterval|setTimeout|addEventListener|document\.|window\./);
  assert.doesNotMatch(storage, /taskSearch|task-search|searchQuery/i);
  assert.doesNotMatch(transfer, /taskSearch|task-search|searchQuery/i);
});

test('dashboard exposes a labelled search input and a clear control', () => {
  assert.match(html, /<label[^>]*for="task-search"[^>]*>Search task titles<\/label>/);
  assert.match(html, /id="task-search"[^>]*type="search"/);
  assert.match(html, /id="task-search-clear"[^>]*hidden/);
});

test('app combines search with existing filters and keeps it in page memory', () => {
  assert.match(app, /let taskSearchQuery = '';/);
  const visible = app.match(/function visibleTasks\(\) \{[\s\S]*?\n\}/);
  assert.ok(visible);
  assert.match(visible[0], /taskSearchModule\.filterTasks/);
  assert.match(visible[0], /selectedDateKey/);
  assert.match(visible[0], /activeFilter/);
  const input = app.match(/\$\('task-search'\)\.addEventListener\('input',[\s\S]*?\n\}\);/);
  assert.ok(input);
  assert.match(input[0], /taskSearchQuery = event\.target\.value/);
  assert.match(input[0], /renderTasks\(\)/);
  assert.doesNotMatch(input[0], /commitState|localStorage|transfer\./);
  const clear = app.match(/\$\('task-search-clear'\)\.addEventListener\('click',[\s\S]*?\n\}\);/);
  assert.ok(clear);
  assert.match(clear[0], /taskSearchQuery = ''/);
  assert.match(clear[0], /\.focus\(\)/);
  assert.match(clear[0], /renderTasks\(\)/);
});

test('search module loads once before app.js and the toolbar wraps at narrow widths', () => {
  const scripts = Array.from(html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)).map((match) => match[1]);
  assert.equal(scripts.filter((source) => source === 'src/taskSearch.js').length, 1);
  assert.ok(scripts.indexOf('src/taskSearch.js') < scripts.indexOf('app.js'));
  assert.match(css, /\.task-search \{/);
  assert.match(css, /\.task-search input:focus-visible/);
  assert.match(css, /@media\s*\(max-width:\s*440px\)[\s\S]*?\.task-search\s*\{[^}]*flex-basis:\s*100%/);
});
