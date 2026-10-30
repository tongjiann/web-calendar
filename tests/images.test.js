import { describe, expect, it, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import VerticalCalendar from '../src/components/VerticalCalendar.vue'
import HorizontalCalendar from '../src/components/HorizontalCalendar.vue'
import DesktopCalendar from '../src/components/DesktopCalendar.vue'
import { loadImage } from '../src/utils/image'
import { createLowPolyBackground } from '../src/utils/background'

vi.mock('../src/utils/image', () => ({ loadImage: vi.fn(async () => ({ width: 100, height: 100 })) }))
vi.mock('../src/utils/background', () => ({ createLowPolyBackground: vi.fn(() => 'data:image/png;base64,Ymc=') }))

async function upload(wrapper, file = new File(['image'], 'photo.png', { type: 'image/png' })) {
  const input = wrapper.find('input[type="file"]')
  Object.defineProperty(input.element, 'files', { value: [file], configurable: true })
  const previousLoads = loadImage.mock.calls.length
  await input.trigger('change')
  await vi.waitFor(() => expect(loadImage.mock.calls.length).toBeGreaterThan(previousLoads))
  await vi.waitFor(() => expect(wrapper.find('img[alt="Custom Header"]').exists()).toBe(true))
  await flushPromises()
}

describe('三种布局图片上传', () => {
  it.each([VerticalCalendar, HorizontalCalendar, DesktopCalendar])('上传、缩放、重传和卸载清理：$__name', async component => {
    const wrapper = mount(component, { props: { date: new Date(2026, 0, 1) } })
    await upload(wrapper)
    expect(loadImage).toHaveBeenCalled()
    expect(createLowPolyBackground).toHaveBeenCalled()
    expect(wrapper.emitted('error')).toBeUndefined()
    const photo = wrapper.find('img[alt="Custom Header"]')
    const dragArea = photo.element.closest('[class*="group"]')
    dragArea.dispatchEvent(new WheelEvent('wheel', { deltaY: -100000, bubbles: true }))
    await flushPromises()
    expect(photo.attributes('style')).toContain('scale(5)')
    dragArea.dispatchEvent(new WheelEvent('wheel', { deltaY: 100000, bubbles: true }))
    await flushPromises()
    expect(photo.attributes('style')).toContain('scale(0.5)')
    dragArea.dispatchEvent(new MouseEvent('mousedown', { clientX: 10, clientY: 10, bubbles: true }))
    window.dispatchEvent(new MouseEvent('mousemove', { clientX: 30, clientY: 40 }))
    await flushPromises()
    expect(photo.attributes('style')).toContain('translate(20px, 30px)')
    await upload(wrapper)
    expect(photo.attributes('style')).toContain('scale(1)')
    expect(photo.attributes('style')).toContain('translate(0px, 0px)')
    const remove = vi.spyOn(window, 'removeEventListener')
    wrapper.unmount()
    expect(remove.mock.calls.map(([name]) => name)).toEqual(expect.arrayContaining(['mousemove', 'mouseup', 'touchmove', 'touchend', 'touchcancel', 'blur']))
  })

  it('解码失败保留上一张照片并显示可读错误，允许再次上传', async () => {
    const wrapper = mount(HorizontalCalendar, { props: { bgMode: 'solid' } })
    await upload(wrapper)
    const previous = wrapper.find('img[alt="Custom Header"]').attributes('src')
    loadImage.mockRejectedValueOnce(new Error('图片无法解码'))
    const input = wrapper.find('input[type="file"]')
    await input.trigger('change')
    await vi.waitFor(() => expect(wrapper.emitted('error')?.at(-1)).toEqual(['图片无法解码']))
    expect(wrapper.find('img[alt="Custom Header"]').attributes('src')).toBe(previous)
    await upload(wrapper)
    expect(input.element.value).toBe('')
  })

  it('文件读取失败也能再次选择', async () => {
    const wrapper = mount(VerticalCalendar, { props: { bgMode: 'solid' } })
    const read = vi.spyOn(FileReader.prototype, 'readAsDataURL').mockImplementation(function () { this.onerror() })
    const input = wrapper.find('input[type="file"]')
    Object.defineProperty(input.element, 'files', { value: [new File([''], 'photo.png', { type: 'image/png' })], configurable: true })
    await input.trigger('change')
    await flushPromises()
    expect(wrapper.emitted('error')?.at(-1)).toEqual(['图片读取失败，请重新选择'])
    read.mockRestore()
    await upload(wrapper)
  })

  it.each([VerticalCalendar, HorizontalCalendar, DesktopCalendar])('所有布局背景透明度随配置更新：$__name', async component => {
    const wrapper = mount(component, { props: { bgOpacity: 23 } })
    await upload(wrapper)
    expect(wrapper.find('img:not([alt])').element.style.opacity).toBe('0.23')
    await wrapper.setProps({ bgOpacity: 71 })
    expect(wrapper.find('img:not([alt])').element.style.opacity).toBe('0.71')
    await wrapper.setProps({ bgMode: 'solid', bgColor: '#123456' })
    await flushPromises()
    expect(wrapper.find('[style*="aspect-ratio"]').element.style.backgroundColor).toBe('rgba(18, 52, 86, 0.71)')
    expect(wrapper.find('img:not([alt])').exists()).toBe(false)
  })
})
