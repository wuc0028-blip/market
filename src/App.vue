<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted, nextTick } from 'vue'
import Storefront from './Storefront.vue'
import ShopIntro from './ShopIntro.vue'

const storageKey = 'lexi-intro-seen'
const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
function shouldPlay() {
  if (motion.matches || (window.location.hash && window.location.hash !== '#/home')) return false
  try {
    if (sessionStorage.getItem(storageKey)) return false
    sessionStorage.setItem(storageKey, '1')
  } catch { /* Storage can be unavailable in private browsing. */ }
  return true
}
const intro = ref(shouldPlay())
watch(intro, value => { document.body.style.overflow = value ? 'hidden' : '' }, { immediate: true })
let returnFocus: HTMLElement | null = null
function finish() {
  intro.value = false
  if (returnFocus) {
    const target = returnFocus
    returnFocus = null
    void nextTick(() => target.isConnected && target.focus({ preventScroll: true }))
  }
}
function replay() {
  if (motion.matches) return
  returnFocus = document.querySelector<HTMLElement>('.brand')
  window.scrollTo({ top: 0, behavior: 'instant' })
  intro.value = true
}
function motionChanged() { if (motion.matches) finish() }
onMounted(() => motion.addEventListener('change', motionChanged))
onUnmounted(() => {
  motion.removeEventListener('change', motionChanged)
  document.body.style.overflow = ''
})
</script>

<template>
  <Storefront :class="{ 'intro-entering': intro }" :inert="intro" @replay-intro="replay" />
  <ShopIntro v-if="intro" @done="finish" />
</template>

<style>
.intro-entering{animation:storefront-reveal 2s cubic-bezier(.2,.65,.2,1) both;transform-origin:center top}
@keyframes storefront-reveal{0%,55%{transform:scale(1.025);opacity:.88}100%{transform:scale(1);opacity:1}}
@media(prefers-reduced-motion:reduce){.intro-entering{animation:none}.replay-intro{display:none}}
</style>

<style src="./storefront-theme.css"></style>
<style src="./content-experience.css"></style>
<style src="./campaign.css"></style>
