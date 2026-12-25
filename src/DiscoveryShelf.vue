<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { categories, products, type Category, type Product } from './catalog'
import { productEditorial } from './shoppingContent'
const props = defineProps<{ recent: number[]; favorites: number[] }>()
const emit = defineEmits<{ product: [product: Product]; resetHistory: [] }>()
const category = ref<Category | '全部'>('全部')
const budget = ref('all')
const offset = ref(0)
watch([category, budget, () => props.recent, () => props.favorites], () => { offset.value = 0 })
const signals = computed(() => {
  const score: Partial<Record<Category, number>> = {}
  props.favorites.forEach(id => {
    const p = products.find(x => x.id === id)
    if (p) score[p.category] = (score[p.category] || 0) + 3
  })
  props.recent.forEach((id, i) => {
    const p = products.find(x => x.id === id)
    if (p) score[p.category] = (score[p.category] || 0) + Math.max(1, 2 - Math.floor(i / 4))
  })
  return score
})
const candidates = computed(() => products
  .filter(p => (category.value === '全部' || p.category === category.value) && (budget.value === 'all' || p.price <= Number(budget.value)))
  .sort((a, b) => {
    const rank = (p: Product) => (signals.value[p.category] || 0) - (props.recent.includes(p.id) ? 2 : 0) - (props.favorites.includes(p.id) ? 2 : 0)
    return rank(b) - rank(a) || a.id - b.id
  }))
const visible = computed(() => {
  const list = candidates.value
  if (!list.length) return []
  return Array.from({ length: Math.min(4, list.length) }, (_, i) => list[(offset.value + i) % list.length]!)
})
function reason(p: Product) {
  if (props.recent.includes(p.id)) return '你最近浏览过'
  if (props.favorites.includes(p.id)) return '已加入心愿清单'
  if (signals.value[p.category]) return '与你关注的' + p.category + '相关'
  return '编辑推荐 · ' + p.category
}
</script>
<template>
  <section class="discovery-shelf content-section">
    <div class="content-heading"><div><div class="content-kicker">FOR YOUR CONSIDERATION</div><h2>为你发现</h2><p>结合本机浏览与收藏记录，推荐值得继续了解的好物。</p></div>
      <button class="content-link" :disabled="candidates.length <= 4" @click="offset = (offset + 4) % candidates.length">换一组 ↻</button>
    </div>
    <div class="discovery-tools">
      <div class="guide-filters"><button v-for="c in (['全部', ...categories] as const)" :key="c" :class="{ chosen: category === c }" @click="category = c">{{ c }}</button></div>
      <label>预算上限 <select v-model="budget"><option value="all">不限</option><option value="200">¥ 200</option><option value="500">¥ 500</option><option value="1000">¥ 1,000</option></select></label>
    </div>
    <div v-if="visible.length" class="discovery-grid">
      <button v-for="p in visible" :key="p.id" class="discovery-card" @click="emit('product', p)">
        <img :src="p.image" :alt="p.name" loading="lazy" />
        <div><small>{{ reason(p) }}</small><strong>{{ p.name }}</strong><span>¥ {{ p.price }}</span><p>{{ productEditorial[p.id]?.fit }}</p></div>
      </button>
    </div>
    <p v-else class="section-description">没有符合当前预算和分类的商品，请调整筛选条件。</p>
    <details class="recommendation-notes"><summary>了解推荐依据</summary><p>浏览和收藏只保存在当前浏览器。推荐优先展示与你关注品类相关的商品，并结合已浏览商品进行排序。</p>
      <button v-if="recent.length" class="content-link" @click="emit('resetHistory')">清除浏览记录</button>
    </details>
  </section>
</template>
