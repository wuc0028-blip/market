<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted } from 'vue'
import ShopIcon from './ShopIcon.vue'
import { categories, products, readSaved, type Category, type Product } from './catalog'
const selected = ref<Category | '全部好物'>('全部好物')
const query = ref('')
const favorites = ref<number[]>(readSaved('lx-favorites', []))
const cart = ref<Record<number, number>>(readSaved('lx-cart', {}))
interface Order { id: string; items: { id: number; quantity: number }[]; total: number; date: string }
const orders = ref<Order[]>(readSaved('lx-orders', []))
const panel = ref<'cart' | 'favorites' | 'orders' | 'product' | 'assistant' | null>(null)
const active = ref<Product | null>(null)
const preference = ref<Category>('数码影音')
const budget = ref(400)
const recommended = computed(() => products.filter(p => p.category === preference.value && p.price <= budget.value).sort((a, b) => a.price - b.price))
const notice = ref('')
let timer: ReturnType<typeof setTimeout>
function toast(message: string) { notice.value = message; clearTimeout(timer); timer = setTimeout(() => notice.value = '', 2400) }
watch([favorites, cart, orders], () => {
  try {
    localStorage.setItem('lx-favorites', JSON.stringify(favorites.value))
    localStorage.setItem('lx-cart', JSON.stringify(cart.value))
    localStorage.setItem('lx-orders', JSON.stringify(orders.value))
  } catch { toast('浏览器无法保存本地数据') }
}, { deep: true })
const shown = computed(() => products.filter(p => (selected.value === '全部好物' || p.category === selected.value) && (p.name + p.category + p.description).toLowerCase().includes(query.value.trim().toLowerCase())))
const cartItems = computed(() => products.filter(p => (cart.value[p.id] || 0) > 0))
const count = computed(() => Object.values(cart.value).reduce((a, b) => a + b, 0))
const total = computed(() => cartItems.value.reduce((sum, p) => sum + p.price * (cart.value[p.id] || 0), 0))
const icons: Record<Category,string> = { '数码影音':'audio', '居家生活':'home', '穿搭运动':'run', '咖啡日用':'coffee' }
function browse(category: Category | '全部好物') {
  selected.value = category; query.value = ''
  document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' })
}
function home() { selected.value = '全部好物'; query.value = ''; panel.value = null; window.scrollTo({ top: 0, behavior: 'smooth' }) }
function search() { selected.value = '全部好物'; document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' }) }
function favorite(id: number) {
  if (favorites.value.includes(id)) { favorites.value = favorites.value.filter(x => x !== id); toast('已取消收藏') }
  else { favorites.value.push(id); toast('已加入心愿清单') }
}
function add(id: number) { cart.value[id] = Math.min((cart.value[id] || 0) + 1, 99); toast('已加入购物车') }
function change(id: number, delta: number) {
  const n = (cart.value[id] || 0) + delta
  if (n <= 0) delete cart.value[id]
  else cart.value[id] = Math.min(n, 99)
}
function detail(p: Product) { active.value = p; panel.value = 'product' }
const submitting = ref(false)
async function checkout() {
  if (!count.value || submitting.value) return
  const items = cartItems.value.map(p => ({ id: p.id, quantity: cart.value[p.id] || 0 }))
  submitting.value = true
  try {
    let order: Order = { id: Date.now().toString(), items, total: total.value, date: new Date().toLocaleString('zh-CN') }
    if (import.meta.env.DEV || import.meta.env.VITE_LOCAL_API === 'true') {
      const response = await fetch(import.meta.env.BASE_URL + 'api/orders', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items }),
      })
      if (!response.ok) throw new Error('订单保存失败，请稍后重试')
      order = await response.json() as Order
    }
    orders.value.unshift(order)
    cart.value = {}; panel.value = 'orders'; toast('演示订单已创建')
  } catch { toast('订单保存失败，请稍后重试') }
  finally { submitting.value = false }
}
function escape(e: KeyboardEvent) { if (e.key === 'Escape') panel.value = null }
onMounted(() => window.addEventListener('keydown', escape))
onUnmounted(() => { window.removeEventListener('keydown', escape); clearTimeout(timer) })
</script>

