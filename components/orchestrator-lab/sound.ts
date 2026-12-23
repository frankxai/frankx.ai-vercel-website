/** Struck tuning forks from two sine partials. Nothing loads or plays until the reader asks for sound. */
let ctx: AudioContext | null = null
let out: GainNode | null = null

function output(): { ctx: AudioContext; out: GainNode } | null {
  if (typeof window === 'undefined' || !window.AudioContext) return null
  if (!ctx || !out) {
    ctx = new AudioContext()
    out = ctx.createGain()
    out.gain.value = 0.5
    const limiter = ctx.createDynamicsCompressor()
    out.connect(limiter)
    limiter.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return { ctx, out }
}

/** Rings for `seconds`, then is damped. */
export function strike(hz: number, seconds = 2.6): void {
  const o = output()
  if (!o) return
  const t = o.ctx.currentTime + 0.01
  const partials: [ratio: number, level: number, decay: number][] = [
    [1, 0.2, seconds],
    [2, 0.045, seconds * 0.6],
    [6.27, 0.03, 0.18],
  ]
  for (const [ratio, level, decay] of partials) {
    const osc = o.ctx.createOscillator()
    const gain = o.ctx.createGain()
    osc.frequency.value = hz * ratio
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(level, t + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + decay + 0.35)
    osc.connect(gain)
    gain.connect(o.out)
    osc.start(t)
    osc.stop(t + decay + 0.4)
  }
}

/** Cuts everything that is still ringing. */
export function damp(): void {
  if (!ctx || !out) return
  const old = out
  old.gain.setTargetAtTime(0, ctx.currentTime, 0.04)
  out = null
  const closing = ctx
  ctx = null
  window.setTimeout(() => void closing.close(), 300)
}
