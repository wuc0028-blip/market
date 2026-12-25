<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import ShopIcon from './ShopIcon.vue'
import { products, type Product } from './catalog'
import { statusLabels, type Address, type Profile, type Order, type OrderStatus, type PaymentMethod, type Review } from './commerce'
const props = defineProps<{
  route: string; profile: Profile; addresses: Address[]; orders: Order[]
  cartItems: Product[]; cart: Record<number, number>; total: number
  favorites: number[]; recent: number[]; busy: boolean
}>()
const emit = defineEmits<{
  navigate: [path: string]; saveProfile: [profile: Profile]; saveAddress: [address: Address]
  deleteAddress: [id: string]; defaultAddress: [id: string]; placeOrder: [address: Address]
  updateOrder: [id: string, status: OrderStatus, method?: PaymentMethod, review?: Review]
  reorder: [order: Order]; favorites: []; product: [product: Product]; cart: []
}>()
const page = computed(() => props.route.split('/')[0])
const orderId = computed(() => decodeURIComponent(props.route.split('/')[1] || ''))
const currentOrder = computed(() => props.orders.find(o => o.id === orderId.value))
const filter = ref<OrderStatus | 'all'>('all')
const filteredOrders = computed(() => props.orders.filter(o => filter.value === 'all' || (o.status || 'pending') === filter.value))
const chosenAddress = ref('')
const method = ref<PaymentMethod>('支付宝演示')
const editingProfile = ref(false)
const profileDraft = ref<Profile>({ ...props.profile })
const addressDraft = ref<Address | null>(null)
const stars = ref(5)
const reviewText = ref('')
const returnToCheckout = ref(false)
watch(() => props.route, () => {
  editingProfile.value = false; addressDraft.value = null
  chosenAddress.value = props.addresses.find(a => a.isDefault)?.id || props.addresses[0]?.id || ''
  method.value = '支付宝演示'; stars.value = 5; reviewText.value = ''
}, { immediate: true })
watch(() => props.addresses, () => {
  if (!props.addresses.some(a => a.id === chosenAddress.value)) chosenAddress.value = props.addresses.find(a => a.isDefault)?.id || props.addresses[0]?.id || ''
}, { deep: true })
const selectedAddress = computed(() => props.addresses.find(a => a.id === chosenAddress.value))
const orderStatuses: OrderStatus[] = ['pending', 'paid', 'shipped', 'received', 'reviewed', 'canceled']
const milestones: { status: OrderStatus; label: string; detail: string }[] = [
  { status: 'pending', label: '订单已提交', detail: '等待完成演示支付' },
  { status: 'paid', label: '付款成功', detail: '商品正在准备中' },
  { status: 'shipped', label: '已发货', detail: '包裹正在配送途中' },
  { status: 'received', label: '已签收', detail: '感谢体验，欢迎评价' },
  { status: 'reviewed', label: '订单完成', detail: '评价已保存' },
]
function editProfile() { profileDraft.value = { ...props.profile }; editingProfile.value = true }
function saveProfile() {
  if (!profileDraft.value.name.trim()) return
  emit('saveProfile', { name: profileDraft.value.name.trim(), bio: profileDraft.value.bio.trim() })
  editingProfile.value = false
}
function editAddress(a?: Address) {
  addressDraft.value = a ? { ...a } : { id: crypto.randomUUID(), name: '', phone: '', region: '', street: '', isDefault: !props.addresses.length }
}
function saveAddress() {
  if (!addressDraft.value) return
  const a = addressDraft.value
  if (![a.name, a.phone, a.region, a.street].every(v => v.trim())) return
  emit('saveAddress', { ...a, name: a.name.trim(), phone: a.phone.trim(), region: a.region.trim(), street: a.street.trim() })
  addressDraft.value = null
}
function openAddresses(fromCheckout = false) { returnToCheckout.value = fromCheckout; emit('navigate', 'addresses') }
function submitOrder() { if (selectedAddress.value) emit('placeOrder', selectedAddress.value) }
function removeAddress(id: string) { if (window.confirm('确定删除此地址？')) emit('deleteAddress', id) }
function cancelOrder(o: Order) { if (window.confirm('确定取消这笔演示订单吗？')) emit('updateOrder', o.id, 'canceled') }
function statusOf(o: Order): OrderStatus { return o.status || 'pending' }
function stepIndex(o: Order) { return milestones.findIndex(m => m.status === statusOf(o)) }
function productFor(id: number) { return products.find(p => p.id === id) }
function submitReview() {
  if (currentOrder.value) emit('updateOrder', currentOrder.value.id, 'reviewed', undefined, { stars: stars.value, text: reviewText.value.trim() })
}
</script>

