function mulberry32(semilla: number) {
  return function () {
    semilla |= 0
    semilla = (semilla + 0x6d2b79f5) | 0
    let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const aleatorio = mulberry32(2027)

const particulas = Array.from({ length: 22 }, () => ({
  left: aleatorio() * 100,
  top: 20 + aleatorio() * 80,
  size: 2 + aleatorio() * 4,
  delay: aleatorio() * 9,
  duracion: 7 + aleatorio() * 6,
}))

export function Particulas() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {particulas.map((p, i) => (
        <span
          key={i}
          className="absolute animate-particula rounded-full bg-oro/60"
          style={{
            left: `${p.left}%`,
            top: `${p.top}%`,
            width: p.size,
            height: p.size,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duracion}s`,
            boxShadow: '0 0 8px 1px rgba(197,151,66,0.45)',
          }}
        />
      ))}
    </div>
  )
}
