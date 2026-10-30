import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { createLowPolyBackground } from '../utils/background'
import { loadImage } from '../utils/image'

const MIN_SCALE = 0.5
const MAX_SCALE = 5
const WHEEL_SENSITIVITY = 0.001

export function useCalendarImage(container, props, reportError) {
  const fileInput = ref(null)
  const customImage = ref(null)
  const backgroundImage = ref(null)
  const scale = ref(1)
  const position = ref({ x: 0, y: 0 })
  const isDragging = ref(false)
  const pending = new Set()
  let dragStart = { x: 0, y: 0 }
  let dragScale = 1
  let disposed = false
  let uploadRevision = 0
  let backgroundRevision = 0
  let reader

  function track(task) {
    pending.add(task)
    task.finally(() => pending.delete(task))
    return task
  }

  function resetTransform() {
    scale.value = 1
    position.value = { x: 0, y: 0 }
  }

  function refreshBackground() {
    const revision = ++backgroundRevision
    return track((async () => {
      await nextTick()
      if (disposed || revision !== backgroundRevision) return
      backgroundImage.value = null
      if (props.bgMode !== 'crystallized' || !customImage.value || !container.value) return
      try {
        const image = await loadImage(customImage.value)
        if (disposed || revision !== backgroundRevision) return
        const { clientWidth, clientHeight } = container.value
        backgroundImage.value = createLowPolyBackground(image, clientWidth, clientHeight)
      } catch (error) {
        if (!disposed && revision === backgroundRevision) reportError(error.message)
      }
    })())
  }

  function handleImageUpload(event) {
    const input = event.target
    const file = input.files?.[0]
    input.value = ''
    if (!file) return
    const revision = ++uploadRevision
    reader?.abort()
    if (!file.type.startsWith('image/')) {
      reportError('请选择图片文件')
      return
    }
    return track((async () => {
      try {
        const source = await new Promise((resolve, reject) => {
          reader = new FileReader()
          reader.onload = () => resolve(reader.result)
          reader.onerror = () => reject(new Error('图片读取失败，请重新选择'))
          reader.onabort = () => reject(new Error('图片读取已取消'))
          reader.readAsDataURL(file)
        })
        await loadImage(source)
        if (disposed || revision !== uploadRevision) return
        customImage.value = source
        resetTransform()
        await refreshBackground()
      } catch (error) {
        if (!disposed && revision === uploadRevision) reportError(error.message)
      }
    })())
  }

  function point(event) {
    return event.touches?.[0] ?? event
  }

  function onDrag(event) {
    if (!isDragging.value) return
    if (event.cancelable) event.preventDefault()
    const { clientX, clientY } = point(event)
    position.value = { x: clientX / dragScale - dragStart.x, y: clientY / dragScale - dragStart.y }
  }

  function stopDrag() {
    isDragging.value = false
    window.removeEventListener('mousemove', onDrag)
    window.removeEventListener('mouseup', stopDrag)
    window.removeEventListener('touchmove', onDrag)
    window.removeEventListener('touchend', stopDrag)
    window.removeEventListener('touchcancel', stopDrag)
    window.removeEventListener('blur', stopDrag)
  }

  function startDrag(event) {
    if (!customImage.value || event.target.closest?.('button') || (event.button != null && event.button !== 0)) return
    stopDrag()
    isDragging.value = true
    const node = container.value
    dragScale = node?.offsetWidth ? node.getBoundingClientRect().width / node.offsetWidth : 1
    if (!dragScale) dragScale = 1
    const { clientX, clientY } = point(event)
    dragStart = { x: clientX / dragScale - position.value.x, y: clientY / dragScale - position.value.y }
    window.addEventListener('mousemove', onDrag)
    window.addEventListener('mouseup', stopDrag)
    window.addEventListener('touchmove', onDrag, { passive: false })
    window.addEventListener('touchend', stopDrag)
    window.addEventListener('touchcancel', stopDrag)
    window.addEventListener('blur', stopDrag)
  }

  function handleWheel(event) {
    if (customImage.value) scale.value = Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale.value - event.deltaY * WHEEL_SENSITIVITY))
  }

  async function waitUntilReady() {
    while (pending.size) await Promise.all([...pending])
    await nextTick()
  }

  onMounted(refreshBackground)
  watch([() => props.bgMode, () => props.bgColor], refreshBackground)
  onBeforeUnmount(() => {
    disposed = true
    reader?.abort()
    stopDrag()
  })

  return {
    fileInput, customImage, backgroundImage, scale, position, isDragging,
    triggerFileInput: () => fileInput.value?.click(), handleImageUpload,
    handleWheel, startDrag, resetTransform, waitUntilReady
  }
}
