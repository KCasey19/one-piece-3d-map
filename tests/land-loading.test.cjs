// Simulate slow image requests without an external DOM or graphics dependency.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

function loadAtlas() {
  const drawn = []
  const atlas = vm.createContext({
    document: {querySelector: () => ({getContext: () => ({})})},
    // A browser can report image dimensions long before pixels are ready.
    Image: class {naturalWidth = 4096},
    requestAnimationFrame: () => 1,
    drawn
  })
  for (const file of ['places.js', 'globe.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../dist', file), 'utf8'), atlas)
  }
  return vm.runInContext(`
    softwareTerrain = img => () => drawn.push(img.src.split('?')[0])
    chartPixels = () => { throw Error('read mask before load') }
    ;({assets, settings, drawn, drawLand, terrainKey, hasLand, byId})
  `, atlas)
}

test('use the small map until the complete land image is ready', () => {
  const {assets, drawLand, drawn, hasLand, byId, terrainKey} = loadAtlas()
  drawLand()
  assert.equal(drawn.length, 0)
  assets['land-base'].onload()
  drawLand()
  assert.equal(hasLand(byId.alabasta), true)
  assert.equal(terrainKey(byId.alabasta.lon, byId.alabasta.lat), '')
  assets.land.onload()
  drawLand()
  assert.deepEqual(drawn, ['images/land-base.webp', 'images/land.webp'])
})

test('keep the large islands visible on failed downloads and respect the layer switch', () => {
  const {assets, drawLand, drawn, settings} = loadAtlas()
  assets.land.onerror()
  assets['land-base'].onload()
  drawLand()
  settings.terrain = false
  drawLand()
  assert.equal(drawn.length, 1)
  settings.terrain = true
  drawLand()
  assert.deepEqual(drawn, ['images/land-base.webp', 'images/land-base.webp'])
})

test('a late fallback cannot replace the full map', () => {
  const {assets, drawLand, drawn} = loadAtlas()
  assets.land.onload()
  drawLand()
  assets['land-base'].onload()
  drawLand()
  assert.deepEqual(drawn, ['images/land.webp', 'images/land.webp'])
})
