const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

const source = fs.readFileSync(path.join(__dirname, '../dist/places.js'), 'utf8')
const {route, byId} = vm.runInNewContext(source + '\n;({route, byId})')
const stops = Array.from(route).filter(p => p.zone === 'paradise')

test('surface stops span Paradise evenly in voyage order between the Calm Belts', () => {
  assert.equal(stops[0], byId.whisky)
  assert.equal(stops.at(-1), byId.marineford)
  const step = (stops.at(-1).lon - stops[0].lon) / (stops.length - 1)
  // Reserve room for the Red Line at each end, without leaving a long empty reach.
  for (const gap of [stops[0].lon - byId.reverse.lon, byId.fishman.lon - stops.at(-1).lon]) {
    assert.ok(gap > step && gap < 2.5 * step)
  }
  for (const [i, p] of stops.entries()) {
    assert.ok(Math.abs(p.lat) < 21, p.id)
    assert.ok(Math.abs(p.lon - stops[0].lon - i * step) < 0.01, p.id)
  }
  assert.ok(Math.abs(byId.skypiea.lon - byId.jaya.lon) < step / 2)
})

test('the large Paradise coastlines surround their corresponding map markers', () => {
  const coast = fs.readFileSync(path.join(__dirname, '../terrain/coast.txt'), 'utf8')
  const rows = coast.split('\n').map(line => line.trim().split(/\s+/))
  // An archipelago can have its marker over water between multiple polygons.
  for (const id of ['whisky', 'garden', 'drum', 'alabasta', 'jaya', 'long-ring', 'sabaody']) {
    const points = rows.filter(row => row[0] === id).flatMap(row => row.slice(2).map(Number))
    for (const [axis, value] of [byId[id].lon, byId[id].lat].entries()) {
      const values = points.filter((_, i) => i % 2 === axis)
      assert.ok(Math.min(...values) < value && value < Math.max(...values), id)
    }
  }
})