<template>
  <main class="workspace">
    <div class="crumb"><button @click="emit('navigate', 'home')">发现首页</button><span>›</span><button @click="emit('navigate', 'account')">会员中心</button><span>›</span><strong>{{ ({ account:'账户概览', orders:'我的订单', addresses:'地址管理', checkout:'确认订单', payment:'演示支付', receipt:'支付结果', order:'订单详情' } as Record<string,string>)[page] || '会员中心' }}</strong></div>

    <template v-if="page === 'account'">
      <section class="member-hero">
        <div class="avatar">{{ profile.name.slice(0, 1) }}</div>
        <div><div class="member-kicker">LEXI MEMBERSHIP</div><h1>你好，{{ profile.name }}</h1><p>{{ profile.bio || '欢迎来到乐享购物' }}</p></div>
        <button class="light-btn" @click="editProfile">编辑资料</button>
      </section>
      <form v-if="editingProfile" class="form-card" @submit.prevent="saveProfile">
        <h2>编辑个人资料</h2><label>昵称<input v-model="profileDraft.name" required maxlength="20" /></label>
        <label>个人签名<input v-model="profileDraft.bio" maxlength="60" /></label>
        <div class="button-row"><button class="primary">保存资料</button><button type="button" class="secondary" @click="editingProfile = false">取消</button></div>
      </form>
      <div class="workspace-heading"><div><div class="kicker">ORDER OVERVIEW</div><h2>订单概览</h2></div><button class="text-link" @click="emit('navigate', 'orders')">全部订单 <ShopIcon name="arrow" :size="17" /></button></div>
      <div class="status-grid">
        <button v-for="s in (['pending','paid','shipped','received'] as OrderStatus[])" :key="s" class="status-tile" @click="filter = s; emit('navigate', 'orders')">
          <span class="status-symbol">{{ ({pending:'¥', paid:'▤', shipped:'◇', received:'☆'} as Record<string,string>)[s] }}</span>
          <strong>{{ statusLabels[s] }}</strong><small>{{ orders.filter(o => statusOf(o) === s).length }} 笔订单</small>
        </button>
      </div>
      <div class="workspace-heading"><div><div class="kicker">YOUR SPACE</div><h2>我的服务</h2></div></div>
      <div class="service-grid">
        <button class="service-card" @click="openAddresses()"><ShopIcon name="home" /><span><strong>地址管理</strong><small>管理收货地址与默认地址</small></span><b>›</b></button>
        <button class="service-card" @click="emit('favorites')"><ShopIcon name="heart" /><span><strong>心愿清单</strong><small>已收藏 {{ favorites.length }} 件好物</small></span><b>›</b></button>
        <button class="service-card" @click="emit('cart')"><ShopIcon name="cart" /><span><strong>购物车</strong><small>继续整理选购清单</small></span><b>›</b></button>
      </div>
      <div class="workspace-heading"><div><div class="kicker">RECENTLY VIEWED</div><h2>最近浏览</h2></div></div>
      <div v-if="recent.length" class="recent-grid">
        <button v-for="p in products.filter(p => recent.includes(p.id)).sort((a,b) => recent.indexOf(a.id)-recent.indexOf(b.id))" :key="p.id" class="recent-card" @click="emit('product', p)">
          <img :src="p.image" :alt="p.name" /><strong>{{ p.name }}</strong><small>¥ {{ p.price }}</small>
        </button>
      </div>
      <div v-else class="blank">浏览商品详情后，最近看过的好物会出现在这里。<button class="text-link" @click="emit('navigate', 'home')">去逛逛 →</button></div>
    </template>

    <template v-else-if="page === 'orders'">
      <div class="workspace-heading"><div><div class="kicker">ORDER HISTORY</div><h1>我的订单</h1></div></div>
      <div class="order-tabs">
        <button :class="{ active: filter === 'all' }" @click="filter = 'all'">全部订单</button>
        <button v-for="s in orderStatuses" :key="s" :class="{ active: filter === s }" @click="filter = s">{{ statusLabels[s] }}</button>
      </div>
      <div v-if="!filteredOrders.length" class="blank">这里还没有订单。<button class="text-link" @click="emit('navigate', 'home')">去发现好物 →</button></div>
      <article v-for="o in filteredOrders" :key="o.id" class="order-card">
        <div class="order-meta"><span>{{ o.date }}</span><span class="pill">{{ statusLabels[statusOf(o)] }}</span></div>
        <div v-for="item in o.items" :key="item.id" class="order-product">
          <img :src="productFor(item.id)?.image" :alt="productFor(item.id)?.name" />
          <div><strong>{{ productFor(item.id)?.name || '商品' }}</strong><small>数量 × {{ item.quantity }}</small></div>
          <b>¥ {{ productFor(item.id)?.price }}</b>
        </div>
        <div class="order-bottom"><strong>合计 ¥ {{ o.total }}</strong><div class="button-row">
          <button class="secondary" @click="emit('navigate', 'order/' + o.id)">订单详情</button>
          <button v-if="statusOf(o) === 'pending'" class="secondary" @click="cancelOrder(o)">取消订单</button>
          <button v-if="statusOf(o) === 'pending'" class="primary" @click="emit('navigate', 'payment/' + o.id)">去付款</button>
          <button v-else-if="statusOf(o) === 'reviewed' || statusOf(o) === 'canceled'" class="primary" @click="emit('reorder', o)">再次购买</button>
        </div></div>
      </article>
    </template>

    <template v-else-if="page === 'addresses'">
      <div class="workspace-heading"><div><div class="kicker">ADDRESS BOOK</div><h1>地址管理</h1></div><button class="primary" @click="editAddress()">新增地址</button></div>
      <p class="muted">地址仅保存在当前浏览器。作品集演示建议使用虚构信息。</p>
      <div v-if="addressDraft" class="form-card">
        <h2>{{ props.addresses.some(a => a.id === addressDraft?.id) ? '编辑地址' : '新增地址' }}</h2>
        <form @submit.prevent="saveAddress">
          <div class="form-grid"><label>收货人<input v-model="addressDraft.name" required maxlength="30" /></label><label>联系电话<input v-model="addressDraft.phone" required maxlength="25" /></label></div>
          <label>所在地区<input v-model="addressDraft.region" placeholder="例如 上海市 · 浦东新区" required maxlength="60" /></label>
          <label>详细地址<input v-model="addressDraft.street" required maxlength="120" /></label>
          <label class="check-label"><input v-model="addressDraft.isDefault" type="checkbox" />设为默认地址</label>
          <div class="button-row"><button class="primary">保存地址</button><button type="button" class="secondary" @click="addressDraft = null">取消</button></div>
        </form>
      </div>
      <div v-if="!addresses.length" class="blank">还没有收货地址，请先新增。</div>
      <article v-for="a in addresses" :key="a.id" class="address-card">
        <div class="order-meta"><strong>{{ a.name }} · {{ a.phone }}</strong><span v-if="a.isDefault" class="pill">默认地址</span></div>
        <p>{{ a.region }} {{ a.street }}</p>
        <div class="button-row"><button class="secondary" @click="editAddress(a)">编辑</button><button v-if="!a.isDefault" class="secondary" @click="emit('defaultAddress', a.id)">设为默认</button><button class="secondary" @click="removeAddress(a.id)">删除</button></div>
      </article>
      <button v-if="returnToCheckout" class="text-link" @click="returnToCheckout = false; emit('navigate', 'checkout')">← 返回确认订单</button>
    </template>

    <template v-else-if="page === 'checkout'">
      <div class="workspace-heading"><div><div class="kicker">CHECKOUT</div><h1>确认订单</h1></div><button class="text-link" @click="emit('cart')">返回购物车</button></div>
      <div class="steps"><b>01 确认订单</b><span>→</span><span>02 演示支付</span><span>→</span><span>03 订单完成</span></div>
      <div v-if="!cartItems.length" class="blank">购物车为空。<button class="text-link" @click="emit('navigate', 'home')">去购物 →</button></div>
      <div v-else class="checkout-layout">
        <div>
          <section class="form-card"><div class="order-meta"><h2>收货地址</h2><button class="text-link" @click="openAddresses(true)">管理地址 →</button></div>
            <label v-for="a in addresses" :key="a.id" class="address-choice"><input v-model="chosenAddress" type="radio" :value="a.id" /><span><strong>{{ a.name }} · {{ a.phone }}</strong><small>{{ a.region }} {{ a.street }}</small></span><span v-if="a.isDefault" class="pill">默认</span></label>
            <p v-if="!addresses.length" class="muted">请先添加地址。</p>
          </section>
          <section class="form-card"><h2>商品清单</h2>
            <div v-for="p in cartItems" :key="p.id" class="order-product"><img :src="p.image" :alt="p.name" /><div><strong>{{ p.name }}</strong><small>数量 × {{ cart[p.id] }}</small></div><b>¥ {{ p.price * (cart[p.id] || 0) }}</b></div>
          </section>
        </div>
        <aside class="form-card summary"><h2>订单摘要</h2><p><span>商品金额</span><b>¥ {{ total }}</b></p><p><span>运费（演示）</span><b>¥ 0</b></p><hr /><p><strong>应付金额</strong><strong class="amount">¥ {{ total }}</strong></p>
          <button class="primary" :disabled="!selectedAddress || busy" @click="submitOrder">{{ busy ? '提交中…' : '提交演示订单' }}</button><small>提交后进入模拟支付页面。</small>
        </aside>
      </div>
    </template>

    <template v-else-if="page === 'payment' && currentOrder">
      <div class="workspace-heading"><div><div class="kicker">DEMO PAYMENT</div><h1>演示支付</h1></div></div>
      <div class="form-card payment-card">
        <div class="payment-total"><span>订单应付金额</span><strong>¥ {{ currentOrder.total }}</strong><small>订单 {{ currentOrder.id }}</small></div>
        <template v-if="statusOf(currentOrder) === 'pending'">
          <h2>选择支付方式</h2>
          <label v-for="m in (['支付宝演示','微信支付演示'] as PaymentMethod[])" :key="m" class="address-choice"><input v-model="method" type="radio" :value="m" /><strong>{{ m }}</strong></label>
          <p class="muted">此流程仅模拟支付结果，不会跳转支付平台或扣款。</p>
          <div class="button-row"><button class="primary" :disabled="busy" @click="emit('updateOrder', currentOrder.id, 'paid', method)">{{ busy ? '处理中…' : '确认模拟支付' }}</button><button class="secondary" @click="emit('navigate', 'orders')">稍后支付</button></div>
        </template>
        <button v-else class="primary" @click="emit('navigate', 'order/' + currentOrder.id)">查看订单详情</button>
      </div>
    </template>

    <template v-else-if="page === 'receipt' && currentOrder">
      <section class="form-card payment-card receipt-card">
        <div class="receipt-mark">✓</div><div class="kicker">PAYMENT COMPLETE</div>
        <h1>模拟支付成功</h1><p class="muted">演示订单已更新，您可以继续查看订单进度。</p>
        <div class="payment-total"><span>订单金额</span><strong>¥ {{ currentOrder.total }}</strong><small>{{ currentOrder.method || '演示支付' }} · {{ currentOrder.id }}</small></div>
        <div class="button-row"><button class="primary" @click="emit('navigate', 'order/' + currentOrder.id)">查看订单详情</button><button class="secondary" @click="emit('navigate', 'home')">继续逛逛</button></div>
      </section>
    </template>

    <template v-else-if="page === 'order' && currentOrder">
      <div class="workspace-heading"><div><div class="kicker">ORDER DETAILS</div><h1>订单详情</h1></div><button class="text-link" @click="emit('navigate', 'orders')">返回订单 →</button></div>
      <section class="form-card">
        <div class="order-meta"><h2>{{ statusLabels[statusOf(currentOrder)] }}</h2><span class="pill">演示订单</span></div>
        <p class="muted">{{ currentOrder.date }} · {{ currentOrder.id }}</p>
        <div v-if="statusOf(currentOrder) !== 'canceled'" class="timeline">
          <div v-for="(m, i) in milestones" :key="m.status" :class="{ reached: i <= stepIndex(currentOrder) }"><i></i><strong>{{ m.label }}</strong><small>{{ m.detail }}</small></div>
        </div>
        <div class="button-row">
          <button v-if="statusOf(currentOrder) === 'pending'" class="primary" @click="emit('navigate', 'payment/' + currentOrder.id)">去付款</button>
          <button v-if="statusOf(currentOrder) === 'pending'" class="secondary" :disabled="busy" @click="cancelOrder(currentOrder)">取消订单</button>
          <button v-if="statusOf(currentOrder) === 'paid'" class="primary" :disabled="busy" @click="emit('updateOrder', currentOrder.id, 'shipped')">模拟发货</button>
          <button v-if="statusOf(currentOrder) === 'shipped'" class="primary" :disabled="busy" @click="emit('updateOrder', currentOrder.id, 'received')">确认收货</button>
          <button class="secondary" @click="emit('reorder', currentOrder)">再次购买</button>
        </div>
      </section>
      <section class="form-card"><h2>商品与配送</h2>
        <div v-for="item in currentOrder.items" :key="item.id" class="order-product">
          <img :src="productFor(item.id)?.image" :alt="productFor(item.id)?.name" /><div><strong>{{ productFor(item.id)?.name }}</strong><small>数量 × {{ item.quantity }}</small></div><b>¥ {{ (productFor(item.id)?.price || 0) * item.quantity }}</b>
        </div>
        <p v-if="currentOrder.address" class="muted">收货地址 · {{ currentOrder.address.name }} {{ currentOrder.address.region }} {{ currentOrder.address.street }}</p>
        <p v-if="currentOrder.method" class="muted">支付方式 · {{ currentOrder.method }}</p>
        <strong class="amount">合计 ¥ {{ currentOrder.total }}</strong>
      </section>
      <section v-if="statusOf(currentOrder) === 'received'" class="form-card"><h2>分享购物体验</h2>
        <form @submit.prevent="submitReview"><div class="stars"><button v-for="n in 5" :key="n" type="button" :aria-label="n + ' 星'" :class="{ selected: n <= stars }" @click="stars = n">★</button></div>
          <label>评价内容<textarea v-model="reviewText" maxlength="500" placeholder="说说这次购物体验" required /></label>
          <button class="primary" :disabled="busy">提交评价</button>
        </form>
      </section>
      <section v-if="currentOrder.review" class="form-card"><h2>我的评价</h2><p>★ {{ currentOrder.review.stars }} / 5</p><p>{{ currentOrder.review.text }}</p></section>
    </template>
    <div v-else class="blank">页面或订单不存在。<button class="text-link" @click="emit('navigate', 'account')">返回会员中心 →</button></div>
  </main>
