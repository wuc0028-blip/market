<script setup lang="ts">
import { ref, computed } from 'vue'
import { guides } from './shoppingContent'
import type { Product } from './catalog'
import SceneBundle from './SceneBundle.vue'
import ShopIcon from './ShopIcon.vue'
const emit = defineEmits<{ add: [ids: number[]]; product: [product: Product]; guide: [id: string] }>()
const index = ref(0)
const guide = computed(() => guides[index.value]!)
</script>
<template>
  <section class="scene-showcase content-section">
    <div class="content-heading"><div><div class="content-kicker">CURATED PAIRINGS</div><h2>场景搭配清单</h2><p>从一件好物出发，按需组合适合自己的清单。</p></div>
      <button class="content-link" @click="emit('guide', guide.id)">阅读选购指南 <ShopIcon name="arrow" :size="17" /></button>
    </div>
    <div class="guide-filters" aria-label="搭配场景"><button v-for="(g, i) in guides" :key="g.id" :class="{ chosen: index === i }" @click="index = i">{{ g.label }}</button></div>
    <p class="section-description">{{ guide.summary }}</p>
    <SceneBundle :guide="guide" @add="emit('add', $event)" @product="emit('product', $event)" />
  </section>
</template>
