<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted } from 'vue'
import ShopIcon from './ShopIcon.vue'
import FavoriteHeart from './FavoriteHeart.vue'
import { products, type Product, type Category } from './catalog'
import { productEditorial } from './shoppingContent'
const props = defineProps<{
  product: Product; favorite: boolean; compared: boolean; rating: number
  reviews: { name: string; stars: number; text: string }[]
  questions: { text: string; date: string }[]
}>()
const emit = defineEmits<{
  home: []; product: [product: Product]; add: [id: number, quantity: number]
  favorite: [id: number]; compare: [id: number]; question: [id: number, text: string]
}>()
const quantity = ref(1)
const zoomed = ref(false)
const portrait = ref(false)
function imageLoaded(event: Event) {
  const image = event.target as HTMLImageElement
  portrait.value = image.naturalHeight > image.naturalWidth
}
const reviewFilter = ref('all')
const section = ref('overview')
const questionDraft = ref('')
const editorial = computed(() => productEditorial[props.product.id])
function submitQuestion() {
  const text = questionDraft.value.trim()
  if (!text) return
  emit('question', props.product.id, text); questionDraft.value = ''
}
const sections = [{ id: 'overview', label: '概览' }, { id: 'features', label: '选购信息' }, { id: 'questions', label: '常见问题' }, { id: 'reviews', label: '用户评价' }]
const scenes: Record<Category, string> = {
  '数码影音': '日常影音与桌面使用', '居家生活': '居家与工作空间',
  '穿搭运动': '日常出行与穿搭', '咖啡日用': '咖啡与日常饮用',
}
const features = computed(() => props.product.description.split(' · '))
const related = computed(() => products.filter(p => p.id !== props.product.id && p.category === props.product.category).slice(0, 4))
const visibleReviews = computed(() => props.reviews.filter(r => reviewFilter.value === 'all' || r.stars === Number(reviewFilter.value)))
function jump(id: string) {
  section.value = id
  document.getElementById('detail-' + id)?.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  })
}
let frame = 0
function track() {
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    const nav = document.querySelector<HTMLElement>('.detail-nav')
    const offset = (nav?.getBoundingClientRect().bottom || 120) + 30
    let current = 'overview'
    for (const s of sections) {
      const el = document.getElementById('detail-' + s.id)
      if (el && el.getBoundingClientRect().top <= offset) current = s.id
    }
    section.value = current
  })
}
watch(() => props.product.id, () => {
  quantity.value = 1; zoomed.value = false; portrait.value = false; questionDraft.value = ''; reviewFilter.value = 'all'; section.value = 'overview'
})
onMounted(() => { window.addEventListener('scroll', track, { passive: true }); track() })
onUnmounted(() => { window.removeEventListener('scroll', track); cancelAnimationFrame(frame) })
</script>

