export type Category = '数码影音' | '居家生活' | '穿搭运动' | '咖啡日用'
export interface Product {
  id: number
  name: string
  description: string
  category: Category
  price: number
  image: string
  tag: string
}
export const categories: Category[] = ['数码影音', '居家生活', '穿搭运动', '咖啡日用']
import catalog from '../server/catalog.json'
export const products: Product[] = catalog.map(p => ({
  ...p, category: p.category as Category, image: import.meta.env.BASE_URL + p.image,
}))
export function readSaved<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback } catch { return fallback }
}
