import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

export function calculatePreviewScale(width, height, naturalWidth, naturalHeight) {
  if (width <= 0 || height <= 0 || naturalWidth <= 0 || naturalHeight <= 0) return 1
  return Math.min(1, width / naturalWidth, height / naturalHeight)
}

export function usePreview(viewport, container, layout) {
  const scale = ref(1)
  let observer
  let observedCalendar

  function update() {
    const calendar = container.value?.firstElementChild
    if (!calendar || !viewport.value) return
    scale.value = calculatePreviewScale(viewport.value.clientWidth, viewport.value.clientHeight, calendar.offsetWidth, calendar.offsetHeight)
  }

  async function observeCalendar() {
    await nextTick()
    if (observedCalendar) observer?.unobserve(observedCalendar)
    observedCalendar = container.value?.firstElementChild
    if (observedCalendar) observer?.observe(observedCalendar)
    update()
  }

  onMounted(() => {
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(update)
      observer.observe(viewport.value)
    }
    window.addEventListener('resize', update)
    observeCalendar()
  })
  watch([layout, container], observeCalendar, { flush: 'post' })
  onBeforeUnmount(() => {
    observer?.disconnect()
    window.removeEventListener('resize', update)
  })
  return { previewStyle: computed(() => ({ transform: `scale(${scale.value})`, transformOrigin: 'center center' })) }
}
