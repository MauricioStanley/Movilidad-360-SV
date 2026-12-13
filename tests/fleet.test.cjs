const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const catalog = vm.runInNewContext(fs.readFileSync('js/data.js', 'utf8') + '\nVEHICLES;');
const units = catalog.flatMap(vehicle => vehicle.units);

test('the homepage shows a vehicle in the current fleet', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  const photos = [...html.matchAll(/<img\b[^>]*src="\/(img\/vehicles\/[^"]+)"/g)];
  assert.ok(photos.length);
  for (const [, photo] of photos) assert.ok(units.some(unit => unit.photo === photo));
});

test('public vehicle and driver photos all belong to a current unit', () => {
  for (const [folder, field] of [['vehicles', 'photo'], ['drivers', 'driverPhoto']]) {
    const expected = new Set(units.map(unit => unit[field]).filter(Boolean));
    const files = fs.readdirSync('img/' + folder)
      .filter(file => /\.(avif|webp|png|jpe?g)$/i.test(file))
      .map(file => 'img/' + folder + '/' + file);
    assert.deepEqual(new Set(files), expected);
  }
});
