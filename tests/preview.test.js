import { describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { h, ref } from 'vue'
import { calculatePreviewScale, usePreview } from '../src/composables/usePreview'

describe('按实际预览空间适配', () => {
  it.each([375, 416, 768, 1440])('视口 %dpx 中三种布局保持非零且完整', width => {
    const availableWidth = width - 32
    const availableHeight = 660
    for (const [naturalWidth, naturalHeight] of [[500, 745], [1000, 671], [1080, 720]]) {
      const scale = calculatePreviewScale(availableWidth, availableHeight, naturalWidth, naturalHeight)
      expect(scale).toBeGreaterThan(0)
      expect(naturalWidth * scale).toBeLessThanOrEqual(availableWidth + 0.001)
      expect(naturalHeight * scale).toBeLessThanOrEqual(availableHeight + 0.001)
    }
  })
  it('侧栏开闭都根据实际空间缩放，大空间不放大', () => {
    expect(calculatePreviewScale(500, 600, 1000, 600)).toBe(0.5)
    expect(calculatePreviewScale(900, 600, 1000, 600)).toBe(0.9)
    expect(calculatePreviewScale(2000, 1500, 1000, 600)).toBe(1)
  })
  it('过渡期间容器移除并重新挂载后，按新布局尺寸重新缩放', async () => {
    const layout = ref('vertical')
    const viewport = ref({ clientWidth: 300, clientHeight: 600 })
    const container = ref(null)
    const calendar = (width, height) => ({ firstElementChild: { offsetWidth: width, offsetHeight: height } })
    let preview
    mount({
      setup() {
        preview = usePreview(viewport, container, layout)
        return () => h('div')
      }
    })
    container.value = calendar(600, 900)
    await flushPromises()
    expect(preview.previewStyle.value.transform).toBe('scale(0.5)')
    layout.value = 'horizontal'
    container.value = null
    await flushPromises()
    expect(preview.previewStyle.value.transform).toBe('scale(0.5)')
    container.value = calendar(1200, 800)
    await flushPromises()
    expect(preview.previewStyle.value.transform).toBe('scale(0.25)')
  })

})
