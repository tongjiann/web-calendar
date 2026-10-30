export function hexToRgba(hex, alpha) {
  if (typeof hex !== 'string' || !/^#[0-9a-f]{6}$/i.test(hex)) return `rgba(255, 255, 255, ${alpha})`
  const channels = [1, 3, 5].map(start => Number.parseInt(hex.slice(start, start + 2), 16))
  return `rgba(${channels.join(', ')}, ${alpha})`
}
