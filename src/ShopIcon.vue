<script setup lang="ts">
defineProps<{ name: string; size?: number }>()
const paths: Record<string,string> = {
  user:'M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Z M3.5 21a8.5 8.5 0 0 1 17 0',
  bag:'M5 8h14l1 13H4L5 8Z M9 9V6a3 3 0 0 1 6 0v3',
  search:'M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15Z M16 16l5 5',
  heart:'M20.8 8.5c0 4.5-5.8 8.5-8.8 11-3-2.5-8.8-6.5-8.8-11a4.8 4.8 0 0 1 8.8-2.7 4.8 4.8 0 0 1 8.8 2.7Z',
  cart:'M3 4h3l2 12h11l2-9H7 M9 20h.1 M18 20h.1',
  audio:'M4 13v-2a8 8 0 0 1 16 0v2 M4 12h3v7H5a2 2 0 0 1-2-2v-3a2 2 0 0 1 1-2Z M20 12h-3v7h2a2 2 0 0 0 2-2v-3a2 2 0 0 0-1-2Z',
  home:'M3 11l9-8 9 8 M6 10v11h12V10 M10 21v-7h4v7',
  run:'M3 15c4 0 5-5 7-6l4 4 4 2 3 1v4H3v-5Z M11 11l2-3 M14 14l2-3',
  coffee:'M4 8h13v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8Z M17 9h2a3 3 0 0 1 0 6h-2 M8 3v2 M13 3v2',
  grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  arrow:'M4 12h15 M14 7l5 5-5 5',
  close:'M6 6l12 12 M18 6 6 18',
  plus:'M12 5v14 M5 12h14',
  minus:'M5 12h14',
  spark:'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z',
}
</script>
<template><svg :width="size || 22" :height="size || 22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="paths[name] || paths.spark" /></svg></template>
