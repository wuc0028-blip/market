export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'received' | 'reviewed' | 'canceled'
export type PaymentMethod = '支付宝演示' | '微信支付演示'
export interface Address {
  id: string
  name: string
  phone: string
  region: string
  street: string
  isDefault: boolean
}
export interface Profile { name: string; bio: string }
export interface OrderItem { id: number; quantity: number }
export interface Review { stars: number; text: string }
export interface Order {
  id: string
  items: OrderItem[]
  total: number
  date: string
  status: OrderStatus
  address?: Address
  method?: PaymentMethod
  review?: Review
}
export const statusLabels: Record<OrderStatus, string> = {
  pending: '待付款', paid: '待发货', shipped: '待收货',
  received: '待评价', reviewed: '已完成', canceled: '已取消',
}
export const transitions: Record<OrderStatus, OrderStatus[]> = {
  pending: ['paid', 'canceled'], paid: ['shipped'], shipped: ['received'],
  received: ['reviewed'], reviewed: [], canceled: [],
}
export const defaultAddress: Address = {
  id: 'demo', name: '体验用户', phone: '演示号码', region: '上海市 · 浦东新区',
  street: '乐享体验路 88 号（示例）', isDefault: true,
}
