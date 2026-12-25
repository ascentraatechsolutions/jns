import sharp from 'sharp'

/** The supplied logo with its white background removed, trimmed to the artwork. Nothing is redrawn. */
export async function transparentLogo(src = 'src/assets/jns-logo-original.png') {
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  for (let i = 0; i < data.length; i += 4) {
    const min = Math.min(data[i], data[i + 1], data[i + 2])
    if (min > 245) { data[i + 3] = 0; continue }
    const alpha = Math.min(1, (255 - min) / 130)
    if (alpha < 1) {
      const a = Math.max(alpha, 0.04)
      for (let c = 0; c < 3; c++) data[i + c] = Math.max(0, Math.min(255, Math.round((data[i + c] - 255 * (1 - a)) / a)))
      data[i + 3] = Math.round(a * 255)
    }
  }
  const s = info.width / 2048
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .extract({ left: Math.round(148 * s), top: Math.round(205 * s), width: Math.round(1754 * s), height: Math.round(742 * s) })
    .png()
    .toBuffer()
}
