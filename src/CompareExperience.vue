<script setup lang="ts">
import { computed, ref } from 'vue'
import { products, type Product } from './catalog'
import { productEditorial } from './shoppingContent'
const props = defineProps<{ selected: number[] }>()
const emit = defineEmits<{ home: []; toggle: [id: number]; product: [product: Product]; add: [id: number] }>()
const chosen = computed(() => props.selected.flatMap(id => {
  const p = products.find(x => x.id === id)
  return p ? [p] : []
}))
const term = ref('')
const available = computed(() => products.filter(p => !props.selected.includes(p.id) && (p.name + p.category).includes(term.value.trim())))
const dimensions = ['参考价格', '所属分类', '主要特点', '适合场景', '选购提醒']
function value(p: Product, index: number) {
  const editorial = productEditorial[p.id]
  return [`¥ ${p.price}`, p.category, p.description, editorial?.fit || '', editorial?.consideration || ''][index]
}
</script>
<template>
  <main class="compare-page content-section">
    <div class="article-breadcrumb"><button @click="emit('home')">发现</button><span>›</span><strong>商品对比</strong></div>
    <div class="content-kicker">SIDE BY SIDE</div><h1>商品对比</h1>
    <p class="section-description">最多选择 3 件商品，横向查看价格、使用场景与选购提醒。</p>
    <div v-if="chosen.length" class="compare-table-wrap">
      <table class="compare-table">
        <thead><tr><th scope="col">对比项目</th><th v-for="p in chosen" :key="p.id" scope="col">
          <button class="compare-product" @click="emit('product', p)"><img :src="p.image" :alt="p.name" /><strong>{{ p.name }}</strong></button>
          <button class="content-link" @click="emit('toggle', p.id)">移出对比</button>
        </th></tr></thead>
        <tbody><tr v-for="(d, i) in dimensions" :key="d"><th scope="row">{{ d }}</th><td v-for="p in chosen" :key="p.id">{{ value(p, i) }}</td></tr>
          <tr><th scope="row">操作</th><td v-for="p in chosen" :key="p.id"><button class="primary" @click="emit('add', p.id)">加入购物车</button></td></tr>
        </tbody>
      </table>
    </div>
    <div v-else class="compare-empty">还没有选择商品。可以从下方添加，或返回商城浏览。</div>
    <section class="compare-picker"><h2>选择对比商品</h2><p>已选 {{ chosen.length }} / 3 件</p>
      <input v-model="term" aria-label="筛选对比商品" placeholder="按商品名称或分类筛选" />
      <div class="picker-grid"><button v-for="p in available" :key="p.id" :disabled="chosen.length >= 3" @click="emit('toggle', p.id)">
        <img :src="p.image" :alt="p.name" loading="lazy" /><span>{{ p.name }}<small>¥ {{ p.price }} · 添加 +</small></span>
      </button></div>
      <p v-if="!available.length">没有匹配的商品。</p>
    </section>
  </main>
</template>
