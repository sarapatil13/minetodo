const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const breathing = require('../src/breathingPause.js');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const moduleSource = fs.readFileSync(path.join(root, 'src/breathingPause.js'), 'utf8');

test('breathing pause state is immutable, toggleable and does not create invalid state', () => {
  const idle = breathing.createState();
  assert.deepEqual(idle, { active: false });
  assert.ok(Object.isFrozen(idle));
  const active = breathing.toggle(idle);
  assert.deepEqual(active, { active: true });
  assert.ok(Object.isFrozen(active));
  assert.equal(idle.active, false);
  assert.equal(breathing.toggle(active).active, false);
  assert.equal(breathing.setActive(active, true), active);
  assert.equal(breathing.setActive(active, 'yes'), active);
  assert.equal(breathing.toggle(null), null);
});

test('status copy is optional, pace-neutral and includes a stop cue', () => {
  assert.equal(breathing.statusMessage(breathing.createState()), 'The breathing pause is ready whenever you are.');
  assert.match(breathing.statusMessage(breathing.toggle(breathing.createState())), /comfortable pace, and stop whenever you like/);
});

test('breathing module has no storage, timers, DOM or listener side effects', () => {
  assert.doesNotMatch(moduleSource, /localStorage|sessionStorage|setInterval|setTimeout|addEventListener|document\.|window\./);
});

test('dashboard breathing widget provides instructions and an announced toggle state', () => {
  assert.match(html, /id="breathing-widget"/);
  assert.match(html, /id="breathing-toggle"[^>]*aria-pressed="false"/);
  assert.match(html, /id="breathing-status"[^>]*role="status"[^>]*aria-live="polite"/);
  assert.match(html, /As the circle grows, breathe in; as it shrinks, breathe out\./);
  assert.match(html, /Use a pace that feels comfortable\./);
});

test('app keeps breathing pause state in memory and updates only its widget', () => {
  assert.match(app, /let breathingPauseState = breathingPauseModule\.createState\(\);/);
  const render = app.match(/function renderBreathingPause\(\) \{[\s\S]*?\n\}/);
  assert.ok(render);
  assert.match(render[0], /aria-pressed/);
  assert.match(render[0], /breathing-status/);
  const pageRender = app.match(/function render\(\) \{[\s\S]*?\n\}/);
  assert.ok(pageRender);
  assert.match(pageRender[0], /renderBreathingPause\(\)/);
  const moodHandler = app.match(/\$\('mood-options'\)\.addEventListener\('click',[\s\S]*?\n\}\);/);
  assert.ok(moodHandler);
  assert.doesNotMatch(moodHandler[0], /renderBreathingPause/);
  const handler = app.match(/\$\('breathing-toggle'\)\.addEventListener\('click',[\s\S]*?\n\}\);/);
  assert.ok(handler);
  assert.match(handler[0], /breathingPauseModule\.toggle/);
  assert.match(handler[0], /renderBreathingPause\(\)/);
  assert.doesNotMatch(handler[0], /\brender\(|commitState|localStorage|transfer\./);
  assert.equal((app.match(/setInterval\(/g) || []).length, 1);
});

test('breathing module loads once before the app and its pulse respects responsive and motion preferences', () => {
  const scripts = Array.from(html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)).map((match) => match[1]);
  assert.equal(scripts.filter((source) => source === 'src/breathingPause.js').length, 1);
  assert.ok(scripts.indexOf('src/breathingPause.js') < scripts.indexOf('app.js'));
  assert.match(css, /\.breathing-widget/);
  assert.match(css, /\.breathing-toggle:focus-visible/);
  assert.match(css, /@keyframes breathing-pulse/);
  assert.match(css, /prefers-reduced-motion:\s*reduce[\s\S]*?\.breathing-orb\s*\{[^}]*animation:\s*none/);
});
