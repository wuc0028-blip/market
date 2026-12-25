<script setup lang="ts">
import { computed, ref, watch, nextTick, onMounted, onUnmounted } from 'vue'
import ShopIcon from './ShopIcon.vue'
import FavoriteHeart from './FavoriteHeart.vue'
import MemberWorkspace from './MemberWorkspace.vue'
import ProductExperience from './ProductExperience.vue'
import GuideShelf from './GuideShelf.vue'
import GuideExperience from './GuideExperience.vue'
import SceneShowcase from './SceneShowcase.vue'
import DiscoveryShelf from './DiscoveryShelf.vue'
import CompareExperience from './CompareExperience.vue'
import { guides, type Guide } from './shoppingContent'
import { useShopNavigation } from './useShopNavigation'
import { defaultAddress, transitions, type Address, type Profile, type Order, type OrderStatus, type PaymentMethod, type Review } from './commerce'
defineEmits<{ replayIntro: [] }>()
const { route, go } = useShopNavigation()
import { categories, products, readSaved, type Category, type Product } from './catalog'
const selected = ref<Category | '全部好物'>('全部好物')
const query = ref('')
const priceBand = ref('all')
const questions = ref<Record<number, { text: string; date: string }[]>>(readSaved('lx-questions', {}))
const favorites = ref<number[]>(readSaved('lx-favorites', []))
const cart = ref<Record<number, number>>(readSaved('lx-cart', {}))
const orders = ref<Order[]>(readSaved<Order[]>('lx-orders', []).map(o => ({ ...o, status: o.status || 'pending' })))
const profile = ref<Profile>(readSaved('lx-profile', { name: '乐享体验者', bio: '发现喜欢的好物，享受日常生活。' }))
const addresses = ref<Address[]>(readSaved('lx-addresses', [{ ...defaultAddress }]))
const recent = ref<number[]>(readSaved('lx-recent', []))
const comparison = ref<number[]>([])
const selectedCart = ref<number[]>(Object.keys(cart.value).map(Number))
const slideIndex = ref(0)
const heroElement = ref<HTMLElement | null>(null)
const scrolled = ref(false)
const searchOpen = ref(false)
const searchTerm = ref('')
const searchInput = ref<HTMLInputElement | null>(null)
const searchTrigger = ref<HTMLButtonElement | null>(null)
const guideSuggestions = computed(() => {
  const term = searchTerm.value.trim()
  return term ? guides.filter(g => (g.title + g.label + g.summary).includes(term)).slice(0, 3) : []
})
const matchingGuides = computed(() => {
  const term = query.value.trim().toLowerCase()
  return term ? guides.filter(g => (g.title + g.label + g.summary + g.paragraphs.join('')).toLowerCase().includes(term)) : []
})
const suggestions = computed(() => {
  const term = searchTerm.value.trim().toLowerCase()
  return term ? products.filter(p => (p.name + p.category + p.description).toLowerCase().includes(term)).slice(0, 5) : []
})
async function openSearch() {
  panel.value = null; searchOpen.value = true; searchTerm.value = query.value
  await nextTick(); searchInput.value?.focus()
}
function closeSearch(restoreFocus = true) {
  searchOpen.value = false
  if (restoreFocus) void nextTick(() => searchTrigger.value?.focus())
}
function submitSearch() {
  query.value = searchTerm.value.trim()
  closeSearch(false); search()
}
function searchDetail(p: Product) { closeSearch(false); detail(p) }
function quickAdd(p: Product) { add(p.id); panel.value = 'cart' }
let touchStart = 0
function onHeroTouchStart(event: TouchEvent) { touchStart = event.changedTouches[0]?.clientX || 0 }
function onHeroTouchEnd(event: TouchEvent) {
  const distance = (event.changedTouches[0]?.clientX || 0) - touchStart
  if (Math.abs(distance) > 55) moveSlide(distance < 0 ? 1 : -1)
}
let frame = 0
function updateScroll() {
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0; scrolled.value = window.scrollY > 8
    if (heroElement.value && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const drift = Math.min(42, Math.max(0, window.scrollY * .09))
      heroElement.value.style.setProperty('--hero-drift', drift + 'px')
    }
  })
}
const revealObservers = new WeakMap<HTMLElement, IntersectionObserver>()
const vReveal = {
  mounted(el: HTMLElement) {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        el.classList.remove('reveal-pending'); el.classList.add('reveal-visible')
        observer.disconnect(); revealObservers.delete(el)
      }
    }, { threshold: .06 })
    el.classList.add('reveal-pending'); revealObservers.set(el, observer); observer.observe(el)
  },
  unmounted(el: HTMLElement) { revealObservers.get(el)?.disconnect(); revealObservers.delete(el) },
}
const slides = [
  { subtitle: '沉浸聆听，舒适包耳。', color: '#f6d84c', product: 1, label: '声音灵感' },
  { subtitle: '柔和光线，点亮日常空间。', color: '#e8e9e8', product: 3, label: '居家灵感' },
  { subtitle: '从一杯手冲，开启咖啡时光。', color: '#ead6c0', product: 5, label: '咖啡灵感' },
]
const slide = computed(() => slides[slideIndex.value]!)
const slideProduct = computed(() => products.find(p => p.id === slide.value.product)!)
function moveSlide(delta: number) { slideIndex.value = (slideIndex.value + delta + slides.length) % slides.length }
const selectedItems = computed(() => cartItems.value.filter(p => selectedCart.value.includes(p.id)))
const selectedTotal = computed(() => selectedItems.value.reduce((sum, p) => sum + p.price * (cart.value[p.id] || 0), 0))
const allSelected = computed(() => !!cartItems.value.length && cartItems.value.every(p => selectedCart.value.includes(p.id)))
function toggleSelected(id: number) {
  selectedCart.value = selectedCart.value.includes(id) ? selectedCart.value.filter(x => x !== id) : [...selectedCart.value, id]
}
function selectAll() { selectedCart.value = allSelected.value ? [] : cartItems.value.map(p => p.id) }

