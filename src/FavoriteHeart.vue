<script setup lang="ts">
import { ref, watch, onUnmounted } from 'vue'
import ShopIcon from './ShopIcon.vue'
const props = withDefaults(defineProps<{ active: boolean; variant?: 'card' | 'label'; name?: string }>(), { variant: 'label', name: '商品' })
defineEmits<{ toggle: [] }>()
const feedback = ref('')
let timer: ReturnType<typeof setTimeout> | undefined
watch(() => props.active, active => {
  feedback.value = active ? 'saved' : 'removed'
  clearTimeout(timer)
  timer = setTimeout(() => { feedback.value = '' }, 550)
})
onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <button type="button" class="heart-control" :class="[variant, { active, saved: feedback === 'saved', removed: feedback === 'removed' }]"
    :aria-label="(active ? '取消收藏' : '收藏') + name" :aria-pressed="active" @click="$emit('toggle')">
    <span class="heart-visual" aria-hidden="true">
      <span class="heart-ring"></span>
      <ShopIcon name="heart" :size="variant === 'card' ? 21 : 18" />
    </span>
    <span v-if="variant === 'label'">{{ active ? '已收藏' : '收藏' }}</span>
  </button>
</template>

<style scoped>
.heart-control{display:inline-flex;align-items:center;justify-content:center;gap:7px;color:#515154;transition:color .18s,background .18s,box-shadow .18s;isolation:isolate}
.heart-control.card{position:absolute;top:10px;right:10px;z-index:2;width:40px;height:40px;border-radius:50%;background:#fffffff0;box-shadow:0 2px 9px #0002;padding:0}
.heart-control.card:hover{background:#fff;box-shadow:0 3px 12px #0003}
.heart-control.label{border-radius:20px;padding:8px 12px}
.heart-control.active{color:#d52d50}
.heart-control.label.active{color:#d52d50}
.heart-control.active.card{background:#fff0f3}
.heart-control.label.active{background:#fff0f3}
.heart-visual{position:relative;display:grid;place-items:center}
.heart-visual svg{position:relative;z-index:1;transition:fill .15s,stroke .15s;overflow:visible}
.active .heart-visual svg{fill:#ef4161;stroke:#d52d50}
.heart-ring{position:absolute;inset:-5px;border:2px solid #ef4161;border-radius:50%;opacity:0;pointer-events:none}
.saved .heart-visual svg{animation:heart-pop .42s cubic-bezier(.2,.7,.3,1)}
.saved .heart-ring{animation:heart-ripple .5s ease-out}
.removed .heart-visual svg{animation:heart-shrink .25s ease-out}
.heart-control:active .heart-visual{transform:scale(.88)}
@keyframes heart-pop{0%{transform:scale(.8)}45%{transform:scale(1.35)}75%{transform:scale(.94)}100%{transform:scale(1)}}
@keyframes heart-ripple{0%{opacity:.7;transform:scale(.55)}100%{opacity:0;transform:scale(1.8)}}
@keyframes heart-shrink{50%{transform:scale(.8)}}
@media(prefers-reduced-motion:reduce){.heart-control,.heart-visual svg{transition:none}.saved .heart-visual svg,.saved .heart-ring,.removed .heart-visual svg{animation:none}}
</style>
