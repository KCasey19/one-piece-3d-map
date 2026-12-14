// Run with node --test. Inspect the globe coordinates before screen projection.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

const atlas = vm.createContext({
  document: {querySelector: () => ({getContext: () => ({})})},
  Image: class {}
})
for (const file of ['places.js', 'globe.js']) {
  const source = fs.readFileSync(path.join(__dirname, '../dist', file), 'utf8')
  vm.runInContext(source, atlas, {filename: file})
}
const {canals, canalPoint, voyagePoint, byId} = vm.runInContext(`
  project = (lon, lat, alt=0) => ({lon, lat, alt})
  ;({canals, canalPoint, voyagePoint, byId})
`, atlas)
const summit = byId.reverse

test('each Blue has one entrance beyond its Calm Belt, rising to the common summit', () => {
  const quadrants = {north:[-1,1], east:[1,1], west:[-1,-1], south:[1,-1]}
  for (const [key, [side, hemisphere]] of Object.entries(quadrants)) {
    const mouth = canalPoint(key, 1)
    assert.ok(hemisphere * mouth.lat > 28, key)
    assert.ok(side * (mouth.lon - summit.lon) > 0, key)
    assert.equal(mouth.alt, 0)
    const top = canalPoint(key, 0)
    assert.equal(top.lon, summit.lon)
    assert.equal(top.lat, summit.lat)
    assert.ok(top.alt > mouth.alt)
  }
})

test('only the eastward descent into Paradise ends in the Grand Line', () => {
  const exits = Object.keys(canals).filter(key => Math.abs(canalPoint(key, 1).lat) < 21)
  assert.deepEqual(exits, ['paradise'])
  const cape = canalPoint('paradise', 1)
  assert.ok(summit.lon < cape.lon && cape.lon < byId.whisky.lon)
  assert.ok(canalPoint('paradise', 0).alt > cape.alt)
})

test('the Straw Hat route stays in the canals between the mouths and summit', () => {
  const east = canalPoint('east', 1)
  const cape = canalPoint('paradise', 1)
  for (let i=0; i<=68; i++) {
    const into = voyagePoint(byId.loguetown, summit, i/68)
    const out = voyagePoint(summit, byId.whisky, i/68)
    if (into.lat <= east.lat) {
      const p = canalPoint('east', into.lat/east.lat)
      assert.ok(Math.abs(into.lon - p.lon) < 1e-8)
      assert.ok(Math.abs(into.alt - p.alt) < 1e-8)
    }
    if (out.lon <= cape.lon) {
      const p = canalPoint('paradise', (out.lon-summit.lon)/(cape.lon-summit.lon))
      assert.equal(out.lat, p.lat)
      assert.ok(Math.abs(out.alt - p.alt) < 1e-8)
    }
  }
})