const sort = ref('recommended')
const visibleCount = ref(12)
watch([selected, query, sort, priceBand], () => { visibleCount.value = 12 })

const panel = ref<'cart' | 'favorites' | 'orders' | 'assistant' | null>(null)
const routeGuide = computed(() => route.value.startsWith('guide/') ? guides.find(g => g.id === route.value.split('/')[1]) : undefined)
const routeProduct = computed(() => route.value.startsWith('product/') ? products.find(p => p.id === Number(route.value.split('/')[1])) : undefined)
const preference = ref<Category>('数码影音')
const budget = ref(400)
const assistantInput = ref('')
const messages = ref<{ role: 'user' | 'guide'; text: string }[]>([])
function askGuide(text = assistantInput.value) {
  const value = text.trim()
  if (!value) return
  const terms: Record<Category, string[]> = {
    '数码影音': ['数码','耳机','影音','音箱','键盘','相机','电脑'],
    '居家生活': ['居家','家居','台灯','灯','绿植','盆栽','桌面'],
    '穿搭运动': ['穿搭','运动','鞋','腕表','包','眼镜','出行'],
    '咖啡日用': ['咖啡','杯','手冲','日用'],
  }
  const match = categories.find(c => terms[c].some(t => value.includes(t)))
  const amount = value.match(/(\d{2,5})\s*(?:元|块|以内|以下|预算)/) || value.match(/预算\s*(\d{2,5})/)
  if (match) preference.value = match
  if (amount) budget.value = Math.min(1500, Math.max(50, Number(amount[1])))
  const result = products.filter(p => p.category === preference.value && p.price <= budget.value)
  messages.value.push({ role: 'user', text: value }, {
    role: 'guide',
    text: match || amount
      ? `已按${preference.value}、¥ ${budget.value} 以内筛选，找到 ${result.length} 件好物。`
      : '可以告诉我想逛的品类和预算，例如“推荐 300 元以内的居家好物”。',
  })
  messages.value = messages.value.slice(-6)
  assistantInput.value = ''
}

