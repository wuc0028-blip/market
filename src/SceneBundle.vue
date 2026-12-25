<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { products, type Product } from './catalog'
import type { Guide } from './shoppingContent'
const props = defineProps<{ guide: Guide }>()
const emit = defineEmits<{ add: [ids: number[]]; product: [product: Product] }>()
const selected = ref<number[]>([])
watch(() => props.guide.id, () => { selected.value = props.guide.picks.map(p => p.id) }, { immediate: true })
const picks = computed(() => props.guide.picks.flatMap(pick => {
  const product = products.find(p => p.id === pick.id)
  return product ? [{ ...pick, product }] : []
}))
const total = computed(() => picks.value.filter(p => selected.value.includes(p.id)).reduce((sum, p) => sum + p.product.price, 0))
function toggle(id: number) {
  selected.value = selected.value.includes(id) ? selected.value.filter(x => x !== id) : [...selected.value, id]
}
</script>

<template>
  <div class="bundle">
    <div class="bundle-grid">
      <article v-for="pick in picks" :key="pick.id" class="bundle-card">
        <div class="bundle-image">
          <button :aria-label="'查看' + pick.product.name" @click="emit('product', pick.product)"><img :src="pick.product.image" :alt="pick.product.name" loading="lazy" /></button>
          <label class="bundle-check"><input type="checkbox" :checked="selected.includes(pick.id)" :aria-label="'选择' + pick.product.name" @change="toggle(pick.id)" /></label>
        </div>
        <div class="bundle-copy"><small>{{ pick.product.category }}</small><button @click="emit('product', pick.product)">{{ pick.product.name }}</button>
          <p>{{ pick.reason }}</p><strong>¥ {{ pick.product.price }}</strong>
        </div>
      </article>
    </div>
    <div class="bundle-total"><span>已选 {{ selected.length }} 件 · <strong>¥ {{ total }}</strong></span>
      <button class="primary" :disabled="!selected.length" @click="emit('add', selected)">加入选中商品</button>
    </div>
  </div>
</template>
