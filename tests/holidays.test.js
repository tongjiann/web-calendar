import { describe, expect, it, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { defineComponent, ref } from 'vue'
import data2025 from '../public/2025.json'
import data2026 from '../public/2026.json'
import { createHolidayLoader } from '../src/utils/holidays'
import { useHolidays } from '../src/composables/useHolidays'

const response = data => ({ ok: true, status: 200, json: async () => data })
const deferred = () => {
  let resolve
  const promise = new Promise(done => { resolve = done })
  return { promise, resolve }
}

function holidayState(load) {
  const date = ref(new Date(2025, 0, 1))
  let state
  mount(defineComponent({ setup() { state = useHolidays(date, load); return () => null } }))
  return { date, ...state }
}

describe('节假日数据请求', () => {
  it('按部署 base 请求，合并同时请求并缓存成功结果', async () => {
    const fetcher = vi.fn(async () => response(data2025))
    const load = createHolidayLoader({ fetcher, baseUrl: '/calendar/' })
    const first = load(2025)
    expect(load(2025)).toBe(first)
    expect(await first).toEqual(data2025)
    expect(await load(2025)).toEqual(data2025)
    expect(fetcher).toHaveBeenCalledExactlyOnceWith('/calendar/2025.json', { headers: { Accept: 'application/json' } })
  })

  it('404 降级且失败请求可以重试', async () => {
    const fetcher = vi.fn().mockResolvedValueOnce({ ok: false, status: 404 }).mockResolvedValueOnce(response(data2026))
    const load = createHolidayLoader({ fetcher, baseUrl: '/calendar' })
    expect(await load(2026)).toBeNull()
    expect(await load(2026)).toEqual(data2026)
    expect(fetcher).toHaveBeenLastCalledWith('/calendar/2026.json', { headers: { Accept: 'application/json' } })
  })

  it.each([
    { year: 2025, days: [] },
    { year: 2026, days: null },
    { year: 2026, days: [{ name: '测试', date: '2026-02-30', isOffDay: true }] },
    { year: 2026, days: [{ name: '测试', date: '2026-01-01', isOffDay: 'true' }] },
    { year: 2026, days: Array(2).fill({ name: '测试', date: '2026-01-01', isOffDay: true }) }
  ])('拒绝年份、结构或条目错误：%j', async data => {
    const load = createHolidayLoader({ fetcher: async () => response(data) })
    await expect(load(2026)).rejects.toThrow()
  })

  it('HTTP 与 JSON 错误不进入成功缓存', async () => {
    const fetcher = vi.fn()
      .mockResolvedValueOnce({ ok: false, status: 500 })
      .mockResolvedValueOnce({ ok: true, json: async () => { throw new Error('JSON 错误') } })
      .mockResolvedValueOnce(response(data2026))
    const load = createHolidayLoader({ fetcher })
    await expect(load(2026)).rejects.toThrow('500')
    await expect(load(2026)).rejects.toThrow('JSON')
    expect(await load(2026)).toEqual(data2026)
  })
})

describe('年份状态', () => {
  it('切年立即清除旧标记并使用对应数据，缺年仍保留日期输入', async () => {
    const load = vi.fn(async year => ({ 2025: data2025, 2026: data2026 })[year] ?? null)
    const state = holidayState(load)
    await flushPromises()
    expect(state.data.value.year).toBe(2025)
    state.date.value = new Date(2026, 0, 1)
    expect(state.data.value).toBeNull()
    expect(state.status.value).toBe('loading')
    await flushPromises()
    expect(state.data.value.year).toBe(2026)
    state.date.value = new Date(2027, 0, 1)
    await flushPromises()
    expect(state.status.value).toBe('missing')
    expect(state.data.value).toBeNull()
  })

  it('乱序旧响应无法覆盖当前年份，同年换月不重复请求', async () => {
    const old = deferred()
    const latest = deferred()
    const load = vi.fn(year => year === 2025 ? old.promise : latest.promise)
    const state = holidayState(load)
    state.date.value = new Date(2026, 0, 1)
    latest.resolve(data2026)
    await flushPromises()
    old.resolve(data2025)
    await flushPromises()
    expect(state.data.value.year).toBe(2026)
    state.date.value = new Date(2026, 1, 1)
    await flushPromises()
    expect(load).toHaveBeenCalledTimes(2)
  })

  it('失败后重试恢复', async () => {
    const state = holidayState(vi.fn().mockRejectedValueOnce(new Error('网络错误')).mockResolvedValueOnce(data2025))
    await flushPromises()
    expect(state.error.value).toBe('网络错误')
    expect(state.status.value).toBe('error')
    await state.reload()
    expect(state.status.value).toBe('ready')
  })
})