const recommended = computed(() => products.filter(p => p.category === preference.value && p.price <= budget.value).sort((a, b) => a.price - b.price))
const notice = ref('')
let timer: ReturnType<typeof setTimeout>
function toast(message: string) { notice.value = message; clearTimeout(timer); timer = setTimeout(() => notice.value = '', 2400) }
watch([favorites, cart, orders, profile, addresses, recent, questions], () => {
  try {
    localStorage.setItem('lx-favorites', JSON.stringify(favorites.value))
    localStorage.setItem('lx-cart', JSON.stringify(cart.value))
    localStorage.setItem('lx-orders', JSON.stringify(orders.value))
    localStorage.setItem('lx-profile', JSON.stringify(profile.value))
    localStorage.setItem('lx-addresses', JSON.stringify(addresses.value))
    localStorage.setItem('lx-recent', JSON.stringify(recent.value))
    localStorage.setItem('lx-questions', JSON.stringify(questions.value))
  } catch { toast('浏览器无法保存本地数据') }
}, { deep: true })
const shown = computed(() => {
  const list = products.filter(p => (priceBand.value === 'all' || (priceBand.value === '500+' ? p.price >= 500 : p.price <= Number(priceBand.value))) && (selected.value === '全部好物' || p.category === selected.value) && (p.name + p.category + p.description).toLowerCase().includes(query.value.trim().toLowerCase()))
  const featuredOrder = [1, 3, 21, 24, 16, 19, 8, 23, 17, 20, 22, 13]
  if (sort.value === 'recommended') {
    const rank = (id: number) => featuredOrder.includes(id) ? featuredOrder.indexOf(id) : featuredOrder.length + id
    list.sort((a,b) => rank(a.id) - rank(b.id))
  }
  if (sort.value === 'price-low') list.sort((a,b) => a.price - b.price)
  if (sort.value === 'price-high') list.sort((a,b) => b.price - a.price)
  if (sort.value === 'rating') list.sort((a,b) => rating(b.id) - rating(a.id))
  return list
})
function rating(id: number) { return [4.8, 4.7, 4.9, 4.6, 4.8, 4.7, 4.8][(id - 1) % 7] || 4.7 }
function productReviews(p: Product) {
  const examples = [
    { name: '体验示例 A', stars: 5, text: p.description + '，日常使用很满意。' },
    { name: '体验示例 B', stars: 4, text: '外观和使用体验都不错，符合预期。' },
    { name: '体验示例 C', stars: 3, text: '整体符合需求，建议购买前确认尺寸和使用场景。' },
  ]
  const personal = orders.value.filter(o => o.review && o.items.some(i => i.id === p.id))
    .map(o => ({ name: '我的评价 · ' + o.id.slice(-6), stars: o.review!.stars, text: o.review!.text }))
  return [...personal, ...examples]
}
function compare(id: number) {
  if (comparison.value.includes(id)) comparison.value = comparison.value.filter(i => i !== id)
  else if (comparison.value.length < 3) { comparison.value.push(id); toast('已加入商品对比') }
  else toast('最多对比 3 件商品')
}
function navigate(path: string) { panel.value = null; go(path) }
function openGuide(guide: Guide) { navigate('guide/' + guide.id) }
function addMany(ids: number[]) {
  ids.forEach(id => {
    cart.value[id] = Math.min(99, (cart.value[id] || 0) + 1)
    if (!selectedCart.value.includes(id)) selectedCart.value.push(id)
  })
  panel.value = 'cart'; toast('已加入 ' + ids.length + ' 件商品')
}
function saveQuestion(id: number, text: string) {
  const value = text.trim().slice(0, 200)
  if (!value) return
  questions.value[id] = [{ text: value, date: new Date().toLocaleDateString('zh-CN') }, ...(questions.value[id] || [])]
  toast('问题已保存在本机')
}
const cartItems = computed(() => products.filter(p => (cart.value[p.id] || 0) > 0))
const count = computed(() => Object.values(cart.value).reduce((a, b) => a + b, 0))
function scrollBehavior(): ScrollBehavior { return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }
function scrollCollection() { document.getElementById('collection')?.scrollIntoView({ behavior: scrollBehavior() }) }
function browse(category: Category | '全部好物') {
  selected.value = category; query.value = ''; priceBand.value = 'all'
  if (route.value !== 'home') {
    navigate('home')
    const stop = watch(route, async value => {
      if (value === 'home') { stop(); await nextTick(); scrollCollection() }
    })
  } else scrollCollection()
}
function home() { navigate('home'); selected.value = '全部好物'; query.value = ''; priceBand.value = 'all'; panel.value = null; window.scrollTo({ top: 0, behavior: scrollBehavior() }) }
function search() {
  selected.value = '全部好物'; priceBand.value = 'all'
  if (route.value === 'home') scrollCollection()
  else {
    navigate('home')
    const stop = watch(route, async value => {
      if (value === 'home') { stop(); await nextTick(); scrollCollection() }
    })
  }
}
function favorite(id: number) {
  if (favorites.value.includes(id)) { favorites.value = favorites.value.filter(x => x !== id); toast('已取消收藏') }
  else { favorites.value.push(id); toast('已加入心愿清单') }
}
function add(id: number, quantity = 1) {
  cart.value[id] = Math.min((cart.value[id] || 0) + quantity, 99)
  if (!selectedCart.value.includes(id)) selectedCart.value.push(id)
  toast('已加入购物车')
}
function change(id: number, delta: number) {
  const n = (cart.value[id] || 0) + delta
  if (n <= 0) { delete cart.value[id]; selectedCart.value = selectedCart.value.filter(x => x !== id) }
  else cart.value[id] = Math.min(n, 99)
}
function detail(p: Product) {
  navigate('product/' + p.id)
}
watch(routeProduct, p => {
  if (p) recent.value = [p.id, ...recent.value.filter(id => id !== p.id)].slice(0, 12)
}, { immediate: true })
function addFromDetail(id: number, quantity: number) { add(id, quantity); panel.value = 'cart' }
const submitting = ref(false)
function saveAddress(a: Address) {
  if (a.isDefault) addresses.value.forEach(x => x.isDefault = false)
  const index = addresses.value.findIndex(x => x.id === a.id)
  if (index < 0) addresses.value.push(a)
  else addresses.value[index] = a
  if (!addresses.value.some(x => x.isDefault) && addresses.value[0]) addresses.value[0].isDefault = true
  toast('地址已保存')
}
function deleteAddress(id: string) {
  addresses.value = addresses.value.filter(a => a.id !== id)
  if (!addresses.value.some(a => a.isDefault) && addresses.value[0]) addresses.value[0].isDefault = true
  toast('地址已删除')
}
function defaultTo(id: string) { addresses.value.forEach(a => a.isDefault = a.id === id); toast('默认地址已更新') }
async function apiOrder(path: string, method: string, body: object): Promise<Order> {
  const response = await fetch(import.meta.env.BASE_URL + path, {
    method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  })
  if (!response.ok) throw new Error('订单操作失败，请稍后重试')
  return await response.json() as Order
}
const useApi = import.meta.env.DEV || import.meta.env.VITE_LOCAL_API === 'true'
async function placeOrder(address: Address) {
  if (!selectedItems.value.length || submitting.value) return
  const items = selectedItems.value.map(p => ({ id: p.id, quantity: cart.value[p.id] || 0 }))
  submitting.value = true
  try {
    const order: Order = useApi
      ? await apiOrder('api/orders', 'POST', { items })
      : { id: 'local-' + Date.now(), items, total: selectedTotal.value, date: new Date().toLocaleString('zh-CN'), status: 'pending' }
    order.address = { ...address }
    orders.value.unshift(order)
    items.forEach(item => { delete cart.value[item.id] })
    selectedCart.value = selectedCart.value.filter(id => !items.some(item => item.id === id))
    navigate('payment/' + order.id); toast('演示订单已提交')
  } catch { toast('订单提交失败，请稍后重试') }
  finally { submitting.value = false }
}
async function updateOrder(id: string, status: OrderStatus, method?: PaymentMethod, review?: Review) {
  const order = orders.value.find(o => o.id === id)
  if (!order || submitting.value || !transitions[order.status || 'pending'].includes(status)) return
  submitting.value = true
  try {
    if (useApi && !id.startsWith('local-') && !/^\d+$/.test(id)) {
      const updated = await apiOrder('api/orders/' + encodeURIComponent(id), 'PATCH', { status, method, review })
      Object.assign(order, updated)
    } else Object.assign(order, { status, ...(method ? { method } : {}), ...(review ? { review } : {}) })
    if (status === 'paid') navigate('receipt/' + id)
    toast(({ paid:'模拟支付成功', shipped:'已模拟发货', received:'已确认收货', reviewed:'评价已保存', canceled:'订单已取消', pending:'订单已提交' })[status])
  } catch { toast('订单操作失败，请稍后重试') }
  finally { submitting.value = false }
}
function reorder(order: Order) {
  order.items.forEach(item => add(item.id, item.quantity))
  panel.value = 'cart'; toast('商品已重新加入购物车')
}
let previousFocus: HTMLElement | null = null
watch(panel, async (value, previous) => {
  if (value) {
    if (!previous) previousFocus = document.activeElement as HTMLElement
    document.body.style.overflow = 'hidden'
    await nextTick()
    document.querySelector<HTMLElement>('.drawer-head button')?.focus()
  } else {
    document.body.style.overflow = ''
    if (previousFocus?.isConnected) previousFocus.focus()
    previousFocus = null
  }
})
function handleKeys(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault(); void openSearch(); return
  }
  if (searchOpen.value && e.key === 'Escape') { closeSearch(); return }
  if (!panel.value) return
  if (e.key === 'Escape') { panel.value = null; return }
  if (e.key !== 'Tab') return
  const elements = Array.from(document.querySelectorAll<HTMLElement>('.drawer button:not(:disabled), .drawer input:not(:disabled), .drawer select:not(:disabled), .drawer textarea:not(:disabled), .drawer a[href]'))
  const first = elements[0], last = elements[elements.length - 1]
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus() }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus() }
}
onMounted(() => {
  window.addEventListener('keydown', handleKeys)
  window.addEventListener('scroll', updateScroll, { passive: true }); updateScroll()
})
onUnmounted(() => {
  window.removeEventListener('keydown', handleKeys); window.removeEventListener('scroll', updateScroll)
  cancelAnimationFrame(frame); document.body.style.overflow = ''; clearTimeout(timer)
})
</script>

