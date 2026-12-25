import { readFile, mkdir, writeFile, rename } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { randomUUID } from 'node:crypto'

const root = dirname(fileURLToPath(import.meta.url))
const catalog = JSON.parse(await readFile(join(root, 'catalog.json'), 'utf8'))
const dataDir = join(root, '.data')
const dataFile = join(dataDir, 'orders.json')
let pending = Promise.resolve()

function respond(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(value))
}
async function saveOrder(items) {
  const order = {
    id: randomUUID(), items,
    total: items.reduce((sum, item) => sum + catalog.find(p => p.id === item.id).price * item.quantity, 0),
    date: new Date().toLocaleString('zh-CN'),
  }
  await mkdir(dataDir, { recursive: true })
  let orders = []
  try { orders = JSON.parse(await readFile(dataFile, 'utf8')) }
  catch (error) { if (error.code !== 'ENOENT') throw error }
  orders.unshift(order)
  await writeFile(dataFile + '.tmp', JSON.stringify(orders, null, 2))
  await rename(dataFile + '.tmp', dataFile)
  return order
}
export async function orderMiddleware(req, res, next) {
  if (req.url?.split('?')[0] !== '/api/orders') return next()
  if (req.method !== 'POST') return respond(res, 405, { error: '仅支持创建订单' })
  try {
    let body = ''
    for await (const chunk of req) {
      body += chunk
      if (body.length > 8192) return respond(res, 413, { error: '请求过大' })
    }
    let items
    try { items = JSON.parse(body).items } catch { return respond(res, 400, { error: '订单格式错误' }) }
    if (!Array.isArray(items) || !items.length || items.length > catalog.length ||
      new Set(items.map(i => i?.id)).size !== items.length ||
      items.some(i => !i || !catalog.some(p => p.id === i.id) || !Number.isInteger(i.quantity) || i.quantity < 1 || i.quantity > 99)) {
      return respond(res, 400, { error: '商品或数量无效' })
    }
    items = items.map(({ id, quantity }) => ({ id, quantity }))
    const operation = pending.then(() => saveOrder(items))
    pending = operation.catch(() => {})
    respond(res, 201, await operation)
  } catch { respond(res, 500, { error: '订单保存失败，请稍后重试' }) }
}
