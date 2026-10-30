import { nextTick, ref } from 'vue'
import { toPng } from 'html-to-image'

async function waitForResources(node, fontFamily) {
  if (document.fonts) {
    await Promise.all([
      document.fonts.load(`400 16px ${fontFamily}`),
      document.fonts.load(`700 16px ${fontFamily}`)
    ])
    await document.fonts.ready
  }
  await Promise.all([...node.querySelectorAll('img')].map(async image => {
    if (image.decode) {
      await image.decode()
      return
    }
    if (image.complete) {
      if (!image.naturalWidth) throw new Error('图片尚未就绪')
      return
    }
    await new Promise((resolve, reject) => {
      image.addEventListener('load', resolve, { once: true })
      image.addEventListener('error', () => reject(new Error('图片加载失败')), { once: true })
    })
  }))
}

export function useCalendarExport(container, props, { prefix, pixelRatio, waitUntilReady }) {
  const isExporting = ref(false)
  let pending

  /** 等待资源就绪后按未缩放尺寸导出；并发调用共用同一次任务。 */
  function exportImage() {
    if (pending) return pending
    isExporting.value = true
    pending = (async () => {
      await nextTick()
      await waitUntilReady()
      const node = container.value
      if (!node) throw new Error('日历尚未就绪，请稍后重试')
      const date = props.date
      await waitForResources(node, getComputedStyle(node).fontFamily)
      const { clientWidth: width, clientHeight: height } = node
      if (!width || !height) throw new Error('日历尺寸无效，请刷新后重试')
      const dataUrl = await toPng(node, {
        pixelRatio, backgroundColor: null, width, height,
        preferredFontFormat: 'woff2',
        filter: element => element.nodeType !== 1 || !element.hasAttribute('data-export-exclude'),
        style: {
          width: `${width}px`, height: `${height}px`, maxHeight: 'none', maxWidth: 'none',
          transform: 'none', margin: '0', borderRight: 'none'
        }
      })
      const link = document.createElement('a')
      link.download = `${prefix}-${date.getFullYear()}-${date.getMonth() + 1}.png`
      link.href = dataUrl
      link.click()
    })().finally(() => {
      isExporting.value = false
      pending = undefined
    })
    return pending
  }

  return { isExporting, exportImage }
}