<template>
  <div class="shop">
    <header class="header" :class="{ 'header-scrolled': scrolled }">
      <div class="header-inner">
        <button class="brand" aria-label="乐享购物首页" @click="home(); closeSearch(false)">
          <span class="brand-mark"><ShopIcon name="bag" :size="23" /></span>
          <span>乐享购物<small>LEXI MARKET</small></span>
        </button>
        <nav class="nav" aria-label="主导航">
          <button :class="{ 'nav-current': route === 'home' && selected === '全部好物' }" @click="home(); closeSearch(false)">发现</button>
          <button v-for="c in categories" :key="c" :class="{ 'nav-current': route === 'home' && selected === c }" @click="browse(c); closeSearch(false)">{{ c }}</button>
          <button :class="{ 'nav-current': route === 'guides' || routeGuide }" @click="navigate('guides'); closeSearch(false)">灵感指南</button>
          <button @click="panel = 'assistant'; closeSearch(false)">灵感助手</button>
        </nav>
        <div class="actions">
          <button ref="searchTrigger" class="icon-btn" aria-label="打开搜索" title="搜索 · Ctrl / ⌘ K" :aria-expanded="searchOpen" @click="searchOpen ? closeSearch() : openSearch()"><ShopIcon name="search" :size="21" /></button>
          <button class="icon-btn" aria-label="心愿清单" @click="panel = 'favorites'; closeSearch(false)"><ShopIcon name="heart" :size="21" /></button>
          <button class="icon-btn cart-btn" aria-label="购物车" @click="panel = 'cart'; closeSearch(false)"><ShopIcon name="bag" :size="21" /><b v-if="count">{{ count }}</b></button>
          <button class="icon-btn account-action" aria-label="会员中心" @click="navigate('account'); closeSearch(false)"><ShopIcon name="user" :size="21" /></button>
        </div>
      </div>
      <div v-if="searchOpen" class="search-popover">
        <div class="search-inner">
          <form class="search-field" @submit.prevent="submitSearch">
            <ShopIcon name="search" :size="23" />
            <input ref="searchInput" v-model="searchTerm" placeholder="搜索商品、分类或特点" aria-label="搜索商品" />
            <button v-if="searchTerm" type="button" class="icon-btn" aria-label="清除搜索" @click="searchTerm = ''; searchInput?.focus()"><ShopIcon name="close" :size="18" /></button>
            <button type="button" class="search-close" @click="closeSearch()">关闭</button>
          </form>
          <div v-if="!searchTerm.trim()" class="search-suggestions">
            <strong>快速探索</strong><button v-for="c in categories" :key="c" @click="closeSearch(false); browse(c)">{{ c }} <ShopIcon name="arrow" :size="16" /></button>
          </div>
          <div v-else class="search-suggestions">
            <strong>商品建议</strong>
            <button v-for="p in suggestions" :key="p.id" @click="searchDetail(p)"><img :src="p.image" alt="" />{{ p.name }}<small>¥ {{ p.price }}</small></button>
            <template v-if="guideSuggestions.length"><strong>相关指南</strong><button v-for="g in guideSuggestions" :key="g.id" @click="closeSearch(false); openGuide(g)">{{ g.title }} <small>{{ g.label }}</small></button></template>
            <button @click="submitSearch">查看全部搜索结果 <ShopIcon name="arrow" :size="16" /></button>
          </div>
        </div>
      </div>
    </header>
    <div v-if="searchOpen" class="search-scrim" @click="closeSearch()"></div>
    <main v-if="route === 'home'" class="main">
      <section ref="heroElement" class="hero" :class="'slide-' + slideIndex" aria-label="本期精选" aria-roledescription="轮播"
        :style="{ '--hero-color': slide.color }" @touchstart.passive="onHeroTouchStart" @touchend.passive="onHeroTouchEnd"
        @keydown.left="moveSlide(-1)" @keydown.right="moveSlide(1)">
        <Transition name="photo-fade">
          <div :key="slideIndex" class="hero-photo" :style="{ backgroundImage: 'url(' + slideProduct.image + ')' }"></div>
        </Transition>
        <Transition name="hero-copy" mode="out-in">
          <div :key="slideIndex" class="hero-content" aria-live="polite">
            <div class="eyebrow">{{ slide.label }} · 本期精选</div>
            <h1>{{ slideProduct.name }}</h1>
            <p>{{ slide.subtitle }}</p>
            <div class="hero-actions">
              <button class="primary" @click="detail(slideProduct)">了解详情</button>
              <button class="hero-buy" @click="quickAdd(slideProduct)">加入购物车 <ShopIcon name="arrow" :size="17" /></button>
            </div>
          </div>
        </Transition>
        <div class="hero-index">
          <button aria-label="上一期" @click="moveSlide(-1)">‹</button>
          <button v-for="(_, index) in slides" :key="index" class="slide-dot" :class="{ active: slideIndex === index }"
            :aria-label="'第 ' + (index + 1) + ' 期'" :aria-current="slideIndex === index ? 'true' : undefined" @click="slideIndex = index"></button>
          <button aria-label="下一期" @click="moveSlide(1)">›</button>
        </div>
      </section>
      <GuideShelf @guide="openGuide" @library="navigate('guides')" />
      <section v-reveal class="category-section" aria-labelledby="category-title">
        <div class="section-line"><div><div class="kicker">EXPLORE</div><h2 id="category-title">按需逛逛</h2></div><button class="text-link" @click="browse('全部好物')">查看全部 <ShopIcon name="arrow" :size="18" /></button></div>
        <div class="categories">
          <button v-for="(category, index) in categories" :key="category" class="category" @click="browse(category)">
            <span class="cat-icon" :class="'tone-' + index"><img :src="products.find(p => p.category === category)?.image" alt="" /></span>
            <span><strong>{{ category }}</strong><small>{{ ['声音与科技','点亮居家日常','自在出行','享受生活仪式'][index] }}</small></span>
            <ShopIcon class="cat-arrow" name="arrow" :size="17" />
          </button>
        </div>
      </section>
      <section id="collection" v-reveal class="collection">
        <div class="section-line"><div><div class="kicker">CURATED COLLECTION</div><h2>灵感好物</h2></div><div class="collection-tools"><span class="result-count">{{ shown.length }} 件好物</span><label>排序
          <select v-model="sort" aria-label="商品排序"><option value="recommended">推荐排序</option><option value="price-low">价格从低到高</option><option value="price-high">价格从高到低</option><option value="rating">评分优先</option></select>
        </label></div></div>
        <div class="price-filter"><label>价格范围
          <select v-model="priceBand" aria-label="价格范围"><option value="all">不限</option><option value="200">¥ 200 以内</option><option value="500">¥ 500 以内</option><option value="1000">¥ 1,000 以内</option><option value="500+">¥ 500 及以上</option></select>
        </label></div>
        <div class="filters" aria-label="商品分类">
          <button v-for="c in (['全部好物', ...categories] as const)" :key="c" :class="{ chosen: selected === c }" @click="selected = c">{{ c }}</button>
        </div>
        <div v-if="matchingGuides.length" class="search-guide-results">
          <strong>相关选购指南</strong>
          <button v-for="g in matchingGuides" :key="g.id" @click="openGuide(g)">{{ g.title }} →</button>
        </div>
        <div v-if="shown.length" class="products">
          <article v-for="p in shown.slice(0, visibleCount)" :key="p.id" class="product">
            <div class="product-image">
              <button class="image-open" :aria-label="'查看' + p.name" @click="detail(p)"><img :src="p.image" :alt="p.name" loading="lazy" /></button>
              <span class="tag">{{ p.tag }}</span>
              <FavoriteHeart class="favorite-position" variant="card" :active="favorites.includes(p.id)" :name="p.name" @toggle="favorite(p.id)" />
            </div>
            <div class="product-info">
              <div class="product-category">{{ p.category }}</div>
              <button class="product-name" @click="detail(p)">{{ p.name }}</button>
              <p>{{ p.description }}</p>
              <div class="rating-row"><span title="示例评分">★ {{ rating(p.id).toFixed(1) }} · 示例</span><button @click="compare(p.id)">{{ comparison.includes(p.id) ? '已加入对比' : '加入对比' }}</button></div>
              <div class="price-row"><strong><small>¥</small> {{ p.price }}</strong><button class="add" :aria-label="'将' + p.name + '加入购物车'" @click="add(p.id)"><ShopIcon name="plus" :size="20" /></button></div>
            </div>
          </article>
        </div>
        <div v-if="shown.length > visibleCount" class="load-more"><button class="secondary" @click="visibleCount += 12">查看更多好物 ↓</button></div>
        <div v-if="!shown.length" class="empty">没有找到相关好物。试试其他关键词或分类。 <button class="text-link" @click="selected = '全部好物'; query = ''; priceBand = 'all'">清除筛选</button></div>
      </section>
      <SceneShowcase @add="addMany" @product="detail" @guide="navigate('guide/' + $event)" />
      <DiscoveryShelf v-if="recent.length || favorites.length" :recent="recent" :favorites="favorites" @product="detail" @reset-history="recent = []; toast('浏览记录已清除')" />
      <section v-reveal class="experience-strip">
        <div><span>◇</span><strong>精选生活好物</strong><small>按场景发现商品</small></div>
        <div><span>♡</span><strong>心愿清单</strong><small>收藏喜欢的商品</small></div>
        <div><span>▤</span><strong>订单全程追踪</strong><small>随时查看订单进度</small></div>
        <button @click="navigate('account')"><span>◎</span><strong>会员中心</strong><small>管理个人购物空间 →</small></button>
      </section>
    </main>
    <GuideExperience v-else-if="route === 'guides' || routeGuide" :guide="routeGuide"
      @navigate="navigate" @product="detail" @add="addMany" @assistant="panel = 'assistant'" />
    <CompareExperience v-else-if="route === 'compare'" :selected="comparison" @home="home" @toggle="compare"
      @product="detail" @add="addFromDetail($event, 1)" />
    <ProductExperience v-else-if="routeProduct" :product="routeProduct" :favorite="favorites.includes(routeProduct.id)"
      :compared="comparison.includes(routeProduct.id)" :rating="rating(routeProduct.id)" :reviews="productReviews(routeProduct)"
      :questions="questions[routeProduct.id] || []"
      @home="home" @product="detail" @add="addFromDetail" @favorite="favorite" @compare="compare" @question="saveQuestion" />
    <MemberWorkspace v-else :route="route" :profile="profile" :addresses="addresses" :orders="orders"
      :cart-items="selectedItems" :cart="cart" :total="selectedTotal" :favorites="favorites" :recent="recent" :busy="submitting"
      @navigate="navigate" @save-profile="profile = $event; toast('资料已保存')" @save-address="saveAddress"
      @delete-address="deleteAddress" @default-address="defaultTo" @place-order="placeOrder" @update-order="updateOrder"
      @reorder="reorder" @favorites="panel = 'favorites'" @product="detail" @cart="panel = 'cart'" />
    <footer>乐享购物 <span>为日常发现好物 · 演示商城</span><button class="replay-intro" @click="home(); $emit('replayIntro')">重播开场动画 ↗</button></footer>
    <button v-if="comparison.length && (route === 'home' || routeProduct) && !panel" class="compare-float" @click="navigate('compare')">对比商品 · {{ comparison.length }}/3</button>
    <Transition><div v-if="notice" class="toast" role="status">{{ notice }}</div></Transition>
    <div v-if="panel" class="overlay" @click.self="panel = null">
      <aside class="drawer" role="dialog" aria-modal="true" :aria-label="{ cart:'购物车', favorites:'心愿清单', orders:'我的订单', assistant:'灵感助手' }[panel]">
        <div class="drawer-head"><h2>{{ { cart:'购物车', favorites:'心愿清单', orders:'我的订单', assistant:'灵感助手' }[panel] }}</h2><button class="icon-btn" aria-label="关闭" @click="panel = null"><ShopIcon name="close" /></button></div>
        <template v-if="panel === 'assistant'">
          <div class="assistant-intro"><ShopIcon name="spark" /><p>告诉我你的偏好和预算，我会从当前商品中筛选好物。此助手使用本地规则演示。</p></div>
          <div class="guide-examples"><button v-for="example in ['推荐 300 元以内的居家好物','找 400 元以内的耳机','推荐咖啡日用']" :key="example" class="secondary" @click="askGuide(example)">{{ example }}</button></div>
          <div class="guide-messages" aria-live="polite"><p v-for="(message, i) in messages" :key="i" :class="message.role">{{ message.text }}</p></div>
          <form class="guide-form" @submit.prevent="askGuide()"><input v-model="assistantInput" placeholder="描述你的购物需求" aria-label="购物需求" maxlength="120" /><button class="primary">发送</button></form>
          <h3>你想逛哪个领域？</h3>
          <div class="filters"><button v-for="c in categories" :key="c" :class="{ chosen: preference === c }" @click="preference = c">{{ c }}</button></div>
          <h3>预算上限 ¥ {{ budget }}</h3>
          <input class="budget" v-model.number="budget" type="range" min="50" max="1500" step="10" aria-label="预算上限" />
          <h3>为你筛选</h3>
          <p>根据分类和预算实时推荐，结果仅供参考。</p>
          <p v-if="!recommended.length" class="empty">暂时没有符合条件的商品，试试提高预算。</p>
          <div v-for="p in recommended" :key="p.id" class="drawer-item">
            <img :src="p.image" :alt="p.name" /><div><button class="product-name" @click="detail(p)">{{ p.name }}</button><p>¥ {{ p.price }}</p><button class="text-link" @click="add(p.id)">加入购物车</button></div>
          </div>
        </template>
        <template v-if="panel === 'cart'">
          <p v-if="!cartItems.length" class="empty">购物车还是空的，去发现喜欢的好物吧。</p>
          <label v-if="cartItems.length" class="check-all"><input type="checkbox" :checked="allSelected" @change="selectAll" /> 全选商品</label>
          <div v-for="p in cartItems" :key="p.id" class="drawer-item"><input type="checkbox" :aria-label="'选择' + p.name" :checked="selectedCart.includes(p.id)" @change="toggleSelected(p.id)" /><img :src="p.image" :alt="p.name" /><div><strong>{{ p.name }}</strong><p>¥ {{ p.price }}</p><div class="quantity"><button aria-label="减少" @click="change(p.id, -1)">−</button>{{ cart[p.id] }}<button aria-label="增加" @click="change(p.id, 1)">+</button></div></div></div>
          <div v-if="count" class="checkout"><strong>已选合计 ¥ {{ selectedTotal }}</strong><button class="primary" :disabled="!selectedItems.length" @click="navigate('checkout')">去结算 <ShopIcon name="arrow" :size="18" /></button><small>演示订单不会真实扣款。</small></div>
        </template>
        <template v-if="panel === 'favorites'">
          <p v-if="!favorites.length" class="empty">心愿清单还是空的。</p>
          <div v-for="p in products.filter(x => favorites.includes(x.id))" :key="p.id" class="drawer-item"><img :src="p.image" :alt="p.name" /><div><button class="product-name" @click="detail(p)">{{ p.name }}</button><p>¥ {{ p.price }}</p><button class="text-link" @click="favorite(p.id)">取消收藏</button></div></div>
        </template>
        <template v-if="panel === 'orders'">
          <p v-if="!orders.length" class="empty">暂无订单，选购好物后可创建演示订单。</p>
          <div v-for="o in orders" :key="o.id" class="order"><strong>演示订单 · ¥ {{ o.total }}</strong><p>{{ o.date }}</p><p v-for="item in o.items" :key="item.id">{{ products.find(p => p.id === item.id)?.name }} × {{ item.quantity }}</p></div>
        </template>
      </aside>
    </div>
  </div>
