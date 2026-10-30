import Delaunator from 'delaunator'

export function createLowPolyBackground(img, width, height) {
  const canvas = document.createElement('canvas')
  const w = Math.max(1, Math.round(width * 2))
  const h = Math.max(1, Math.round(height * 2))
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  const scale = Math.max(w / img.width, h / img.height)
  const dw = img.width * scale
  const dh = img.height * scale
  const ox = (w - dw) / 2
  const oy = (h - dh) / 2
  ctx.drawImage(img, ox, oy, dw, dh)
  const pixels = ctx.getImageData(0, 0, w, h).data
  const points = []
  points.push([0, 0])
  points.push([w, 0])
  points.push([0, h])
  points.push([w, h])
  const edgeStep = Math.max(1, Math.floor(Math.max(w, h) / 15))
  for (let x = edgeStep; x < w; x += edgeStep) {
    points.push([x, 0])
    points.push([x, h])
  }
  for (let y = edgeStep; y < h; y += edgeStep) {
    points.push([0, y])
    points.push([w, y])
  }
  const baseArea = 1600 * 2400
  const currentArea = w * h
  const numPoints = Math.floor(600 * (currentArea / baseArea)) || 400
  for (let i = 0; i < numPoints; i++) {
    points.push([Math.random() * w, Math.random() * h])
  }
  const delaunay = Delaunator.from(points)
  const triangles = delaunay.triangles
  const outCanvas = document.createElement('canvas')
  outCanvas.width = w
  outCanvas.height = h
  const outCtx = outCanvas.getContext('2d')
  for (let i = 0; i < triangles.length; i += 3) {
    const p0 = points[triangles[i]]
    const p1 = points[triangles[i + 1]]
    const p2 = points[triangles[i + 2]]
    const cx = Math.floor((p0[0] + p1[0] + p2[0]) / 3)
    const cy = Math.floor((p0[1] + p1[1] + p2[1]) / 3)
    const sx = Math.max(0, Math.min(w - 1, cx))
    const sy = Math.max(0, Math.min(h - 1, cy))
    const offset = (sy * w + sx) * 4
    const pixel = pixels.subarray(offset, offset + 3)
    outCtx.beginPath()
    outCtx.moveTo(p0[0], p0[1])
    outCtx.lineTo(p1[0], p1[1])
    outCtx.lineTo(p2[0], p2[1])
    outCtx.closePath()
    outCtx.fillStyle = `rgb(${pixel[0]}, ${pixel[1]}, ${pixel[2]})`
    outCtx.fill()
    outCtx.strokeStyle = `rgb(${pixel[0]}, ${pixel[1]}, ${pixel[2]})`
    outCtx.lineWidth = 1
    outCtx.stroke()
  }
  return outCanvas.toDataURL('image/jpeg', 0.5)
}
