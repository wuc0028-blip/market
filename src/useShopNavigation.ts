import { ref, onMounted, onUnmounted } from 'vue'
export function useShopNavigation() {
  const route = ref(window.location.hash.slice(2) || 'home')
  const sync = () => {
    route.value = window.location.hash.slice(2) || 'home'
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  function go(path = 'home') {
    if (path === 'home') {
      if (window.location.hash) window.location.hash = ''
      else { route.value = 'home'; window.scrollTo({ top: 0, behavior: 'smooth' }) }
    } else if (route.value !== path) window.location.hash = '/' + path
  }
  onMounted(() => window.addEventListener('hashchange', sync))
  onUnmounted(() => window.removeEventListener('hashchange', sync))
  return { route, go }
}
