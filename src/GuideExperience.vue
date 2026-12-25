<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { guides, type Guide } from './shoppingContent'
import { type Product } from './catalog'
import SceneBundle from './SceneBundle.vue'
import ShopIcon from './ShopIcon.vue'
const props = defineProps<{ guide?: Guide }>()
const emit = defineEmits<{
  navigate: [path: string]; product: [product: Product]; add: [ids: number[]]; assistant: []
}>()
const filter = ref('全部')
const labels = ['全部', ...guides.map(g => g.label)]
const filtered = computed(() => filter.value === '全部' ? guides : guides.filter(g => g.label === filter.value))
watch(() => props.guide?.id, () => { filter.value = '全部' })
function image(path: string) { return import.meta.env.BASE_URL + path }
function jump(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
}
</script>

<template>
  <main class="guide-experience">
    <div v-if="!guide" class="library content-section">
      <div class="content-kicker">LEXI EDIT</div><h1>生活选购指南</h1>
      <p class="library-intro">围绕真实使用场景整理的购物笔记。先读选购重点，再按自己的需求搭配。</p>
      <div class="guide-filters" aria-label="指南分类"><button v-for="l in labels" :key="l" :class="{ chosen: filter === l }" @click="filter = l">{{ l }}</button></div>
      <div class="library-grid">
        <button v-for="g in filtered" :key="g.id" class="guide-card" @click="emit('navigate', 'guide/' + g.id)">
          <div class="guide-cover"><img :src="image(g.image)" :alt="g.label + '场景配图'" loading="lazy" /></div>
          <div class="guide-card-copy"><small>{{ g.label }} · {{ g.minutes }} 分钟阅读</small><strong>{{ g.title }}</strong><p>{{ g.summary }}</p><span>阅读指南 →</span></div>
        </button>
      </div>
    </div>
    <template v-else>
      <div class="article-breadcrumb content-section"><button @click="emit('navigate', 'home')">发现</button><span>›</span><button @click="emit('navigate', 'guides')">生活选购指南</button><span>›</span><strong>{{ guide.label }}</strong></div>
      <section class="article-hero">
        <img :src="image(guide.image)" :alt="guide.label + '场景配图'" />
        <div><div class="article-kicker">LEXI EDIT · {{ guide.label }}</div><h1>{{ guide.title }}</h1><p>{{ guide.summary }}</p><small>{{ guide.minutes }} 分钟阅读</small></div>
      </section>
      <nav class="article-nav" aria-label="指南页内导航">
        <button @click="jump('article-intro')">导读</button><button @click="jump('article-tips')">选购重点</button><button @click="jump('article-picks')">搭配清单</button>
      </nav>
      <article class="article-body">
        <section id="article-intro"><div class="content-kicker">INTRODUCTION</div><h2>先从使用场景出发</h2><p v-for="p in guide.paragraphs" :key="p">{{ p }}</p></section>
        <section id="article-tips"><div class="content-kicker">BUYING NOTES</div><h2>选购时留意这些细节</h2>
          <div class="article-tip" v-for="(tip, i) in guide.tips" :key="tip.title"><span>0{{ i + 1 }}</span><div><h3>{{ tip.title }}</h3><p>{{ tip.text }}</p></div></div>
        </section>
      </article>
      <section id="article-picks" class="article-picks content-section">
        <div class="content-kicker">CURATED PICKS</div><h2>按需搭配清单</h2><p class="section-description">根据指南中的需求挑选，取消勾选不需要的商品即可。</p>
        <SceneBundle :guide="guide" @add="emit('add', $event)" @product="emit('product', $event)" />
      </section>
      <section class="next-guides content-section">
        <div class="content-heading"><div><div class="content-kicker">MORE STORIES</div><h2>继续阅读</h2></div><button class="content-link" @click="emit('navigate', 'guides')">全部指南 <ShopIcon name="arrow" :size="17" /></button></div>
        <div class="library-grid"><button v-for="g in guides.filter(x => x.id !== guide?.id).slice(0, 3)" :key="g.id" class="guide-card" @click="emit('navigate', 'guide/' + g.id)">
          <div class="guide-cover"><img :src="image(g.image)" :alt="g.label + '场景配图'" loading="lazy" /></div>
          <div class="guide-card-copy"><small>{{ g.label }} · {{ g.minutes }} 分钟阅读</small><strong>{{ g.title }}</strong><span>阅读指南 →</span></div>
        </button></div>
      </section>
    </template>
    <div class="guide-assistant content-section"><div><div class="content-kicker">SHOPPING ASSISTANT</div><h2>还在寻找合适的好物？</h2><p>告诉灵感助手你的品类和预算，查看对应的商品。</p></div>
      <button class="primary" @click="emit('assistant')">打开灵感助手</button></div>
  </main>
</template>
