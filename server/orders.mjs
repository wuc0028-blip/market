import { readFile, mkdir, writeFile, rename } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { randomUUID } from 'node:crypto'

const root = dirname(fileURLToPath(import.meta.url))
const catalog = JSON.parse(await readFile(join(root, 'catalog.json'), 'utf8'))
const dataDir = process.env.LEXI_DATA_DIR || join(root, '.data')
const dataFile = join(dataDir, 'orders.json')
const transitions = {
  pending: ['paid', 'canceled'], paid: ['shipped'], shipped: ['received'],
  received: ['reviewed'], reviewed: [], canceled: [],
}
let pending = Promise.resolve()
function respond(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(value))
}
async function readOrders() {
  try { return JSON.parse(await readFile(dataFile, 'utf8')) }
  catch (error) { if (error.code === 'ENOENT') return []; throw error }
}
async function writeOrders(orders) {
  await mkdir(dataDir, { recursive: true })
  await writeFile(dataFile + '.tmp', JSON.stringify(orders, null, 2))
  await rename(dataFile + '.tmp', dataFile)
}
async function readBody(req) {
  let body = ''
  for await (const chunk of req) {
    body += chunk
    if (body.length > 16384) throw new Error('请求过大')
  }
  return JSON.parse(body)
}
function validItems(items) {
  return Array.isArray(items) && items.length > 0 && items.length <= catalog.length &&
    new Set(items.map(i => i?.id)).size === items.length &&
    items.every(i => i && catalog.some(p => p.id === i.id) && Number.isInteger(i.quantity) && i.quantity >= 1 && i.quantity <= 99)
}
async function mutate(path, method, body) {
  const orders = await readOrders()
  if (path === '/api/orders' && method === 'POST') {
    if (!validItems(body.items)) return [400, { error: '商品或数量无效' }]
    const items = body.items.map(({ id, quantity }) => ({ id, quantity }))
    const order = {
      id: randomUUID(), items, status: 'pending',
      total: items.reduce((sum, item) => sum + catalog.find(p => p.id === item.id).price * item.quantity, 0),
      date: new Date().toLocaleString('zh-CN'),
    }
    orders.unshift(order)
    await writeOrders(orders)
    return [201, order]
  }
  if (path.startsWith('/api/orders/') && method === 'PATCH') {
    const order = orders.find(o => o.id === decodeURIComponent(path.slice('/api/orders/'.length)))
    if (!order) return [404, { error: '订单不存在' }]
    if (!(transitions[order.status || 'pending'] || []).includes(body.status)) return [400, { error: '订单状态无法变更' }]
    if (body.status === 'paid' && !['支付宝演示', '微信支付演示'].includes(body.method)) return [400, { error: '请选择演示支付方式' }]
    if (body.status === 'reviewed' && (!Number.isInteger(body.review?.stars) || body.review.stars < 1 || body.review.stars > 5 || typeof body.review.text !== 'string' || body.review.text.length > 500)) return [400, { error: '评价格式错误' }]
    order.status = body.status
    if (body.status === 'paid') order.method = body.method
    if (body.status === 'reviewed') order.review = { stars: body.review.stars, text: body.review.text }
    await writeOrders(orders)
    return [200, order]
  }
  return [405, { error: '不支持的操作' }]
}
export async function orderMiddleware(req, res, next) {
  const path = req.url?.split('?')[0] || ''
  if (path !== '/api/orders' && !path.startsWith('/api/orders/')) return next()
  let body
  try { body = await readBody(req) } catch { return respond(res, 400, { error: '请求格式错误' }) }
  if (!body || typeof body !== 'object') return respond(res, 400, { error: '请求格式错误' })
  try {
    const operation = pending.then(() => mutate(path, req.method, body))
    pending = operation.catch(() => {})
    const [status, result] = await operation
    respond(res, status, result)
  } catch { respond(res, 500, { error: '订单保存失败，请稍后重试' }) }
}
