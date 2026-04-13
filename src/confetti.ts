// Lightweight confetti cannon — no dependencies
const COLORS = ['#22d3ee', '#818cf8', '#f59e0b', '#10b981', '#f472b6', '#a78bfa']

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  color: string
  size: number
  rotation: number
  rotationSpeed: number
  opacity: number
  shape: 'rect' | 'circle'
}

export function fireConfetti() {
  const canvas = document.createElement('canvas')
  canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:99999'
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
  document.body.appendChild(canvas)
  const ctx = canvas.getContext('2d')!

  const particles: Particle[] = []

  // Fire from multiple origins for a full-screen burst
  for (let burst = 0; burst < 3; burst++) {
    const originX = canvas.width * (0.25 + burst * 0.25)
    for (let i = 0; i < 50; i++) {
      particles.push({
        x: originX,
        y: canvas.height * 0.5,
        vx: (Math.random() - 0.5) * 18,
        vy: -Math.random() * 22 - 5,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        size: Math.random() * 8 + 4,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 12,
        opacity: 1,
        shape: Math.random() > 0.5 ? 'rect' : 'circle',
      })
    }
  }

  let frame = 0
  const maxFrames = 180

  function animate() {
    frame++
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    for (const p of particles) {
      p.x += p.vx
      p.vy += 0.4 // gravity
      p.y += p.vy
      p.vx *= 0.99
      p.rotation += p.rotationSpeed
      p.opacity = Math.max(0, 1 - frame / maxFrames)

      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate((p.rotation * Math.PI) / 180)
      ctx.globalAlpha = p.opacity
      ctx.fillStyle = p.color

      if (p.shape === 'rect') {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2)
      } else {
        ctx.beginPath()
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.restore()
    }

    if (frame < maxFrames) {
      requestAnimationFrame(animate)
    } else {
      canvas.remove()
    }
  }

  requestAnimationFrame(animate)
}

// Check if a chat response should trigger confetti
const HIRE_PATTERNS = /\b(yes|absolutely|definitely|without.?a.?doubt|no.?brainer|hire.?alex|should.?hire|strong.?candidate|exceptional|outstanding)\b/i

export function shouldCelebrate(question: string, answer: string): boolean {
  const hireQuestion = /\b(hire|hiring|should.?i|why.?should|worth|right.?fit|good.?fit|bring.?on)\b/i
  return hireQuestion.test(question) && HIRE_PATTERNS.test(answer)
}
