const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const mood = require('../src/moodCheckin.js');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const storage = fs.readFileSync(path.join(root, 'src/storage.js'), 'utf8');
const transfer = fs.readFileSync(path.join(root, 'src/transfer.js'), 'utf8');
const moduleSource = fs.readFileSync(path.join(root, 'src/moodCheckin.js'), 'utf8');

test('mood choices are five frozen, nonjudgmental options', () => {
  assert.deepEqual(mood.MOODS.map(({ id, label }) => [id, label]), [
    ['very-low', 'Very low'],
    ['low', 'Low'],
    ['okay', 'Okay'],
    ['good', 'Good'],
    ['great', 'Great']
  ]);
  assert.ok(Object.isFrozen(mood.MOODS));
  assert.ok(mood.MOODS.every(Object.isFrozen));
});

test('selection is immutable, replaceable, and rejects unknown choices', () => {
  const empty = mood.createState();
  assert.equal(empty.selectedMoodId, null);
  const selected = mood.selectMood(empty, 'okay');
  assert.deepEqual(selected, { selectedMoodId: 'okay' });
  assert.ok(Object.isFrozen(selected));
  assert.equal(empty.selectedMoodId, null);
  assert.equal(mood.moodFor('okay').label, 'Okay');
  assert.equal(mood.moodFor('unknown'), null);
  assert.equal(mood.selectMood(selected, 'unknown'), selected);
  const replaced = mood.selectMood(selected, 'great');
  assert.deepEqual(replaced, { selectedMoodId: 'great' });
  assert.notEqual(replaced, selected);
});

test('the mood module is pure and has no persistence, timers, or DOM listeners', () => {
  assert.doesNotMatch(moduleSource, /localStorage|sessionStorage|setInterval|setTimeout|addEventListener|document\.|window\./);
});

test('the dashboard provides accessible mood choices and explains their page-only lifetime', () => {
  assert.match(html, /id="mood-widget"/);
  assert.match(html, /id="mood-options"[^>]*role="group"[^>]*aria-label=/);
  assert.match(html, /id="mood-feedback"[^>]*role="status"[^>]*aria-live="polite"/);
  assert.match(html, /This check-in stays in this page and clears when you reload\./);
  const buttons = Array.from(html.matchAll(/<button[^>]*data-mood-id="([^"]+)"[^>]*aria-pressed="false"/g));
  assert.deepEqual(buttons.map((match) => match[1]), ['very-low', 'low', 'okay', 'good', 'great']);
});

test('the app keeps check-in state in memory and updates only the mood widget', () => {
  assert.match(app, /let moodCheckinState = moodCheckinModule\.createState\(\);/);
  const render = app.match(/function renderMoodCheckin\(\) \{[\s\S]*?\n\}/);
  assert.ok(render);
  assert.match(render[0], /aria-pressed/);
  assert.match(render[0], /mood-feedback/);
  const handler = app.match(/\$\('mood-options'\)\.addEventListener\('click',[\s\S]*?\n\}\);/);
  assert.ok(handler);
  assert.match(handler[0], /selectMood/);
  assert.match(handler[0], /renderMoodCheckin\(\)/);
  assert.doesNotMatch(handler[0], /\brender\(|commitState|localStorage|transfer\./);
  assert.doesNotMatch(storage, /moodCheckin|moodState|mood-history/i);
  assert.doesNotMatch(transfer, /moodCheckin|moodState|mood-history/i);
});

test('the module loads once before app.js and the control has responsive focus styling', () => {
  const scripts = Array.from(html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)).map((match) => match[1]);
  assert.equal(scripts.filter((source) => source === 'src/moodCheckin.js').length, 1);
  assert.ok(scripts.indexOf('src/moodCheckin.js') < scripts.indexOf('app.js'));
  assert.match(css, /\.mood-widget/);
  assert.match(css, /\.mood-option:focus-visible/);
  assert.match(css, /\.mood-option\[aria-pressed="true"\]/);
  assert.match(css, /@media\(max-width:1180px\)[\s\S]*?\.mood-widget \{[\s\S]*?grid-column: 1 \/ -1/);
});
