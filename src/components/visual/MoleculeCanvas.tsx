import { useEffect, useRef } from 'react'
import { MODELS, type Element, type ModelName } from './models'

/** Light, mid and shadow tones for each element, all drawn from the logo palette. */
const TONES: Record<Element, [string, string, string, number]> = {
  C: ['#8fd0ff', '#0072cc', '#042f5c', 0.46],
  N: ['#b8ecff', '#009ee0', '#04527a', 0.48],
  O: ['#e2f7b4', '#84ba36', '#3a5c10', 0.5],
  H: ['#ffffff', '#cfe4f5', '#6b93b8', 0.27],
  A: ['#a9f0e0', '#1f9e9a', '#0a4a52', 0.44],
  B: ['#cfe9ff', '#3f8fe0', '#0b356b', 0.58],
}

/** A slowly turning 3D structure that leans towards the pointer. Decorative only. */
export default function MoleculeCanvas({ model, className = '' }: { model: ModelName; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const { atoms, bonds } = MODELS[model]()
    const radius = Math.max(...atoms.map((a) => Math.hypot(a.x, a.y, a.z))) + 0.6
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 0
    let height = 0
    let frame = 0
    let visible = true
    const lean = { x: 0, y: 0, tx: 0, ty: 0 }

    const draw = (time: number) => {
      lean.x += (lean.tx - lean.x) * 0.05
      lean.y += (lean.ty - lean.y) * 0.05
      const yaw = (still ? 0.5 : time * 0.00028) + lean.x
      const pitch = 0.42 + (still ? 0 : Math.sin(time * 0.0004) * 0.18) + lean.y
      const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)]
      const unit = (Math.min(width, height) / 2 / radius) * 0.94
      const pts = atoms.map((a) => {
        const x = a.x * cy + a.z * sy
        const z1 = a.z * cy - a.x * sy
        const y = -a.y * cp - z1 * sp
        const z = z1 * cp - a.y * sp
        const k = 1 / (1 - z / (radius * 4))
        return { x: width / 2 + x * unit * k, y: height / 2 + y * unit * k, z, k, el: a.el }
      })
      ctx.clearRect(0, 0, width, height)
      const items = [
        ...bonds.map(([i, j]) => ({ z: (pts[i].z + pts[j].z) / 2 - 0.01, i, j })),
        ...pts.map((p, i) => ({ z: p.z, i, j: -1 })),
      ].sort((a, b) => a.z - b.z)
      for (const item of items) {
        const a = pts[item.i]
        ctx.globalAlpha = 0.55 + 0.45 * ((item.z + radius) / (radius * 2))
        if (item.j >= 0) {
          const b = pts[item.j]
          const paint = ctx.createLinearGradient(a.x, a.y, b.x, b.y)
          paint.addColorStop(0, TONES[a.el][1])
          paint.addColorStop(1, TONES[b.el][1])
          ctx.strokeStyle = paint
          ctx.lineWidth = unit * 0.13 * a.k
          ctx.lineCap = 'round'
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
          ctx.stroke()
        } else {
          const [light, mid, dark, size] = TONES[a.el]
          const r = unit * size * a.k
          const paint = ctx.createRadialGradient(a.x - r * 0.35, a.y - r * 0.4, r * 0.08, a.x, a.y, r)
          paint.addColorStop(0, light)
          paint.addColorStop(0.45, mid)
          paint.addColorStop(1, dark)
          ctx.fillStyle = paint
          ctx.beginPath()
          ctx.arc(a.x, a.y, r, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1
    }

    const loop = (time: number) => {
      draw(time)
      frame = !still && visible ? requestAnimationFrame(loop) : 0
    }
    const resize = new ResizeObserver(([entry]) => {
      const scale = Math.min(window.devicePixelRatio || 1, 2)
      ;({ width, height } = entry.contentRect)
      canvas.width = width * scale
      canvas.height = height * scale
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      draw(performance.now())
    })
    // Off screen, the animation stops altogether.
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !frame) frame = requestAnimationFrame(loop)
    })
    const onPointer = (e: PointerEvent) => {
      if (still) return
      lean.tx = (e.clientX / window.innerWidth - 0.5) * 0.9
      lean.ty = (e.clientY / window.innerHeight - 0.5) * 0.5
    }
    resize.observe(canvas)
    seen.observe(canvas)
    window.addEventListener('pointermove', onPointer, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      seen.disconnect()
      window.removeEventListener('pointermove', onPointer)
    }
  }, [model])

  return <canvas ref={ref} aria-hidden className={`pointer-events-none block size-full ${className}`} />
}
