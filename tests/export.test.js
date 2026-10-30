import { describe, expect, it, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { defineComponent, h, ref } from 'vue'
import { toPng } from 'html-to-image'
import { useCalendarExport } from '../src/composables/useCalendarExport'

vi.mock('html-to-image', () => ({ toPng: vi.fn(async () => 'data:image/png;base64,cG5n') }))

function setup({ prefix = 'calendar', pixelRatio = 3, waitUntilReady = async () => {} } = {}) {
  let state
  const props = { date: new Date(2026, 0, 1) }
  const wrapper = mount(defineComponent({
    setup() {
      const container = ref(null)
      state = useCalendarExport(container, props, { prefix, pixelRatio, waitUntilReady })
      return () => h('div', { ref: container, style: 'transform: scale(0.2); font-family: sans-serif' })
    }
  }))
  Object.defineProperties(wrapper.element, { clientWidth: { value: 400 }, clientHeight: { value: 600 } })
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
  return { ...state, node: wrapper.element }
}

function fonts(ready = Promise.resolve()) {
  const fontSet = { load: vi.fn(async () => []), ready }
  Object.defineProperty(document, 'fonts', { value: fontSet, configurable: true })
  return fontSet
}

describe('统一异步导出', () => {
  it('等待字体和背景，重复点击共用任务，按原始尺寸导出', async () => {
    let ready
    const resources = new Promise(resolve => { ready = resolve })
    const fontSet = fonts(resources)
    const state = setup()
    const first = state.exportImage()
    expect(state.exportImage()).toBe(first)
    expect(state.isExporting.value).toBe(true)
    await flushPromises()
    expect(toPng).not.toHaveBeenCalled()
    ready()
    await first
    expect(fontSet.load).toHaveBeenCalledTimes(2)
    expect(toPng).toHaveBeenCalledExactlyOnceWith(state.node, expect.objectContaining({
      width: 400, height: 600, pixelRatio: 3,
      style: expect.objectContaining({ transform: 'none', width: '400px', height: '600px' })
    }))
    const filter = toPng.mock.calls[0][1].filter
    const control = document.createElement('button')
    control.setAttribute('data-export-exclude', '')
    expect(filter(control)).toBe(false)
    expect(state.isExporting.value).toBe(false)
  })

  it.each([['calendar', 3], ['calendar-h', 3], ['calendar-desktop', 2]])('保留命名和倍率 %s', async (prefix, pixelRatio) => {
    fonts()
    const state = setup({ prefix, pixelRatio })
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click')
    await state.exportImage()
    expect(click.mock.contexts[0].download).toBe(`${prefix}-2026-1.png`)
    expect(toPng.mock.calls.at(-1)[1].pixelRatio).toBe(pixelRatio)
  })

  it('等待图片 decode，失败恢复忙状态且支持重试', async () => {
    fonts()
    const state = setup()
    const image = document.createElement('img')
    image.decode = vi.fn().mockRejectedValueOnce(new Error('损坏图片')).mockResolvedValueOnce(undefined)
    state.node.append(image)
    await expect(state.exportImage()).rejects.toThrow('损坏图片')
    expect(state.isExporting.value).toBe(false)
    expect(toPng).not.toHaveBeenCalled()
    await state.exportImage()
    expect(toPng).toHaveBeenCalledOnce()
  })

  it('PNG生成失败后恢复并可重新导出', async () => {
    fonts()
    toPng.mockRejectedValueOnce(new Error('生成失败'))
    const state = setup()
    await expect(state.exportImage()).rejects.toThrow('生成失败')
    expect(state.isExporting.value).toBe(false)
    await state.exportImage()
    expect(state.isExporting.value).toBe(false)
  })
})
