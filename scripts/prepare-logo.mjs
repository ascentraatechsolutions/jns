// Builds web assets from the supplied logo artwork without redrawing it:
// removes the white background, trims the margins and cuts a symbol-only favicon.
import sharp from 'sharp'
import { transparentLogo } from './logo-alpha.mjs'

const full = await transparentLogo()
await sharp(full).resize({ width: 720 }).png().toFile('public/brand/jns-logo.png')

const symbol = await sharp(full).extract({ left: 156, top: 0, width: 1599, height: 524 }).png().toBuffer()
for (const size of [32, 180, 512]) {
  const inner = await sharp(symbol).resize({ width: Math.round(size * 0.94) }).png().toBuffer()
  await sharp({ create: { width: size, height: size, channels: 4, background: size === 180 ? '#ffffff' : { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: inner, gravity: 'centre' }])
    .png()
    .toFile(`public/brand/favicon-${size}.png`)
}

// Social sharing card: the logo centred on white.
await sharp({ create: { width: 1200, height: 630, channels: 4, background: '#ffffff' } })
  .composite([{ input: await sharp(full).resize({ width: 900 }).png().toBuffer(), gravity: 'centre' }])
  .png()
  .toFile('public/brand/og-image.png')
console.log('logo assets written')
