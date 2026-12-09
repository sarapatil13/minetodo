const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const taskStorage = require('../src/storage.js');
const worldState = require('../src/worldState.js');
const stateCommit = require('../src/stateCommit.js');

const root = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');

function sourceFunction(source, name) {
  const start = source.indexOf('function ' + name + '(');
  assert.notEqual(start, -1, name + ' missing');
  return source.slice(start, source.indexOf('\n}', start) + 2);
}

function memoryStore(initial) {
  return {
    data: { ...initial },
    getItem(key) { return Object.prototype.hasOwnProperty.call(this.data, key) ? this.data[key] : null; },
    setItem(key, value) { this.data[key] = String(value); },
    removeItem(key) { delete this.data[key]; }
  };
}

function marker(overrides = {}) {
  return Object.assign({
    schemaVersion: stateCommit.RECOVERY_SCHEMA,
    createdAt: '2026-12-09T00:00:00.000Z',
    domains: { task: true, world: false },
    values: { task: 'previous-task-bytes', world: null },
    keys: { task: taskStorage.V2_KEY, world: worldState.KEY }
  }, overrides);
}

test('escapeHtml encodes every HTML attribute delimiter', () => {
  const escapeSource = sourceFunction(app, 'escapeHtml');
  const escapeHtml = vm.runInNewContext(escapeSource + '\nescapeHtml;');
  const encoded = escapeHtml('x\" onmouseover=\'alert(1)\'&<tag>');
  assert.equal(encoded, 'x&quot; onmouseover=&#39;alert(1)&#39;&amp;&lt;tag&gt;');
  assert.equal(/["'<>]/.test(encoded), false);
});

test('imported task identifiers are escaped in every task action attribute', () => {
  const render = sourceFunction(app, 'renderTasks');
  assert.equal((render.match(/data-id="\$\{escapeHtml\(t\.id\)\}"/g) || []).length, 3);
  assert.doesNotMatch(render, /data-id="\$\{t\.id\}"/);
});

test('stored world identifiers are escaped before entering decoration action attributes', () => {
  const render = sourceFunction(app, 'renderDecorationControls');
  assert.ok(render.includes('data-id="${escapeHtml(item.id)}"'));
  assert.ok(render.includes('data-id="${escapeHtml(record.id)}"'));
});

test('recovery refuses object payload values without changing either stored key', () => {
  const taskBefore = 'current-task-bytes';
  const worldBefore = 'current-world-bytes';
  const store = memoryStore({
    [taskStorage.V2_KEY]: taskBefore,
    [worldState.KEY]: worldBefore,
    [stateCommit.RECOVERY_KEY]: JSON.stringify(marker({ values: { task: { bad: true }, world: null } }))
  });
  const before = { ...store.data };
  const recovered = stateCommit.recover(store);
  assert.equal(recovered.ok, false);
  assert.match(recovered.issues[0], /unsupported shape/);
  assert.deepEqual(store.data, before);
});

test('recovery refuses non-boolean domain flags and invalid target keys without clearing the marker', () => {
  const cases = [
    marker({ domains: { task: 'true', world: false } }),
    marker({ keys: { task: taskStorage.V2_KEY, world: 'attacker-selected-key' } })
  ];
  for (const value of cases) {
    const store = memoryStore({
      [taskStorage.V2_KEY]: 'safe-task-bytes',
      [worldState.KEY]: 'safe-world-bytes',
      [stateCommit.RECOVERY_KEY]: JSON.stringify(value)
    });
    const before = { ...store.data };
    const recovered = stateCommit.recover(store);
    assert.equal(recovered.ok, false);
    assert.deepEqual(store.data, before);
  }
});
