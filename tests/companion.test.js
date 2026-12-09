const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const companion = require('../src/companion.js');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const source = fs.readFileSync(path.join(root, 'src/companion.js'), 'utf8');

function functionSource(name) {
  const start = app.indexOf('function ' + name + '(');
  assert.notEqual(start, -1, name + ' is missing from app.js');
  const end = app.indexOf('\n}', start) + 2;
  return app.slice(start, end);
}

test('companion greetings are ephemeral, immutable and cycle through friendly responses', () => {
  const idle = companion.createState();
  assert.deepEqual(idle, { responseIndex: -1 });
  assert.ok(Object.isFrozen(idle));
  assert.match(companion.response(idle), /here whenever you want to say hello/);
  const first = companion.greet(idle);
  assert.ok(Object.isFrozen(first));
  assert.equal(idle.responseIndex, -1);
  assert.match(companion.response(first), /cheerful wave/);
  assert.match(companion.response(companion.greet(first)), /wiggles happily/);
  assert.match(companion.response(companion.greet(companion.greet(first))), /gentle hello/);
  assert.equal(companion.greet(null), null);
});

test('companion module has no persistence, timers, DOM or listener side effects', () => {
  for (const forbidden of ['localStorage', 'sessionStorage', 'setInterval', 'setTimeout', 'addEventListener', 'document.', 'window.']) {
    assert.equal(source.includes(forbidden), false, forbidden + ' must not be used');
  }
});

test('CozyQuest template exposes a native button and polite companion response', () => {
  const start = html.indexOf('<template id="cozyquest-world-template">');
  const end = html.indexOf('</template>', start);
  const template = html.slice(start, end);
  assert.ok(start >= 0 && end > start);
  assert.ok(template.includes('aria-label="Meadow companion"'));
  assert.ok(template.includes('<button type="button" class="secondary-btn companion-greet" id="companion-greet">'));
  assert.ok(template.includes('id="companion-response" role="status" aria-live="polite"'));
  assert.ok(template.includes('class="companion-face" aria-hidden="true"'));
});

test('delegated greeting updates only mounted CozyQuest UI and resets state with world lifecycle', () => {
  const destroy = functionSource('destroyWorld');
  const enter = functionSource('enterCozyQuest');
  assert.ok(destroy.includes('companionState = companionModule.createState()'));
  assert.ok(enter.includes('companionState = companionModule.createState()'));
  const handlerStart = app.indexOf("document.addEventListener('click'");
  const handlerEnd = app.indexOf('  const backBtn', handlerStart);
  const handler = app.slice(handlerStart, handlerEnd);
  assert.ok(handlerStart >= 0 && handlerEnd > handlerStart);
  for (const expected of ["target.closest('#companion-greet')", 'cozyView.contains(greetBtn)', 'companionModule.greet', 'companionModule.response']) {
    assert.ok(handler.includes(expected), expected + ' is missing');
  }
  for (const forbidden of ['commitState', 'localStorage', 'transfer.']) assert.equal(handler.includes(forbidden), false);
});

test('companion layout wraps on narrow screens and removes motion for reduced-motion users', () => {
  assert.ok(css.includes('.companion-widget'));
  assert.ok(css.includes('@media (max-width: 440px)'));
  assert.ok(css.includes('@media (prefers-reduced-motion: reduce)'));
  assert.ok(css.includes('.companion-face { transition: none; }'));
});

test('companion module loads once before app.js', () => {
  const scripts = Array.from(html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)).map((match) => match[1]);
  assert.equal(scripts.filter((item) => item === 'src/companion.js').length, 1);
  assert.ok(scripts.indexOf('src/companion.js') < scripts.indexOf('app.js'));
});
