<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { guides, type Guide } from './shoppingContent'
import ShopIcon from './ShopIcon.vue'
const emit = defineEmits<{ guide: [guide: Guide]; library: [] }>()
const rail = ref<HTMLElement | null>(null)
const atStart = ref(true)
const atEnd = ref(false)
let resize: ResizeObserver | undefined
function update() {
  if (!rail.value) return
  atStart.value = rail.value.scrollLeft < 4
  atEnd.value = rail.value.scrollLeft + rail.value.clientWidth >= rail.value.scrollWidth - 4
}
function move(direction: number) {
  const el = rail.value
  if (el) el.scrollBy({ left: direction * el.clientWidth * .85, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
}
function image(path: string) { return import.meta.env.BASE_URL + path }
onMounted(() => {
  update()
  if ('ResizeObserver' in window && rail.value) { resize = new ResizeObserver(update); resize.observe(rail.value) }
})
onUnmounted(() => resize?.disconnect())
</script>

<template>
  <section class="guide-shelf content-section" aria-labelledby="guide-shelf-title">
    <div class="content-heading">
      <div><div class="content-kicker">LEXI EDIT</div><h2 id="guide-shelf-title">从生活场景找灵感</h2><p>选购思路、搭配建议与值得留意的细节。</p></div>
      <div class="rail-controls">
        <button class="round-control" aria-label="上一组指南" :disabled="atStart" @click="move(-1)">‹</button>
        <button class="round-control" aria-label="下一组指南" :disabled="atEnd" @click="move(1)">›</button>
        <button class="content-link" @click="emit('library')">全部指南 <ShopIcon name="arrow" :size="17" /></button>
      </div>
    </div>
    <div ref="rail" class="guide-rail" @scroll.passive="update">
      <button v-for="g in guides" :key="g.id" class="guide-card" @click="emit('guide', g)">
        <div class="guide-cover"><img :src="image(g.image)" :alt="g.label + '场景配图'" loading="lazy" /></div>
        <div class="guide-card-copy"><small>{{ g.label }} · {{ g.minutes }} 分钟阅读</small><strong>{{ g.title }}</strong><p>{{ g.summary }}</p><span>阅读指南 <ShopIcon name="arrow" :size="16" /></span></div>
      </button>
    </div>
  </section>
</template>
