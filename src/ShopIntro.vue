<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
const emit = defineEmits<{ done: [] }>()
let fallback: ReturnType<typeof setTimeout>
function finish() { emit('done') }
function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape') { event.preventDefault(); finish() }
}
onMounted(() => {
  window.addEventListener('keydown', onKey)
  fallback = setTimeout(finish, 2300)
})
onUnmounted(() => {
  window.removeEventListener('keydown', onKey)
  clearTimeout(fallback)
})
</script>

<template>
  <div class="intro" aria-label="乐享购物开场动画">
    <div class="intro-panel left" aria-hidden="true"></div>
    <div class="intro-panel right" aria-hidden="true" @animationend.self="finish"></div>
    <svg class="trails" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="intro-trail" x1="0" x2="1">
          <stop offset="0" stop-color="#a9d5b0" stop-opacity="0" />
          <stop offset=".48" stop-color="#bce9bf" stop-opacity=".8" />
          <stop offset=".7" stop-color="#f3d294" stop-opacity=".7" />
          <stop offset="1" stop-color="#f3d294" stop-opacity="0" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#intro-trail)" stroke-linecap="round">
        <path class="trail t1" pathLength="1" d="M-180 610 C180 680 340 235 710 420 S1190 670 1620 260" />
        <path class="trail t2" pathLength="1" d="M-160 640 C200 710 350 270 710 445 S1200 700 1610 295" />
        <path class="trail t3" pathLength="1" d="M-140 675 C220 740 360 305 710 475 S1210 730 1600 330" />
        <path class="trail t4" pathLength="1" d="M-150 715 C210 780 365 345 710 510 S1210 760 1600 370" />
      </g>
    </svg>
    <div class="intro-center" aria-hidden="true">
      <div class="emblem">
        <svg viewBox="0 0 120 120" class="rings">
          <circle cx="60" cy="60" r="57" fill="none" stroke="currentColor" stroke-width=".8" stroke-dasharray="2 7" />
          <circle cx="60" cy="60" r="48" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="44 12 8 12" />
        </svg>
        <svg viewBox="0 0 48 48" class="mark">
          <g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
            <path pathLength="1" d="M12 17h24l2 22H10z" />
            <path pathLength="1" d="M18 20v-6a6 6 0 0 1 12 0v6" />
          </g>
        </svg>
      </div>
      <div class="intro-name">乐享购物</div>
      <div class="intro-sub">LEXI MARKET</div>
    </div>
    <button class="skip" @click="finish">跳过开场 <span aria-hidden="true">↗</span></button>
  </div>
</template>

<style scoped>
.intro{position:fixed;inset:0;z-index:100;overflow:hidden;isolation:isolate;color:#e9f3df;background:transparent}
.intro-panel{position:absolute;top:0;bottom:0;width:52%;background-color:#163d30;background-image:radial-gradient(ellipse at 50% 48%,#497659 0%,#244d39 32%,#15372b 72%,#102d23 100%);will-change:transform}
.intro-panel:after{content:"";position:absolute;inset:0;opacity:.19;background-image:linear-gradient(#bce5bf24 1px,transparent 1px),linear-gradient(90deg,#bce5bf24 1px,transparent 1px);background-size:52px 52px}
.left{left:0;clip-path:polygon(0 0,100% 0,96% 100%,0 100%);background-position:left center;animation:open-left 2s cubic-bezier(.72,0,.18,1) both}
.right{right:0;clip-path:polygon(4% 0,100% 0,100% 100%,0 100%);background-position:right center;animation:open-right 2s cubic-bezier(.72,0,.18,1) both}
.trails{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;animation:trails-out 2s ease both}
.trail{stroke-width:1.3;stroke-dasharray:1;stroke-dashoffset:1;animation:draw-trail 1.15s .12s cubic-bezier(.2,.7,.25,1) forwards}
.t2{animation-delay:.18s;opacity:.7}.t3{animation-delay:.24s;opacity:.5}.t4{animation-delay:.3s;opacity:.35}
.intro-center{position:absolute;left:50%;top:50%;display:flex;flex-direction:column;align-items:center;white-space:nowrap;animation:center-reveal 2s cubic-bezier(.22,.7,.2,1) both;transform:translate(-50%,-50%);pointer-events:none}
.emblem{position:relative;width:clamp(90px,15vw,142px);height:clamp(90px,15vw,142px);display:grid;place-items:center;color:#e4efcf;filter:drop-shadow(0 0 16px #bce9bf50)}
.rings{position:absolute;inset:0;width:100%;height:100%;animation:ring-turn 2s ease-out both;color:#bed8a9;opacity:.8}
.mark{width:48%;height:48%;color:#f3f2d8}
.mark path{stroke-dasharray:1;stroke-dashoffset:1;animation:draw-mark .65s .06s ease-out forwards}
.mark path+path{animation-delay:.2s}
.intro-name{font-size:clamp(30px,5vw,58px);font-weight:800;letter-spacing:.12em;margin-top:15px;line-height:1.2}
.intro-sub{font-size:clamp(10px,1.2vw,14px);letter-spacing:.42em;color:#c7dab9;margin-top:9px;font-weight:650}
.skip{position:absolute;right:max(22px,4vw);bottom:max(22px,4vh);border:1px solid #cfe2c666;border-radius:30px;padding:9px 15px;color:#edf3e6;background:#173e30aa;font-size:13px;z-index:2}
.skip:hover{background:#41664e}.skip:focus-visible{outline:2px solid #f2d598;outline-offset:3px}
@keyframes open-left{0%,62%{transform:translateX(0)}100%{transform:translateX(-108%)}}
@keyframes open-right{0%,62%{transform:translateX(0)}100%{transform:translateX(108%)}}
@keyframes trails-out{0%,58%{opacity:1}76%,100%{opacity:0}}
@keyframes draw-trail{to{stroke-dashoffset:0}}
@keyframes draw-mark{to{stroke-dashoffset:0}}
@keyframes ring-turn{from{transform:rotate(-28deg) scale(.8);opacity:0}35%{opacity:.8}to{transform:rotate(18deg) scale(1)}}
@keyframes center-reveal{
  0%{opacity:0;transform:translate(-50%,-46%) scale(.92)}
  25%,56%{opacity:1;transform:translate(-50%,-50%) scale(1)}
  78%,100%{opacity:0;transform:translate(-50%,-50%) scale(1.08)}
}
@media(prefers-reduced-motion:reduce){.intro{display:none}}
</style>
