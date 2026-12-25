<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted } from 'vue'
import { type Category } from './catalog'
import ShopIcon from './ShopIcon.vue'

const emit = defineEmits<{ browse: [category: Category]; product: [id: number] }>()
const campaigns: { label: string; title: string; description: string; image: string; position: string; category: Category; product: number }[] = [
  { label: '居家篇', title: '让日常，慢下来', description: '从柔软座席到温暖灯光，为休憩的时刻挑选恰好的陪伴。', image: 'campaign-interior.jpg', position: 'center 57%', category: '居家生活', product: 19 },
  { label: '桌面篇', title: '留一点空间给专注', description: '用简洁的灯光和桌面好物，整理学习与工作中的每一次切换。', image: 'campaign-studio.jpg', position: 'center 52%', category: '居家生活', product: 10 },
  { label: '咖啡篇', title: '相聚在咖啡时分', description: '从烘焙香气到一杯拿铁，发现属于自己的咖啡日常。', image: 'campaign-coffee.jpg', position: 'center 48%', category: '咖啡日用', product: 23 },
]
const index = ref(0)
const current = computed(() => campaigns[index.value]!)
const root = ref<HTMLElement | null>(null)
const paused = ref(false)
const hovered = ref(false)
const focused = ref(false)
const inView = ref(true)
const visible = ref(true)
const reduced = ref(false)
const running = computed(() => !paused.value && !hovered.value && !focused.value && inView.value && visible.value && !reduced.value)
const duration = 7000
const imageBase = import.meta.env.BASE_URL + 'images/'
let timer: ReturnType<typeof setTimeout> | undefined
let observer: IntersectionObserver | undefined
let motion: MediaQueryList | undefined
let touchX = 0
function select(i: number) { index.value = (i + campaigns.length) % campaigns.length }
function schedule() {
  clearTimeout(timer)
  if (running.value) timer = setTimeout(() => select(index.value + 1), duration)
}
watch([index, running], schedule)
function focusOut(event: FocusEvent) {
  if (!root.value?.contains(event.relatedTarget as Node | null)) focused.value = false
}
function touchEnd(event: TouchEvent) {
  const distance = (event.changedTouches[0]?.clientX || 0) - touchX
  if (Math.abs(distance) > 55) select(index.value + (distance < 0 ? 1 : -1))
}
function visibilityChanged() { visible.value = !document.hidden }
function motionChanged() { reduced.value = !!motion?.matches }
onMounted(() => {
  motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  motionChanged(); visibilityChanged()
  motion.addEventListener('change', motionChanged)
  document.addEventListener('visibilitychange', visibilityChanged)
  if ('IntersectionObserver' in window && root.value) {
    observer = new IntersectionObserver(([entry]) => { inView.value = !!entry?.isIntersecting }, { threshold: .15 })
    observer.observe(root.value)
  }
  schedule()
})
onUnmounted(() => {
  clearTimeout(timer); observer?.disconnect()
  motion?.removeEventListener('change', motionChanged)
  document.removeEventListener('visibilitychange', visibilityChanged)
})
</script>

<template>
  <section ref="root" class="campaign" aria-label="生活精选轮播" aria-roledescription="轮播"
    @mouseenter="hovered = true" @mouseleave="hovered = false" @focusin="focused = true" @focusout="focusOut"
    @keydown.left.prevent="select(index - 1)" @keydown.right.prevent="select(index + 1)"
    @touchstart.passive="touchX = $event.changedTouches[0]?.clientX || 0" @touchend.passive="touchEnd">
    <div class="campaign-stage">
      <Transition name="campaign-image">
        <img :key="current.image" class="campaign-photo" :src="imageBase + current.image"
          :style="{ objectPosition: current.position }" alt="" :fetchpriority="index === 0 ? 'high' : 'auto'" />
      </Transition>
      <div class="campaign-card" :key="current.label">
        <div class="campaign-kicker"><span>LEXI MARKET</span><i></i><span>生活选集</span></div>
        <h1>{{ current.title }}</h1>
        <p>{{ current.description }}</p>
        <div class="campaign-links">
          <button class="campaign-link" @click="emit('browse', current.category)">探索{{ current.category }} <ShopIcon name="arrow" :size="17" /></button>
          <button class="campaign-secondary" @click="emit('product', current.product)">查看精选</button>
        </div>
      </div>
    </div>
    <div class="campaign-controls">
      <div class="campaign-tabs" aria-label="选择生活篇章">
        <button v-for="(item, i) in campaigns" :key="item.label" :class="{ current: index === i }"
          :aria-current="index === i ? 'true' : undefined" @click="select(i)">
          <span class="campaign-tab-line"><i v-if="index === i" :key="index + '-' + running" :class="{ progressing: running }"></i></span>
          <span><small>0{{ i + 1 }}</small> {{ item.label }}</span>
        </button>
      </div>
      <div class="campaign-arrows">
        <button v-if="!reduced" class="campaign-pause" :aria-label="paused ? '播放轮播' : '暂停轮播'" :title="paused ? '播放轮播' : '暂停轮播'" @click="paused = !paused">{{ paused ? '▶' : 'Ⅱ' }}</button>
        <button aria-label="上一张" @click="select(index - 1)">‹</button>
        <button aria-label="下一张" @click="select(index + 1)">›</button>
      </div>
    </div>
  </section>
</template>
