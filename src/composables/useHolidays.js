import { computed, ref, watch } from 'vue'
import { createHolidayLoader } from '../utils/holidays'

export function useHolidays(date, load = createHolidayLoader()) {
  const data = ref(null)
  const status = ref('loading')
  const error = ref('')
  const year = computed(() => date.value.getFullYear())
  let revision = 0

  async function reload() {
    const requestRevision = ++revision
    const requestYear = year.value
    data.value = null
    error.value = ''
    status.value = 'loading'
    try {
      const result = await load(requestYear)
      if (requestRevision !== revision) return
      data.value = result
      status.value = result ? 'ready' : 'missing'
    } catch (cause) {
      if (requestRevision !== revision) return
      error.value = cause instanceof Error ? cause.message : '节假日数据加载失败'
      status.value = 'error'
    }
  }

  watch(year, (_, __, onCleanup) => {
    reload()
    onCleanup(() => { revision++ })
  }, { immediate: true, flush: 'sync' })

  return { data, status, error, year, reload }
}
