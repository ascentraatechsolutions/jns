// Replaces ONLY the face of the signboard in the supplied building photograph.
// Every pixel outside the sign's four corners comes straight from the original
// (scaled 2x); foliage hanging in front of the sign is laid back on top.
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import { transparentLogo } from './logo-alpha.mjs'

const SRC = 'src/assets/facility-original.png'
const SCALE = 2
// Sign face corners in source pixels: top-left, top-right, bottom-right, bottom-left.
const CORNERS = [[408.6, 42.6], [713.6, 33.6], [713.2, 168.4], [407.8, 175]]

// --- 1. Flat artwork for the new sign face ---------------------------------
const W = 2440, H = 1070, BAND = 772
const backing = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef1f3"/><stop offset="0.55" stop-color="#fafbfb"/><stop offset="1" stop-color="#eef0f2"/></linearGradient>
    <linearGradient id="b" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stop-color="#05489f"/><stop offset="0.6" stop-color="#0a5cc0"/><stop offset="1" stop-color="#0752ae"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#w)"/>
  <rect y="${BAND}" width="${W}" height="${H - BAND}" fill="url(#b)"/>
  <g font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="76" fill="#fff" text-anchor="middle">
    <text x="${W / 2}" y="${BAND + 128}">Shed no. 31, 32, Sy No. 125 part, Road no. 10, Mallapur, Uppal (M),</text>
    <text x="${W / 2}" y="${BAND + 244}">Hyderabad, Medchal-Malkajgiri, Telangana 500076.</text>
  </g>
  <rect x="7" y="7" width="${W - 14}" height="${H - 14}" fill="none" stroke="#0b3f86" stroke-width="14"/>
  <rect x="17" y="17" width="${W - 34}" height="${H - 34}" fill="none" stroke="#fff" stroke-opacity="0.45" stroke-width="5"/>
</svg>`)
const logo = await sharp(await transparentLogo()).resize({ width: 1500 }).toBuffer()
const art = await sharp(backing)
  // Set right of centre so the hanging leaves do not cover the lettering.
  .composite([{ input: logo, left: 640, top: 68 }])
  .removeAlpha().raw().toBuffer()

// --- 2. Perspective mapping (photo pixel -> artwork pixel) ------------------
function solve(A, b) {
  const n = b.length
  for (let c = 0; c < n; c++) {
    let p = c
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r
    ;[A[c], A[p], b[c], b[p]] = [A[p], A[c], b[p], b[c]]
    for (let r = c + 1; r < n; r++) {
      const f = A[r][c] / A[c][c]
      for (let k = c; k < n; k++) A[r][k] -= f * A[c][k]
      b[r] -= f * b[c]
    }
  }
  const x = Array(n).fill(0)
  for (let r = n - 1; r >= 0; r--) x[r] = (b[r] - A[r].slice(r + 1).reduce((s, v, i) => s + v * x[r + 1 + i], 0)) / A[r][r]
  return x
}
const quad = CORNERS.map(([x, y]) => [x * SCALE, y * SCALE])
const A = [], b = []
;[[0, 0], [W, 0], [W, H], [0, H]].forEach(([u, v], i) => {
  const [x, y] = quad[i]
  A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u)
  A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v)
})
const h = solve(A, b)

// --- 3. Composite onto the photograph --------------------------------------
const { width: sw, height: sh } = await sharp(SRC).metadata()
const PW = sw * SCALE, PH = sh * SCALE
const { data: photo } = await sharp(SRC).removeAlpha().resize(PW, PH, { kernel: 'lanczos3' }).raw().toBuffer({ resolveWithObject: true })
const out = Buffer.from(photo)
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))

// Soften the artwork by sampling a small footprint, matching the photo's optics.
const sample = (u, v, c) => {
  const x = clamp(u, 0, W - 1.001), y = clamp(v, 0, H - 1.001)
  const x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0
  const at = (i, j) => art[((y0 + j) * W + x0 + i) * 3 + c]
  return (at(0, 0) * (1 - fx) + at(1, 0) * fx) * (1 - fy) + (at(0, 1) * (1 - fx) + at(1, 1) * fx) * fy
}

const xs = quad.map((p) => p[0]), ys = quad.map((p) => p[1])
const STEPS = 6
// Repeatable fine grain so the new face is not cleaner than the photo around it.
let seed = 7
const grain = () => ((seed = (seed * 48271) % 2147483647) / 2147483647 - 0.5) * 4

for (let y = Math.floor(Math.min(...ys)) - 1; y <= Math.ceil(Math.max(...ys)) + 1; y++) {
  for (let x = Math.floor(Math.min(...xs)) - 1; x <= Math.ceil(Math.max(...xs)) + 1; x++) {
    let hit = 0
    const acc = [0, 0, 0]
    for (let j = 0; j < STEPS; j++) for (let i = 0; i < STEPS; i++) {
      const px = x + (i + 0.5) / STEPS, py = y + (j + 0.5) / STEPS
      const d = h[6] * px + h[7] * py + 1
      const u = (h[0] * px + h[1] * py + h[2]) / d, v = (h[3] * px + h[4] * py + h[5]) / d
      if (u < 0 || v < 0 || u > W || v > H) continue
      hit++
      for (let c = 0; c < 3; c++) acc[c] += sample(u, v, c)
    }
    if (!hit) continue
    const i = (y * PW + x) * 3
    const [r, g, bl] = [photo[i], photo[i + 1], photo[i + 2]]
    // Leaves only reach the sign's left side and top edge; the old logo lies outside that zone.
    const sx = x / SCALE, sy = y / SCALE
    const leafZone = (sx < 520 && sy < 118) || sy < 44
    const leaf = leafZone ? clamp((g - bl - 6) / 30) : 0
    const cover = (hit / STEPS ** 2) * (1 - leaf)
    const n = grain()
    for (let c = 0; c < 3; c++) out[i + c] = clamp(Math.round(photo[i + c] * (1 - cover) + (acc[c] / hit + n) * cover), 0, 255)
  }
}

// --- 4. Exports --------------------------------------------------------------
const edited = () => sharp(out, { raw: { width: PW, height: PH, channels: 3 } })
await mkdir('exports', { recursive: true })
await mkdir('public/images', { recursive: true })
await edited().jpeg({ quality: 94, chromaSubsampling: '4:4:4' }).toFile('exports/jns-facility-edited.jpg')
await edited().resize({ width: 1920 }).webp({ quality: 82 }).toFile('public/images/facility-wide.webp')
// Mobile: tighter 4:3 crop around the building, keeping the signboard large.
await sharp(await edited().extract({ left: 300, top: 0, width: 2540, height: 1905 }).png().toBuffer())
  .resize({ width: 1200 }).webp({ quality: 82 }).toFile('public/images/facility-mobile.webp')
console.log(`exported ${PW}x${PH}`)
