import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Readable } from 'node:stream'

const dir = await mkdtemp(join(tmpdir(), 'lexi-orders-'))
process.env.LEXI_DATA_DIR = dir
const { orderMiddleware } = await import('../server/orders.mjs')
after(async () => { await rm(dir, { recursive: true, force: true }) })
async function request(url, method, body) {
  const req = Readable.from([JSON.stringify(body)])
  req.url = url; req.method = method
  let status, result
  const res = {
    writeHead(code) { status = code },
    end(data) { result = JSON.parse(data) },
  }
  await orderMiddleware(req, res, () => { throw new Error('Unexpected route') })
  return { status, result }
}
test('rejects invalid items and invalid transitions', async () => {
  assert.equal((await request('/api/orders', 'POST', { items: [{ id: 1, quantity: -1 }] })).status, 400)
  const { result } = await request('/api/orders', 'POST', { items: [{ id: 1, quantity: 2 }] })
  assert.equal(result.total, 798)
  assert.equal((await request('/api/orders/' + result.id, 'PATCH', { status: 'shipped' })).status, 400)
})
test('persists the complete demo order lifecycle', async () => {
  const created = await request('/api/orders', 'POST', { items: [{ id: 3, quantity: 1 }] })
  assert.equal(created.status, 201)
  const path = '/api/orders/' + created.result.id
  for (const change of [
    { status: 'paid', method: '支付宝演示' },
    { status: 'shipped' }, { status: 'received' },
    { status: 'reviewed', review: { stars: 5, text: '体验良好' } },
  ]) assert.equal((await request(path, 'PATCH', change)).status, 200)
  const saved = JSON.parse(await readFile(join(dir, 'orders.json'), 'utf8'))
  assert.equal(saved.find(o => o.id === created.result.id).status, 'reviewed')
})