<template>
  <div class="shop">
    <header class="header">
      <div class="header-inner">
        <button class="brand" aria-label="乐享购物首页" @click="home()">
          <span class="brand-mark"><ShopIcon name="bag" :size="25" /></span>
          <span>乐享购物<small>LEXI MARKET</small></span>
        </button>
        <nav class="nav" aria-label="主导航">
          <button class="nav-current" @click="home">发现首页</button>
          <button @click="browse('全部好物')">逛好物</button>
          <button @click="panel = 'assistant'">灵感助手</button>
          <button @click="panel = 'orders'">我的订单</button>
        </nav>
        <div class="actions">
          <form class="search" @submit.prevent="search">
            <button aria-label="搜索"><ShopIcon name="search" :size="19" /></button>
            <input v-model="query" placeholder="搜索你喜欢的好物" aria-label="搜索商品" @input="selected = '全部好物'" />
          </form>
          <button class="icon-btn" aria-label="心愿清单" @click="panel = 'favorites'"><ShopIcon name="heart" /></button>
          <button class="icon-btn cart-btn" aria-label="购物车" @click="panel = 'cart'"><ShopIcon name="cart" /><b v-if="count">{{ count }}</b></button>
        </div>
      </div>
    </header>
    <main class="main">
      <section class="hero" aria-label="本期精选">
        <div class="hero-photo"></div>
        <div class="hero-content">
          <div class="eyebrow"><span></span> 本期灵感精选 <i></i> EDIT 01</div>
          <h1>好物，让生活<br />更有听头<span>。</span></h1>
          <p>从一副好耳机开始，发现提升日常质感的灵感好物。</p>
          <button class="primary" @click="detail(products[0]!)">探索本期精选 <ShopIcon name="arrow" :size="19" /></button>
        </div>
        <div class="hero-index"><span class="dash"></span> 01 <i>/</i> 01</div>
      </section>
      <section class="category-section" aria-labelledby="category-title">
        <div class="section-line"><div><div class="kicker">EXPLORE</div><h2 id="category-title">按需逛逛</h2></div><button class="text-link" @click="browse('全部好物')">查看全部 <ShopIcon name="arrow" :size="18" /></button></div>
        <div class="categories">
          <button v-for="(category, index) in categories" :key="category" class="category" @click="browse(category)">
            <span class="cat-icon" :class="'tone-' + index"><ShopIcon :name="icons[category]" :size="27" /></span>
            <span><strong>{{ category }}</strong><small>{{ ['声音与科技','点亮居家日常','自在出行','享受生活仪式'][index] }}</small></span>
            <ShopIcon class="cat-arrow" name="arrow" :size="17" />
          </button>
        </div>
      </section>
      <section id="collection" class="collection">
        <div class="section-line"><div><div class="kicker">CURATED COLLECTION</div><h2>灵感好物</h2></div><span class="result-count">{{ shown.length }} 件好物</span></div>
        <div class="filters" aria-label="商品分类">
          <button v-for="c in (['全部好物', ...categories] as const)" :key="c" :class="{ chosen: selected === c }" @click="selected = c">{{ c }}</button>
        </div>
        <div v-if="shown.length" class="products">
          <article v-for="p in shown" :key="p.id" class="product">
            <div class="product-image">
              <button class="image-open" :aria-label="'查看' + p.name" @click="detail(p)"><img :src="p.image" :alt="p.name" loading="lazy" /></button>
              <span class="tag">{{ p.tag }}</span>
              <button class="favorite" :class="{ liked: favorites.includes(p.id) }" :aria-label="favorites.includes(p.id) ? '取消收藏' : '收藏商品'" @click="favorite(p.id)"><ShopIcon name="heart" :size="19" /></button>
            </div>
            <div class="product-info">
              <div class="product-category">{{ p.category }}</div>
              <button class="product-name" @click="detail(p)">{{ p.name }}</button>
              <p>{{ p.description }}</p>
              <div class="price-row"><strong><small>¥</small> {{ p.price }}</strong><button class="add" :aria-label="'将' + p.name + '加入购物车'" @click="add(p.id)"><ShopIcon name="plus" :size="20" /></button></div>
            </div>
          </article>
        </div>
        <div v-else class="empty">没有找到相关好物。试试其他关键词或分类。 <button class="text-link" @click="selected = '全部好物'; query = ''">清除筛选</button></div>
      </section>
    </main>
    <footer>乐享购物 <span>为日常发现好物 · 演示商城</span></footer>
    <Transition><div v-if="notice" class="toast" role="status">{{ notice }}</div></Transition>
    <div v-if="panel" class="overlay" @click.self="panel = null">
      <aside class="drawer" role="dialog" aria-modal="true" :aria-label="{ cart:'购物车', favorites:'心愿清单', orders:'我的订单', product:'商品详情', assistant:'灵感助手' }[panel]">
        <div class="drawer-head"><h2>{{ { cart:'购物车', favorites:'心愿清单', orders:'我的订单', product:'商品详情', assistant:'灵感助手' }[panel] }}</h2><button class="icon-btn" aria-label="关闭" @click="panel = null"><ShopIcon name="close" /></button></div>
        <template v-if="panel === 'assistant'">
          <div class="assistant-intro"><ShopIcon name="spark" /><p>告诉我你的偏好，我会从当前商品中筛选适合你的好物。</p></div>
          <h3>你想逛哪个领域？</h3>
          <div class="filters"><button v-for="c in categories" :key="c" :class="{ chosen: preference === c }" @click="preference = c">{{ c }}</button></div>
          <h3>预算上限 ¥ {{ budget }}</h3>
          <input class="budget" v-model.number="budget" type="range" min="100" max="500" step="10" aria-label="预算上限" />
          <h3>为你筛选</h3>
          <p>根据分类和预算实时推荐，结果仅供参考。</p>
          <p v-if="!recommended.length" class="empty">暂时没有符合条件的商品，试试提高预算。</p>
          <div v-for="p in recommended" :key="p.id" class="drawer-item">
            <img :src="p.image" :alt="p.name" /><div><button class="product-name" @click="detail(p)">{{ p.name }}</button><p>¥ {{ p.price }}</p><button class="text-link" @click="add(p.id)">加入购物车</button></div>
          </div>
        </template>
        <template v-if="panel === 'product' && active">
          <img class="detail-image" :src="active.image" :alt="active.name" />
          <div class="product-category">{{ active.category }} · {{ active.tag }}</div><h2>{{ active.name }}</h2><p>{{ active.description }}</p>
          <strong class="detail-price">¥ {{ active.price }}</strong>
          <div class="drawer-actions"><button class="primary" @click="add(active.id)">加入购物车 <ShopIcon name="cart" :size="19" /></button><button class="secondary" @click="favorite(active.id)">{{ favorites.includes(active.id) ? '取消收藏' : '收藏' }}</button></div>
        </template>
        <template v-if="panel === 'cart'">
          <p v-if="!cartItems.length" class="empty">购物车还是空的，去发现喜欢的好物吧。</p>
          <div v-for="p in cartItems" :key="p.id" class="drawer-item"><img :src="p.image" :alt="p.name" /><div><strong>{{ p.name }}</strong><p>¥ {{ p.price }}</p><div class="quantity"><button aria-label="减少" @click="change(p.id, -1)">−</button>{{ cart[p.id] }}<button aria-label="增加" @click="change(p.id, 1)">+</button></div></div></div>
          <div v-if="count" class="checkout"><strong>合计 ¥ {{ total }}</strong><button class="primary" :disabled="submitting" @click="checkout">{{ submitting ? '正在创建…' : '创建演示订单' }} <ShopIcon name="arrow" :size="18" /></button><small>演示订单不会真实扣款。</small></div>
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
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:#f7f6f2;color:#222b25;font-family:Inter,-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;-webkit-font-smoothing:antialiased}button,input{font:inherit}button{cursor:pointer;border:0;background:none;color:inherit}button:focus-visible,input:focus-visible{outline:3px solid #ba7430;outline-offset:3px}.header{background:#fff;border-bottom:1px solid #e8e7e0}.header-inner{max-width:1440px;margin:auto;min-height:82px;padding:0 5%;display:flex;align-items:center;gap:45px}.brand{display:flex;align-items:center;gap:11px;text-align:left;font-weight:850;font-size:24px;letter-spacing:-1px;white-space:nowrap;line-height:1.1}.brand-mark{width:43px;height:43px;display:grid;place-items:center;color:#fff;background:#244b3c;border-radius:14px}.brand small{display:block;font-size:9px;letter-spacing:2.2px;font-weight:700;color:#61746a;margin-top:5px}.nav,.actions,.search,.section-line,.price-row,.drawer-head,.drawer-actions{display:flex;align-items:center}.nav{gap:27px;align-self:stretch}.nav button{font-size:15px;color:#657067;white-space:nowrap;position:relative}.nav .nav-current{color:#244b3c;font-weight:700}.nav-current:after{content:"";position:absolute;bottom:0;left:12%;right:12%;height:3px;background:#315a46;border-radius:4px}.actions{margin-left:auto;gap:12px}.search{background:#f3f3ef;border:1px solid #e7e8e0;border-radius:24px;padding:0 12px;height:42px;gap:7px}.search button{padding:0;display:grid;place-items:center;color:#56645b}.search input{border:0;background:transparent;width:150px;font-size:14px;outline:none}.icon-btn{width:40px;height:40px;display:grid;place-items:center;border-radius:50%}.icon-btn:hover,.secondary:hover{background:#e8ede7}.cart-btn{position:relative}.cart-btn b{position:absolute;top:0;right:0;background:#b84e2b;color:white;border-radius:12px;font-size:10px;padding:2px 5px}.main{max-width:1440px;margin:auto;padding:28px 5% 64px}.hero{height:clamp(330px,31vw,435px);border-radius:26px;overflow:hidden;position:relative;background:#f4dfa4;isolation:isolate}.hero-photo{position:absolute;inset:0 0 0 43%;background:url('/images/headphones.jpg') center 51% / cover no-repeat;z-index:-1}.hero:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#f7e6b7 0%,#f7e6b7 37%,rgba(247,230,183,.96) 43%,rgba(247,230,183,0) 59%);z-index:-1}.hero-content{height:100%;padding:32px 4.1%;display:flex;flex-direction:column;align-items:flex-start;justify-content:center}.eyebrow,.kicker,.product-category,.result-count{font-weight:700}.eyebrow{display:flex;align-items:center;gap:9px;font-size:12px;letter-spacing:1px;color:#604d24}.eyebrow span{width:8px;height:8px;background:#a75d26;border-radius:50%}.eyebrow i{height:13px;width:1px;background:#9d8854}.hero h1{font-size:clamp(39px,4.3vw,68px);line-height:1.14;letter-spacing:-.06em;margin:17px 0 10px;color:#273529;font-weight:850}.hero h1 span{color:#a85927}.hero p{font-size:clamp(14px,1.2vw,18px);color:#5b5136;margin:0 0 22px;line-height:1.7}.primary{background:#244b3c;color:#fff;border-radius:30px;padding:13px 21px;display:inline-flex;align-items:center;justify-content:center;gap:13px;font-weight:650;transition:background .2s,transform .2s}.primary:hover{background:#35634d;transform:translateY(-1px)}.hero-index{position:absolute;right:23px;bottom:18px;color:#fff;background:#253629a8;border-radius:20px;padding:7px 12px;display:flex;align-items:center;gap:7px;font-size:12px;font-weight:700}.hero-index i{font-style:normal;opacity:.65}.dash{width:20px;height:2px;background:#fff}.category-section,.collection{margin-top:34px}.section-line{justify-content:space-between;margin-bottom:16px;gap:12px}.kicker{font-size:10px;letter-spacing:2.1px;color:#65796a;margin-bottom:5px}h2{font-size:29px;letter-spacing:-1px;line-height:1.2;margin:0;font-weight:800}.text-link{display:inline-flex;align-items:center;gap:7px;color:#315842;font-weight:650;font-size:14px}.categories{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.category{background:#fff;border:1px solid #e7e7df;border-radius:17px;padding:15px;display:flex;align-items:center;text-align:left;gap:12px;transition:transform .2s,border-color .2s}.category:hover,.product:hover{border-color:#a5b5a6;transform:translateY(-2px)}.cat-icon{display:grid;place-items:center;width:50px;height:50px;border-radius:15px;flex-shrink:0}.tone-0{background:#e0e9df;color:#38604a}.tone-1{background:#f5e4cd;color:#8c5b2e}.tone-2{background:#e8e4f3;color:#615280}.tone-3{background:#f1dfd9;color:#8f5042}.category strong,.category small{display:block}.category strong{font-size:17px}.category small{font-size:12px;color:#788078;margin-top:4px}.cat-arrow{margin-left:auto;color:#89958a;flex-shrink:0}.result-count{font-size:13px;color:#748075}.filters{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:17px}.filters button,.secondary{border:1px solid #dce0d7;border-radius:24px;padding:8px 16px;background:#fff;font-size:14px}.filters .chosen{background:#294f3e;color:white;border-color:#294f3e}.products{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}.product{background:#fff;border:1px solid #e5e6de;border-radius:19px;overflow:hidden;transition:transform .2s,border-color .2s}.product-image{position:relative;aspect-ratio:1.38;background:#e6e4db;overflow:hidden}.image-open{padding:0;width:100%;height:100%;display:block}.image-open img{width:100%;height:100%;object-fit:cover;transition:transform .35s}.product:hover img{transform:scale(1.035)}.tag{position:absolute;top:12px;left:12px;background:#fffdf1e8;color:#514c32;border-radius:20px;padding:5px 10px;font-size:11px;font-weight:700;pointer-events:none}.favorite{position:absolute;right:11px;top:11px;width:33px;height:33px;border-radius:50%;background:#fff;display:grid;place-items:center}.liked{color:#b84e2b}.liked svg{fill:#f5d2c5}.product-info{padding:15px 17px 17px}.product-category{font-size:11px;color:#68816d;letter-spacing:.6px}.product-name{display:block;text-align:left;font-size:19px;font-weight:750;padding:0;margin:5px 0}.product-info p,.drawer p{font-size:13px;color:#69736b;margin:4px 0 12px}.price-row{justify-content:space-between}.price-row strong,.detail-price{font-size:24px;color:#9d4828}.price-row small{font-size:15px}.add{width:34px;height:34px;border-radius:50%;background:#e8eee7;color:#244b3c;display:grid;place-items:center}.add:hover{background:#d3e1d3}footer{border-top:1px solid #e0e2d9;padding:22px 5%;color:#315440;font-weight:750}footer span{font-size:12px;color:#788078;font-weight:400;margin-left:12px}.overlay{position:fixed;inset:0;background:#17251d66;z-index:10;display:flex;justify-content:flex-end}.drawer{width:min(440px,100%);height:100%;overflow:auto;background:#fff;padding:24px;box-shadow:-10px 0 40px #18251b22}.drawer-head{justify-content:space-between;margin-bottom:20px}.drawer-head h2{font-size:25px}.detail-image{width:100%;aspect-ratio:1.5;object-fit:cover;border-radius:16px;margin-bottom:20px}.drawer-actions{gap:10px;margin-top:20px}.drawer-item{display:flex;gap:14px;padding:14px 0;border-bottom:1px solid #e6e8e1}.drawer-item img{width:80px;height:72px;object-fit:cover;border-radius:10px}.quantity{display:flex;gap:10px;align-items:center}.quantity button{border:1px solid #ddd;border-radius:50%;width:25px;height:25px}.checkout,.order{display:grid;gap:12px;padding:18px 0}.checkout small{color:#69736b}.empty{padding:28px;background:#fff;border:1px dashed #cbd3c8;border-radius:16px;color:#68736a}.toast{position:fixed;bottom:26px;left:50%;transform:translateX(-50%);z-index:20;background:#244b3c;color:white;padding:11px 20px;border-radius:24px;box-shadow:0 4px 18px #203c3433}.v-enter-active,.v-leave-active{transition:opacity .2s}.v-enter-from,.v-leave-to{opacity:0}
.assistant-intro{display:flex;align-items:flex-start;gap:12px;background:#e8eee7;border-radius:16px;padding:16px;color:#315842}.assistant-intro svg{flex-shrink:0}.assistant-intro p{margin:0;line-height:1.6}.budget{width:100%;accent-color:#244b3c} h3{margin:24px 0 12px}
@media(max-width:900px){.header-inner{gap:20px}.nav{gap:12px}.search input{width:110px}.categories{grid-template-columns:repeat(2,1fr)}.products{grid-template-columns:repeat(2,1fr)}.cat-arrow{display:none}}
@media(max-width:650px){.header-inner{padding:12px 4%;flex-wrap:wrap;gap:10px}.brand{font-size:20px}.brand-mark{width:36px;height:36px}.nav{order:3;width:100%;height:34px;justify-content:space-around}.actions{gap:2px}.search{height:35px;padding:0 8px}.search input{width:85px;font-size:12px}.icon-btn{width:34px;height:34px}.main{padding:16px 4% 40px}.hero{height:325px;border-radius:19px}.hero-photo{inset:0 0 0 35%}.hero:after{background:linear-gradient(90deg,#f7e6b7 0%,#f7e6b7ee 39%,#f7e6b733 75%)}.hero-content{padding:20px}.hero h1{font-size:38px}.hero p{max-width:230px;font-size:13px}.hero-index{bottom:10px;right:10px}.category{padding:10px;gap:8px}.cat-icon{width:37px;height:37px;border-radius:11px}.category strong{font-size:14px}.category small{font-size:10px}.categories,.products{gap:9px}.product-info{padding:11px}.product-name{font-size:16px}.product-info p{font-size:11px}.tag{top:7px;left:7px;padding:3px 6px}.favorite{top:7px;right:7px;width:27px;height:27px}h2{font-size:24px}.filters button{padding:6px 10px;font-size:12px}}
@media(prefers-reduced-motion:reduce){*,*:before,*:after{scroll-behavior:auto!important;transition:none!important}}
</style>