<template>
  <main class="product-experience">
    <div class="detail-nav">
      <div class="detail-nav-inner">
        <strong>{{ product.name }}</strong>
        <nav aria-label="商品详情导航">
          <button v-for="s in sections" :key="s.id" :class="{ current: section === s.id }" @click="jump(s.id)">{{ s.label }}</button>
        </nav>
        <button class="primary detail-nav-buy" @click="emit('add', product.id, quantity)">加入购物车</button>
      </div>
    </div>
    <section id="detail-overview" class="detail-overview">
      <button class="detail-back" @click="emit('home')">‹ 返回商城</button>
      <div class="detail-layout">
        <div class="gallery">
          <div class="gallery-image" :class="{ zoomed, portrait }"><img :key="product.id" :src="product.image" :alt="product.name" @load="imageLoaded" /></div>
          <button class="zoom-control" @click="zoomed = !zoomed">{{ zoomed ? '缩小图片' : '放大查看' }} <span>{{ zoomed ? '−' : '+' }}</span></button>
        </div>
        <div class="detail-summary">
          <div class="detail-kicker">{{ product.category }} · {{ product.tag }}</div>
          <h1>{{ product.name }}</h1><p class="detail-subtitle">{{ product.description }}</p>
          <button class="detail-rating" @click="jump('reviews')">★ {{ rating.toFixed(1) }} · 示例评分 · 查看评价 ›</button>
          <div class="detail-rule"></div>
          <div class="detail-money">¥ {{ product.price }}</div>
          <div class="detail-quantity"><span>数量</span><div class="quantity">
            <button aria-label="减少数量" :disabled="quantity <= 1" @click="quantity--">−</button>
            {{ quantity }} <button aria-label="增加数量" :disabled="quantity >= 99" @click="quantity++">+</button>
          </div></div>
          <button class="primary detail-add" @click="emit('add', product.id, quantity)">加入购物车 <ShopIcon name="bag" :size="18" /></button>
          <div class="detail-utilities">
            <FavoriteHeart :active="favorite" :name="product.name" @toggle="emit('favorite', product.id)" />
            <button @click="emit('compare', product.id)"><ShopIcon name="grid" :size="18" />{{ compared ? '移出对比' : '加入对比' }}</button>
          </div>
        </div>
      </div>
    </section>
    <section id="detail-features" class="detail-section feature-section">
      <div class="detail-kicker">PRODUCT HIGHLIGHTS</div><h2>选购信息</h2>
      <div class="feature-grid">
        <article v-for="(f, i) in features" :key="f"><small>0{{ i + 1 }}</small><h3>{{ f }}</h3></article>
        <article><small>使用场景</small><h3>{{ scenes[product.category] }}</h3></article>
      </div>
      <div v-if="editorial" class="editorial-notes">
        <div><h3>适合谁</h3><p>{{ editorial.fit }}</p></div>
        <div><h3>选购提醒</h3><p>{{ editorial.consideration }}</p></div>
        <div class="spec-table"><h3>规格参考 <small>示例资料</small></h3>
          <dl><template v-for="[label, value] in editorial.specs" :key="label"><dt>{{ label }}</dt><dd>{{ value }}</dd></template></dl>
        </div>
      </div>
    </section>
    <section id="detail-questions" class="detail-section question-section">
      <div class="detail-kicker">QUESTIONS & ANSWERS</div><h2>常见问题</h2>
      <div class="faq-list">
        <details v-for="[q, a] in editorial?.questions || []" :key="q"><summary>{{ q }}</summary><p>{{ a }}</p></details>
      </div>
      <form class="question-form" @submit.prevent="submitQuestion">
        <label for="question-draft">还有想了解的内容？</label>
        <textarea id="question-draft" v-model="questionDraft" maxlength="200" required placeholder="记录你的问题，仅保存在当前浏览器"></textarea>
        <button class="secondary">保存问题</button>
      </form>
      <div v-if="questions.length" class="local-questions"><h3>我的问题</h3>
        <p v-for="(q, i) in questions" :key="i">{{ q.text }} <small>{{ q.date }} · 本机记录</small></p>
      </div>
    </section>
    <section id="detail-reviews" class="detail-section review-section">
      <div class="detail-kicker">CUSTOMER REVIEWS</div><h2>用户评价</h2>
      <div class="review-toolbar"><strong>★ {{ rating.toFixed(1) }} <small>示例评分</small></strong>
        <label>筛选 <select v-model="reviewFilter"><option value="all">全部评分</option><option v-for="n in [5,4,3,2,1]" :key="n" :value="String(n)">{{ n }} 星</option></select></label>
      </div>
      <article v-for="r in visibleReviews" :key="r.name" class="detail-review"><span>{{ '★'.repeat(r.stars) }}</span><strong>{{ r.name }}</strong><p>{{ r.text }}</p></article>
      <p v-if="!visibleReviews.length" class="detail-subtitle">暂无此评分的评价。</p>
    </section>
    <section v-if="related.length" class="detail-section related-section">
      <div class="detail-kicker">MORE TO EXPLORE</div><h2>同类好物</h2>
      <div class="related-grid"><button v-for="p in related" :key="p.id" @click="emit('product', p)">
        <img :src="p.image" :alt="p.name" loading="lazy" /><strong>{{ p.name }}</strong><small>¥ {{ p.price }}</small>
      </button></div>
    </section>
  </main>
</template>
