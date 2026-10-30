import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const FOCUSABLE = 'button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex="0"]'

export function useConfigDrawer(visible, panel, trigger) {
  const isNarrow = ref(window.matchMedia('(max-width: 767px)').matches)
  const isModal = computed(() => visible.value && isNarrow.value)
  let media
  let previousOverflow
  let returnFocus

  function releaseScroll() {
    if (previousOverflow !== undefined) {
      document.body.style.overflow = previousOverflow
      previousOverflow = undefined
    }
  }

  function handleKey(event) {
    if (!visible.value) return
    if (event.key === 'Escape') {
      event.preventDefault()
      visible.value = false
    }
    if (event.key !== 'Tab' || !isModal.value) return
    const items = [...(panel.value?.querySelectorAll(FOCUSABLE) ?? [])]
    const first = items[0]
    const last = items.at(-1)
    if (!first) { event.preventDefault(); return }
    const outside = !panel.value.contains(document.activeElement)
    if (event.shiftKey && (outside || document.activeElement === first)) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && (outside || document.activeElement === last)) {
      event.preventDefault()
      first.focus()
    }
  }

  watch(visible, async value => {
    if (value) returnFocus = document.activeElement
    await nextTick()
    if (value) panel.value?.querySelector(FOCUSABLE)?.focus()
    else (trigger.value ?? returnFocus)?.focus()
  })
  watch(isModal, async value => {
    if (!value) { releaseScroll(); return }
    previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    await nextTick()
    panel.value?.querySelector(FOCUSABLE)?.focus()
  })

  function handleMedia(event) { isNarrow.value = event.matches }
  onMounted(() => {
    media = window.matchMedia('(max-width: 767px)')
    media.addEventListener('change', handleMedia)
    document.addEventListener('keydown', handleKey)
  })
  onBeforeUnmount(() => {
    media?.removeEventListener('change', handleMedia)
    document.removeEventListener('keydown', handleKey)
    releaseScroll()
  })
  return { isNarrow, isModal }
}