</template>

<style>
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:#f7f6f2;color:#222b25;font-family:Inter,-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;-webkit-font-smoothing:antialiased}button,input{font:inherit}button{cursor:pointer;border:0;background:none;color:inherit}button:focus-visible,input:focus-visible{outline:3px solid #ba7430;outline-offset:3px}.header{background:#fff;border-bottom:1px solid #e8e7e0}.header-inner{max-width:1440px;margin:auto;min-height:82px;padding:0 5%;display:flex;align-items:center;gap:45px}.brand{display:flex;align-items:center;gap:11px;text-align:left;font-weight:850;font-size:24px;letter-spacing:-1px;white-space:nowrap;line-height:1.1}.brand-mark{width:43px;height:43px;display:grid;place-items:center;color:#fff;background:#244b3c;border-radius:14px}.brand small{display:block;font-size:9px;letter-spacing:2.2px;font-weight:700;color:#61746a;margin-top:5px}.nav,.actions,.search,.section-line,.price-row,.drawer-head,.drawer-actions{display:flex;align-items:center}.nav{gap:27px;align-self:stretch}.nav button{font-size:15px;color:#657067;white-space:nowrap;position:relative}.nav .nav-current{color:#244b3c;font-weight:700}.nav-current:after{content:"";position:absolute;bottom:0;left:12%;right:12%;height:3px;background:#315a46;border-radius:4px}.actions{margin-left:auto;gap:12px}.search{background:#f3f3ef;border:1px solid #e7e8e0;border-radius:24px;padding:0 12px;height:42px;gap:7px}.search button{padding:0;display:grid;place-items:center;color:#56645b}.search input{border:0;background:transparent;width:150px;font-size:14px;outline:none}.icon-btn{width:40px;height:40px;display:grid;place-items:center;border-radius:50%}.icon-btn:hover,.secondary:hover{background:#e8ede7}.cart-btn{position:relative}.cart-btn b{position:absolute;top:0;right:0;background:#b84e2b;color:white;border-radius:12px;font-size:10px;padding:2px 5px}.main{max-width:1440px;margin:auto;padding:28px 5% 64px}.hero{height:clamp(280px,26vw,370px);border-radius:26px;overflow:hidden;position:relative;background:var(--hero-color,#f7e6b7);isolation:isolate}.hero-photo{position:absolute;inset:0 0 0 43%;background-position:center 51%;background-size:cover;background-repeat:no-repeat;z-index:-1}.hero:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,var(--hero-color) 0%,var(--hero-color) 37%,color-mix(in srgb,var(--hero-color) 96%,transparent) 43%,transparent 59%);z-index:-1}.hero-content{height:100%;padding:32px 4.1%;display:flex;flex-direction:column;align-items:flex-start;justify-content:center}.eyebrow,.kicker,.product-category,.result-count{font-weight:700}.eyebrow{display:flex;align-items:center;gap:9px;font-size:12px;letter-spacing:1px;color:#604d24}.eyebrow span{width:8px;height:8px;background:#a75d26;border-radius:50%}.eyebrow i{height:13px;width:1px;background:#9d8854}.hero h1{font-size:clamp(39px,4.3vw,68px);line-height:1.14;letter-spacing:-.06em;margin:17px 0 10px;color:#273529;font-weight:850}.hero h1 span{color:#a85927}.hero p{font-size:clamp(14px,1.2vw,18px);color:#5b5136;margin:0 0 22px;line-height:1.7}.primary{background:#244b3c;color:#fff;border-radius:30px;padding:13px 21px;display:inline-flex;align-items:center;justify-content:center;gap:13px;font-weight:650;transition:background .2s,transform .2s}.primary:hover{background:#35634d;transform:translateY(-1px)}.hero-index{position:absolute;right:23px;bottom:18px;color:#fff;background:#253629a8;border-radius:20px;padding:7px 12px;display:flex;align-items:center;gap:7px;font-size:12px;font-weight:700}.hero-index i{font-style:normal;opacity:.65}.dash{width:20px;height:2px;background:#fff}.category-section,.collection{margin-top:34px}.section-line{justify-content:space-between;margin-bottom:16px;gap:12px}.kicker{font-size:10px;letter-spacing:2.1px;color:#65796a;margin-bottom:5px}h2{font-size:29px;letter-spacing:-1px;line-height:1.2;margin:0;font-weight:800}.text-link{display:inline-flex;align-items:center;gap:7px;color:#315842;font-weight:650;font-size:14px}.categories{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.category{background:#fff;border:1px solid #e7e7df;border-radius:17px;padding:15px;display:flex;align-items:center;text-align:left;gap:12px;transition:transform .2s,border-color .2s}.category:hover,.product:hover{border-color:#a5b5a6;transform:translateY(-2px)}.cat-icon{display:grid;place-items:center;width:50px;height:50px;border-radius:15px;flex-shrink:0}.tone-0{background:#e0e9df;color:#38604a}.tone-1{background:#f5e4cd;color:#8c5b2e}.tone-2{background:#e8e4f3;color:#615280}.tone-3{background:#f1dfd9;color:#8f5042}.category strong,.category small{display:block}.category strong{font-size:17px}.category small{font-size:12px;color:#788078;margin-top:4px}.cat-arrow{margin-left:auto;color:#89958a;flex-shrink:0}.result-count{font-size:13px;color:#748075}.filters{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:17px}.filters button,.secondary{border:1px solid #dce0d7;border-radius:24px;padding:8px 16px;background:#fff;font-size:14px}.filters .chosen{background:#294f3e;color:white;border-color:#294f3e}.products{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}.product{background:#fff;border:1px solid #e5e6de;border-radius:19px;overflow:hidden;transition:transform .2s,border-color .2s}.product-image{position:relative;aspect-ratio:1.38;background:#e6e4db;overflow:hidden}.image-open{padding:0;width:100%;height:100%;display:block}.image-open img{width:100%;height:100%;object-fit:cover;transition:transform .35s}.product:hover img{transform:scale(1.035)}.tag{position:absolute;top:12px;left:12px;background:#fffdf1e8;color:#514c32;border-radius:20px;padding:5px 10px;font-size:11px;font-weight:700;pointer-events:none}.favorite{position:absolute;right:11px;top:11px;width:33px;height:33px;border-radius:50%;background:#fff;display:grid;place-items:center}.liked{color:#b84e2b}.liked svg{fill:#f5d2c5}.product-info{padding:15px 17px 17px}.product-category{font-size:11px;color:#68816d;letter-spacing:.6px}.product-name{display:block;text-align:left;font-size:19px;font-weight:750;padding:0;margin:5px 0}.product-info p,.drawer p{font-size:13px;color:#69736b;margin:4px 0 12px}.price-row{justify-content:space-between}.price-row strong,.detail-price{font-size:24px;color:#9d4828}.price-row small{font-size:15px}.add{width:34px;height:34px;border-radius:50%;background:#e8eee7;color:#244b3c;display:grid;place-items:center}.add:hover{background:#d3e1d3}footer{border-top:1px solid #e0e2d9;padding:22px 5%;color:#315440;font-weight:750}footer span{font-size:12px;color:#788078;font-weight:400;margin-left:12px}.overlay{position:fixed;inset:0;background:#17251d66;z-index:10;display:flex;justify-content:flex-end}.drawer{width:min(440px,100%);height:100%;overflow:auto;background:#fff;padding:24px;box-shadow:-10px 0 40px #18251b22}.drawer-head{justify-content:space-between;margin-bottom:20px}.drawer-head h2{font-size:25px}.detail-image{width:100%;aspect-ratio:1.5;object-fit:cover;border-radius:16px;margin-bottom:20px}.drawer-actions{gap:10px;margin-top:20px}.drawer-item{display:flex;gap:14px;padding:14px 0;border-bottom:1px solid #e6e8e1}.drawer-item img{width:80px;height:72px;object-fit:cover;border-radius:10px}.quantity{display:flex;gap:10px;align-items:center}.quantity button{border:1px solid #ddd;border-radius:50%;width:25px;height:25px}.checkout,.order{display:grid;gap:12px;padding:18px 0}.checkout small{color:#69736b}.empty{padding:28px;background:#fff;border:1px dashed #cbd3c8;border-radius:16px;color:#68736a}.toast{position:fixed;bottom:26px;left:50%;transform:translateX(-50%);z-index:20;background:#244b3c;color:white;padding:11px 20px;border-radius:24px;box-shadow:0 4px 18px #203c3433}.v-enter-active,.v-leave-active{transition:opacity .2s}.v-enter-from,.v-leave-to{opacity:0}
.replay-intro{float:right;font-size:13px;color:#315842;text-decoration:underline;text-underline-offset:3px}.story-section{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:28px}.story{position:relative;display:flex;overflow:hidden;border-radius:20px;min-height:150px;text-align:left;isolation:isolate}.story-green{background:#dbe8d9}.story-coffee{background:#eddbcb}.story-copy{display:grid;align-content:center;gap:6px;position:relative;z-index:1;padding:20px;width:62%;color:#294536}.story-copy small{font-size:10px;letter-spacing:1.8px;font-weight:700}.story-copy strong{font-size:clamp(19px,2vw,28px);letter-spacing:-1px}.story-copy span{font-size:13px;font-weight:600}.story img{position:absolute;inset:0 0 0 54%;width:46%;height:100%;object-fit:cover;z-index:-1}.story:hover img{filter:brightness(1.06)}.load-more{text-align:center;margin:24px 0}.guide-examples{display:flex;gap:6px;flex-wrap:wrap;margin:14px 0}.guide-examples button{font-size:12px;padding:7px 10px}.guide-messages p{padding:10px 13px;border-radius:13px;background:#edf1e9;line-height:1.5}.guide-messages .user{background:#f4e8d2;margin-left:30px;color:#51412b}.guide-form{display:flex;gap:8px}.guide-form input{flex:1;min-width:0;border:1px solid #d5ddd1;border-radius:20px;padding:9px 12px}.guide-form .primary{padding:9px 15px}.hero-index button{color:white;font-size:22px;line-height:1;padding:0 4px}.check-all,.drawer-item>input{accent-color:#244b3c}.check-all{display:flex;align-items:center;gap:8px}.review-select{display:block;font-size:12px;margin:10px 0;color:#69776b}.review-select select{padding:5px;border:1px solid #dce1d7;border-radius:8px}.review-entry{border-top:1px solid #dce1d7;padding:8px 0;font-size:13px}.collection-tools,.rating-row{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.collection-tools label{font-size:13px;color:#69776b}.collection-tools select{border:1px solid #dce1d7;border-radius:20px;background:white;padding:7px 12px;color:#315842;font:inherit}.rating-row{justify-content:space-between;margin:8px 0;font-size:13px;color:#9c5626}.rating-row button{font-size:12px;color:#315842;text-decoration:underline}.sample-review{background:#f4f6f0;padding:15px;border-radius:14px;margin-top:16px}.compare-float{position:fixed;right:20px;bottom:20px;background:#244b3c;color:white;border-radius:24px;padding:12px 18px;z-index:5;box-shadow:0 4px 18px #203c3433}.experience-strip{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:34px;background:#e8ede4;border-radius:22px;padding:20px}.experience-strip div,.experience-strip button{display:grid;gap:4px;text-align:left;padding:8px;color:#315842}.experience-strip span{font-size:25px}.experience-strip small{color:#69776b}.assistant-intro{display:flex;align-items:flex-start;gap:12px;background:#e8eee7;border-radius:16px;padding:16px;color:#315842}.assistant-intro svg{flex-shrink:0}.assistant-intro p{margin:0;line-height:1.6}.budget{width:100%;accent-color:#244b3c} h3{margin:24px 0 12px}
@media(max-width:900px){.header-inner{gap:20px}.nav{gap:12px}.search input{width:110px}.categories{grid-template-columns:repeat(2,1fr)}.products{grid-template-columns:repeat(2,1fr)}.cat-arrow{display:none}}
@media(max-width:650px){.story-section{grid-template-columns:1fr;gap:10px}.story{min-height:120px}.story-copy{padding:15px}.experience-strip{grid-template-columns:repeat(2,1fr)}.collection-tools{justify-content:flex-end}.nav{overflow-x:auto}.nav button{font-size:13px}.header-inner{padding:12px 4%;flex-wrap:wrap;gap:10px}.brand{font-size:20px}.brand-mark{width:36px;height:36px}.nav{order:3;width:100%;height:34px;justify-content:space-around}.actions{gap:2px}.search{height:35px;padding:0 8px}.search input{width:85px;font-size:12px}.icon-btn{width:34px;height:34px}.main{padding:16px 4% 40px}.hero{height:325px;border-radius:19px}.hero-photo{inset:0 0 0 35%}.hero:after{background:linear-gradient(90deg,var(--hero-color) 0%,color-mix(in srgb,var(--hero-color) 93%,transparent) 39%,color-mix(in srgb,var(--hero-color) 20%,transparent) 75%)}.hero-content{padding:20px}.hero h1{font-size:38px}.hero p{max-width:230px;font-size:13px}.hero-index{bottom:10px;right:10px}.category{padding:10px;gap:8px}.cat-icon{width:37px;height:37px;border-radius:11px}.category strong{font-size:14px}.category small{font-size:10px}.categories,.products{gap:9px}.product-info{padding:11px}.product-name{font-size:16px}.product-info p{font-size:11px}.tag{top:7px;left:7px;padding:3px 6px}.favorite{top:7px;right:7px;width:27px;height:27px}h2{font-size:24px}.filters button{padding:6px 10px;font-size:12px}}
@media(prefers-reduced-motion:reduce){*,*:before,*:after{scroll-behavior:auto!important;transition:none!important}}
</style>
