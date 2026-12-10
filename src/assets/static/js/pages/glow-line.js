// Glowing 3D line behind the cards: scroll moves it along a looping path
;(() => {
  const canvas = document.createElement("canvas")
  canvas.id = "glow-line"
  canvas.setAttribute("aria-hidden", "true")
  document.body.appendChild(canvas)
  const ctx = canvas.getContext("2d")
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches
  const N = 100
  let t = 0

  function draw(time) {
    const target = window.scrollY * 0.005 + (still ? 0 : time * 0.00025)
    t = still ? target : t + (target - t) * 0.07
    const w = window.innerWidth
    const h = window.innerHeight
    const dpr = window.devicePixelRatio || 1
    canvas.width = w * dpr // also clears the canvas
    canvas.height = h * dpr
    ctx.scale(dpr, dpr)

    // 3D path projected to 2D: nearer points are bigger
    const pts = Array.from({ length: N }, (_, i) => {
      const p = t - (i / N) * 4
      const x = w * (0.55 + 0.38 * Math.sin(p))
      const y = h * (0.5 + 0.36 * Math.sin(p * 1.7))
      const s = 900 / (900 - 280 * Math.cos(p * 1.3))
      return { x: w / 2 + (x - w / 2) * s, y: h / 2 + (y - h / 2) * s, r: 5 * s * (1 - i / N) + 0.5 }
    })

    // build both edges of a tapered ribbon
    const left = []
    const right = []
    pts.forEach((p, i) => {
      const a = pts[Math.max(i - 1, 0)]
      const b = pts[Math.min(i + 1, N - 1)]
      const len = Math.hypot(b.x - a.x, b.y - a.y) || 1
      const nx = (-(b.y - a.y) / len) * p.r
      const ny = ((b.x - a.x) / len) * p.r
      left.push([p.x + nx, p.y + ny])
      right.push([p.x - nx, p.y - ny])
    })

    const grad = ctx.createLinearGradient(pts[0].x, pts[0].y, pts[N - 1].x, pts[N - 1].y)
    grad.addColorStop(0, "#22d3ee")
    grad.addColorStop(0.5, "#6366f1")
    grad.addColorStop(1, "#ec4899")

    ctx.beginPath()
    left.concat(right.reverse()).forEach(([x, y]) => ctx.lineTo(x, y))
    ctx.closePath()
    ctx.fillStyle = grad
    ctx.shadowColor = "#6366f1"
    ctx.shadowBlur = 35 * dpr
    ctx.fill()
    ctx.fill() // second pass makes the glow stronger

    if (!still) requestAnimationFrame(draw)
  }

  if (still) addEventListener("scroll", () => draw(0), { passive: true })
  draw(0)
})()
