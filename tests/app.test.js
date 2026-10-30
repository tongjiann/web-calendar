import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import App from '../src/App.vue'
import data2025 from '../public/2025.json'
import data2026 from '../public/2026.json'

const { exportImage } = vi.hoisted(() => ({ exportImage: vi.fn(async () => {}) }))
vi.mock('../src/composables/useCalendarExport', async () => {
  const { ref } = await import('vue')
  return { useCalendarExport: () => ({ isExporting: ref(false), exportImage }) }
})

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 0, 1))
  vi.spyOn(globalThis, 'fetch').mockImplementation(async path => {
    const data = path.includes('2025') ? data2025 : path.includes('2026') ? data2026 : null
    return { ok: !!data, status: data ? 200 : 404, json: async () => data }
  })
})
afterEach(() => vi.useRealTimers())

function media(matches) {
  const listeners = new Set()
  vi.spyOn(window, 'matchMedia').mockReturnValue({
    matches,
    addEventListener: (_, listener) => listeners.add(listener),
    removeEventListener: (_, listener) => listeners.delete(listener)
  })
  return value => listeners.forEach(listener => listener({ matches: value }))
}

async function open(wrapper) {
  await wrapper.find('[aria-label="显示配置"]').trigger('click')
  await flushPromises()
}

describe('应用集成', () => {
  it('小屏抽屉约束焦点、锁定背景，Esc/遮罩关闭并恢复焦点', async () => {
    media(true)
    const wrapper = mount(App, { attachTo: document.body })
    await flushPromises()
    const trigger = wrapper.find('[aria-label="显示配置"]')
    trigger.element.focus()
    await open(wrapper)
    const panel = wrapper.find('[role="dialog"]')
    expect(panel.attributes('aria-modal')).toBe('true')
    expect(document.body.style.overflow).toBe('hidden')
    expect(wrapper.find('main').attributes('inert')).toBeDefined()
    const close = wrapper.find('[aria-label="隐藏配置"]')
    expect(document.activeElement).toBe(close.element)
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, cancelable: true }))
    const last = document.activeElement
    expect(last).not.toBe(close.element)
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', cancelable: true }))
    expect(document.activeElement).toBe(close.element)
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }))
    await flushPromises()
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
    expect(document.body.style.overflow).toBe('')
    expect(document.activeElement).toBe(trigger.element)
    await open(wrapper)
    await wrapper.find('.drawer-backdrop').trigger('click')
    await flushPromises()
    expect(wrapper.find('aside').exists()).toBe(false)
  })

  it('跨断点转换为桌面侧栏，卸载释放滚动锁', async () => {
    const change = media(true)
    const wrapper = mount(App, { attachTo: document.body })
    await open(wrapper)
    change(false)
    await flushPromises()
    expect(wrapper.find('aside').exists()).toBe(true)
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
    expect(document.body.style.overflow).toBe('')
    change(true)
    await flushPromises()
    expect(document.body.style.overflow).toBe('hidden')
    wrapper.unmount()
    expect(document.body.style.overflow).toBe('')
  })

  it('缺年提示在导出区域外，三种布局继续展示日期', async () => {
    media(false)
    const wrapper = mount(App)
    await flushPromises()
    await open(wrapper)
    await wrapper.find('[aria-label="上一年"]').trigger('click')
    await flushPromises()
    expect(wrapper.find('[data-date="2025-01-01"]').exists()).toBe(true)
    await wrapper.find('[aria-label="下一年"]').trigger('click')
    await flushPromises()
    await wrapper.find('[aria-label="下一年"]').trigger('click')
    await flushPromises()
    expect(wrapper.find('.app-notices').text()).toContain('暂无 2027 年节假日数据')
    expect(wrapper.find('main').text()).not.toContain('暂无')
    for (const layout of ['vertical', 'horizontal', 'desktop']) {
      await wrapper.find('[aria-label="日历布局"]').setValue(layout)
      expect(wrapper.findAll('[data-date]')).toHaveLength(31)
      expect(wrapper.find('[data-date="2027-01-01"]').exists()).toBe(true)
    }
    expect(fetch).toHaveBeenCalledTimes(3)
  })

  it('导出期间保护重复操作，失败提示后可以重试', async () => {
    media(false)
    let reject
    exportImage.mockImplementationOnce(() => new Promise((_, fail) => { reject = fail }))
    const wrapper = mount(App)
    await flushPromises()
    const button = wrapper.find('[title="导出为图片"]')
    await button.trigger('click')
    expect(button.attributes('disabled')).toBeDefined()
    expect(wrapper.find('main').attributes('inert')).toBeDefined()
    reject(new Error('图片生成失败'))
    await flushPromises()
    expect(wrapper.find('[role="alert"]').text()).toContain('导出失败：图片生成失败')
    expect(button.attributes('disabled')).toBeUndefined()
    await button.trigger('click')
    await flushPromises()
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
  })
})
