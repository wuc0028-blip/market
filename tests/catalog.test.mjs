import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'

const catalog = JSON.parse(await readFile(new URL('../server/catalog.json', import.meta.url), 'utf8'))
test('catalog has unique products with valid prices, categories and local images', async () => {
  assert.equal(new Set(catalog.map(p => p.id)).size, catalog.length)
  assert.equal(new Set(catalog.map(p => p.name)).size, catalog.length)
  for (const product of catalog) {
    assert.ok(Number.isInteger(product.price) && product.price > 0)
    assert.ok(['数码影音', '居家生活', '穿搭运动', '咖啡日用'].includes(product.category))
    await access(new URL('../public/' + product.image, import.meta.url))
  }
})