</template>

<style scoped>
.workspace{max-width:1220px;margin:auto;padding:24px 5% 70px;min-height:70vh}.crumb,.workspace-heading,.order-meta,.order-bottom,.button-row,.steps,.summary p{display:flex;align-items:center;gap:12px}.crumb{font-size:13px;color:#718074;margin-bottom:24px;flex-wrap:wrap}.crumb button{padding:0;color:#56715e}.workspace-heading,.order-meta,.order-bottom,.summary p{justify-content:space-between}.workspace-heading{margin:30px 0 16px}.workspace h1{font-size:clamp(29px,4vw,46px);letter-spacing:-.05em;margin:0}.workspace h2{font-size:25px}.member-hero{display:flex;align-items:center;gap:20px;padding:32px;border-radius:24px;color:white;background:linear-gradient(115deg,#244b3c,#45735a 65%,#78937a);position:relative;overflow:hidden}.member-hero:after{content:"";position:absolute;width:230px;height:230px;border:32px solid #ffffff13;border-radius:50%;right:12%;top:-110px;pointer-events:none}.avatar{width:70px;height:70px;display:grid;place-items:center;background:#ffffff30;border:1px solid #ffffff55;border-radius:24px;font-size:32px;font-weight:800;flex-shrink:0}.member-kicker{font-size:11px;letter-spacing:2px;color:#d7e4d7;font-weight:700}.member-hero p{margin:6px 0 0;color:#e0ebdf}.light-btn{margin-left:auto;background:#fff;color:#244b3c;border-radius:24px;padding:10px 17px;z-index:1}.status-grid,.service-grid,.recent-grid{display:grid;gap:14px}.status-grid{grid-template-columns:repeat(4,1fr)}.status-tile,.service-card,.form-card,.order-card,.address-card,.recent-card{background:white;border:1px solid #e1e5dc;border-radius:18px}.status-tile{display:grid;text-align:left;gap:6px;padding:20px}.status-symbol{width:40px;height:40px;display:grid;place-items:center;border-radius:13px;background:#e4ede2;color:#315842;font-size:24px;margin-bottom:5px}.status-tile small,.service-card small,.recent-card small,.order-product small,.address-choice small,.timeline small,.summary small,.payment-total small{display:block;color:#69776b;font-size:13px}.service-grid{grid-template-columns:repeat(3,1fr)}.service-card{display:flex;align-items:center;gap:13px;padding:18px;text-align:left;color:#315842}.service-card b{margin-left:auto}.service-card small{margin-top:5px}.recent-grid{grid-template-columns:repeat(4,1fr)}.recent-card{padding:10px;text-align:left;overflow:hidden}.recent-card img{width:100%;aspect-ratio:1.5;object-fit:cover;border-radius:12px}.recent-card strong,.recent-card small{display:block;margin:5px}.blank{background:#fff;border:1px dashed #cbd3c8;padding:30px;border-radius:18px;color:#69776b;display:flex;gap:14px;align-items:center;flex-wrap:wrap}.order-tabs,.button-row,.steps,.stars{display:flex;gap:9px;flex-wrap:wrap}.order-tabs{margin:18px 0}.order-tabs button,.steps{border-radius:24px;padding:10px 16px;background:#fff;border:1px solid #dce1d7}.order-tabs .active{background:#294f3e;color:#fff}.order-card,.address-card,.form-card{padding:22px;margin:14px 0}.order-meta{flex-wrap:wrap}.pill{background:#e5eee3;color:#315842;font-size:12px;font-weight:700;border-radius:20px;padding:5px 11px}.order-product{display:flex;gap:15px;align-items:center;padding:14px 0;border-bottom:1px solid #edf0e9}.order-product img{width:88px;height:68px;object-fit:cover;border-radius:10px}.order-product b{margin-left:auto}.order-product small{margin-top:5px}.order-bottom{padding-top:16px;flex-wrap:wrap}.form-card h2{margin-bottom:14px}.form-card label:not(.address-choice):not(.check-label){display:grid;gap:6px;margin:12px 0;font-size:14px;font-weight:650}.form-card input:not([type=radio]):not([type=checkbox]),textarea{width:100%;border:1px solid #d5ddd1;border-radius:10px;padding:11px;background:#fafbf8;color:#26392c;font:inherit}.form-grid,.checkout-layout{display:grid;gap:16px}.form-grid{grid-template-columns:1fr 1fr}.check-label,.address-choice{display:flex;align-items:center;gap:10px;margin:12px 0}.address-choice{padding:13px;border:1px solid #dce3d8;border-radius:12px;cursor:pointer;flex-wrap:wrap}.address-choice input,.check-label input{accent-color:#244b3c}.address-choice small{margin-top:4px}.muted{color:#69776b;line-height:1.65;font-size:14px}.steps{display:flex;color:#647468;justify-content:flex-start;padding:14px 18px}.steps b{color:#244b3c}.checkout-layout{grid-template-columns:minmax(0,2fr) minmax(240px,1fr);align-items:start}.summary{position:sticky;top:15px}.summary p{margin:16px 0}.summary .primary{width:100%;margin:8px 0}.amount{color:#9d4828;font-size:24px}.payment-card{max-width:640px}.receipt-card{margin:24px auto}.receipt-mark{width:56px;height:56px;display:grid;place-items:center;border-radius:20px;background:#e1ede0;color:#315842;font-size:32px;margin-bottom:18px}.payment-total{display:grid;gap:6px;border-radius:16px;background:#e8eee5;padding:20px;margin-bottom:20px}.payment-total strong{font-size:38px;color:#244b3c}.timeline{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:24px 0}.timeline div{border-top:3px solid #dce1d8;padding:12px 0;color:#7a857b}.timeline .reached{border-color:#47745a;color:#244b3c}.timeline i{display:block;width:10px;height:10px;border-radius:50%;background:currentColor;margin-bottom:8px}.timeline small{margin-top:5px}.stars button{font-size:28px;color:#a7ada4}.stars .selected{color:#a85c29}button:disabled{opacity:.55;cursor:not-allowed}.status-tile:hover,.service-card:hover,.recent-card:hover{border-color:#8da68e}
@media(max-width:760px){.workspace{padding:16px 4% 45px}.member-hero{padding:20px;gap:12px;flex-wrap:wrap}.avatar{width:48px;height:48px;border-radius:15px}.status-grid,.recent-grid{grid-template-columns:repeat(2,1fr)}.service-grid,.checkout-layout{grid-template-columns:1fr}.summary{position:static}.timeline{grid-template-columns:1fr}.timeline div{border-top:0;border-left:3px solid #dce1d8;padding:5px 12px}.timeline .reached{border-color:#47745a}.form-grid{grid-template-columns:1fr}.order-product img{width:65px;height:55px}}
</style>
