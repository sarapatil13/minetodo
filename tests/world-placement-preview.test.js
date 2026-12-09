const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
function functionSource(name) {
  const start = app.indexOf('function ' + name + '(');
  assert.notEqual(start, -1, name + ' is missing');
  return app.slice(start, app.indexOf('\n}', start) + 2);
}
test('world template provides coordinate preview and status while retaining numeric controls', () => {
  for (const expected of ['id="place-col"', 'id="place-row"', 'id="placement-preview" class="placement-preview" aria-hidden="true"', 'id="placement-preview-label" class="muted" role="status" aria-live="polite"', 'Dots show occupied object anchors; placement rules still check the saved world.']) assert.ok(html.includes(expected), expected + ' missing');
});
test('preview marks selected and occupied anchors from the composed map', () => {
  const render = functionSource('updatePlacementPreview');
  for (const expected of ['map.width', 'map.height', 'map.objects.find', "isSelected ? ' is-selected'", "isOccupied ? ' is-occupied'", 'Choose a column from 0 to', 'placement rules will check the saved world']) assert.ok(render.includes(expected), expected + ' missing');
  assert.doesNotMatch(render, /localStorage|commitState|decorations\.(place|move)/);
});
test('preview refresh uses active composed biome and supports legacy fallback', () => {
  const refresh = functionSource('refreshPlacementPreview');
  assert.ok(refresh.includes('composeWorldScene(currentXp(), savedWorldState).scene.map'));
  assert.ok(refresh.includes('updatePlacementPreview(baseWorldMap)'));
  const controls = functionSource('renderDecorationControls');
  assert.ok(controls.includes('composeWorldScene(currentXp(), savedWorldState).scene.map'));
  assert.ok(controls.includes('updatePlacementPreview(baseWorldMap)'));
});
test('delegated coordinate input refreshes only for the mounted CozyQuest view', () => {
  const start = app.indexOf("document.addEventListener('input'");
  const end = app.indexOf('\n});', start) + 4;
  const handler = app.slice(start, end);
  assert.ok(start >= 0 && end > start);
  for (const expected of ["target.id !== 'place-col'", "target.id !== 'place-row'", 'cozyView.hidden', 'cozyView.contains(target)', 'refreshPlacementPreview()']) assert.ok(handler.includes(expected), expected + ' missing');
});
test('place and move still use authoritative world decoration APIs', () => {
  const mutate = functionSource('mutateDecoration');
  assert.ok(mutate.includes('decorations.place(savedWorldState, id, cell, settings)'));
  assert.ok(mutate.includes('decorations.move(savedWorldState, id, cell, settings)'));
});
test('placement preview has a compact coordinate grid layout', () => {
  for (const expected of ['.placement-preview-wrap', 'grid-template-columns: repeat(var(--placement-grid-columns, 11), 11px)', '.placement-preview-cell.is-occupied', '.placement-preview-cell.is-selected']) assert.ok(css.includes(expected), expected + ' missing');
});
