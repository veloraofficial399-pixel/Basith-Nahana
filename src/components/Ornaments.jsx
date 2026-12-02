// Hand-drawn SVG ornaments: embossed lace flap, pearl seal, tulip sprigs, dividers.
import { useMemo } from 'react'

function rand(seed) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const r2 = (n) => Math.round(n * 100) / 100
const leaf = (len, w) => `M0 0Q${r2(len * 0.45)} ${r2(-w)} ${r2(len)} 0Q${r2(len * 0.45)} ${r2(w)} 0 0Z`

// Geometry of the flap in a 200 x 400 stage.
export const FLAP = { ax: -8, ay: 132, cx: 100, cy: 262 }

// One half of the lace (left arm). The right arm is a mirror.
function buildLaceArm(seed, geom = FLAP, scale = 1) {
  const R = rand(seed)
  const { ax, ay, cx, cy } = geom
  const dx = cx - ax, dy = cy - ay
  const L = Math.hypot(dx, dy)
  const ux = dx / L, uy = dy / L // along the edge
  const nx = uy, ny = -ux // normal pointing up into the flap
  const at = (t, off) => [ax + ux * t + nx * off, ay + uy * t + ny * off]
  const angAlong = (Math.atan2(uy, ux) * 180) / Math.PI
  const scallops = [], picots = [], leaves = [], stems = [], buds = [], veins = []

  // Scalloped outer edge with picot dots.
  for (let t = 0; t < L - 4; t += 5.2) {
    const [x1, y1] = at(t, 0), [x2, y2] = at(t + 5.2, 0), [mx, my] = at(t + 2.6, -3.2)
    scallops.push(`M${r2(x1)} ${r2(y1)}Q${r2(mx)} ${r2(my)} ${r2(x2)} ${r2(y2)}`)
    const [px, py] = at(t + 2.6, -2.6)
    picots.push([r2(px), r2(py)])
  }

  // Net band polygon (between the edge and an inner rope).
  const bandW = 9
  const band = [at(0, 0), at(L, 0), at(L, bandW), at(0, bandW)].map((p) => p.map(r2).join(' ')).join(' L')

  // Leafy sprigs rising from the band; denser and taller toward the V tip, fanning outward.
  const normalAng = (Math.atan2(ny, nx) * 180) / Math.PI
  const flowers = []
  let t = 2
  while (t < L - 3) {
    const k = t / L
    const height = (12 + 30 * k * (0.65 + 0.35 * R()) + R() * 8) * scale
    const tilt = -78 + R() * 50
    const base = at(t, bandW - 1)
    const a0 = ((normalAng + tilt) * Math.PI) / 180
    const bend = (R() - 0.5) * 1.1
    const pts = [base]
    for (let s = 1; s <= 10; s++) {
      const a = a0 + bend * (s / 10) * (s / 10)
      const prev = pts[pts.length - 1]
      pts.push([prev[0] + Math.cos(a) * height * 0.1, prev[1] + Math.sin(a) * height * 0.1])
    }
    stems.push('M' + pts.map((p) => p.map(r2).join(' ')).join(' L'))
    for (let i = 2; i < pts.length - 1; i += 2) {
      const p = pts[i], q = pts[i + 1]
      const sa = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI
      const size = 5.2 - (i / pts.length) * 2 + R() * 1
      for (const side of [1, -1]) {
        const rot = sa + side * (34 + R() * 16)
        leaves.push({ x: r2(p[0]), y: r2(p[1]), rot: r2(rot), d: leaf(size, size * 0.4) })
        veins.push({ x: r2(p[0]), y: r2(p[1]), rot: r2(rot), len: r2(size * 0.8) })
      }
    }
    const tip = pts[pts.length - 1]
    if (R() < 0.38) flowers.push([r2(tip[0]), r2(tip[1]), r2(1.5 + R() * 0.8)])
    else buds.push([r2(tip[0]), r2(tip[1]), r2(1.0 + R() * 0.5)])
    t += 3.4 + R() * 2.6
  }

  // Small drooping leaves over the band.
  for (let tt = 2; tt < L - 3; tt += 4.2) {
    const [x, y] = at(tt, 4 + R() * 3)
    const rot = angAlong + (R() > 0.5 ? 35 : -145) + (R() - 0.5) * 30
    leaves.push({ x: r2(x), y: r2(y), rot: r2(rot), d: leaf(3, 1.2) })
  }
  return { scallops, picots, band, leaves, stems, buds, veins, flowers, rope: [at(0, bandW), at(L, bandW)] }
}

function LaceArm({ arm, color, dark }) {
  return (
    <g>
      <clipPath id={`band-${arm.id}`}>
        <path d={`M${arm.band}Z`} />
      </clipPath>
      <g clipPath={`url(#band-${arm.id})`} stroke={color} strokeWidth="0.45" opacity="0.85">
        {Array.from({ length: 60 }, (_, i) => (
          <line key={'a' + i} x1={-20 + i * 4} y1={100} x2={-20 + i * 4 + 90} y2={300} />
        ))}
        {Array.from({ length: 60 }, (_, i) => (
          <line key={'b' + i} x1={-20 + i * 4} y1={300} x2={-20 + i * 4 + 90} y2={100} />
        ))}
      </g>
      <path d={arm.scallops.join('')} fill="none" stroke={color} strokeWidth="1.1" />
      {arm.picots.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="0.75" fill={color} />
      ))}
      <line
        x1={arm.rope[0][0]} y1={arm.rope[0][1]} x2={arm.rope[1][0]} y2={arm.rope[1][1]}
        stroke={color} strokeWidth="1.3" strokeDasharray="1.3 0.7"
      />
      <path d={arm.stems.join('')} fill="none" stroke={color} strokeWidth="0.7" strokeLinecap="round" />
      {arm.leaves.map((l, i) => (
        <path key={i} d={l.d} transform={`translate(${l.x} ${l.y}) rotate(${l.rot})`} fill={color} />
      ))}
      {arm.veins.map((v, i) => (
        <line key={i} x1="0.5" y1="0" x2={v.len} y2="0" transform={`translate(${v.x} ${v.y}) rotate(${v.rot})`} stroke={dark} strokeWidth="0.3" />
      ))}
      {arm.flowers.map(([x, y, r], i) => (
        <g key={'f' + i} transform={`translate(${x} ${y})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="0" cy={-r * 0.95} rx={r * 0.55} ry={r * 0.95} transform={`rotate(${a})`} fill={color} />
          ))}
          <circle r={r * 0.45} fill={dark} opacity="0.55" />
        </g>
      ))}
      {arm.buds.map(([x, y, r], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill={color} />
          <circle cx={x - r * 0.9} cy={y - r * 0.4} r={r * 0.55} fill={color} />
          <circle cx={x + r * 0.9} cy={y - r * 0.4} r={r * 0.55} fill={color} />
        </g>
      ))}
    </g>
  )
}

export function LaceFlap({ color = '#b04857', dark = '#5a1320', geom = FLAP, viewH = 400, scale = 1, fill = true }) {
  const arm = useMemo(() => ({ ...buildLaceArm(21, geom, scale), id: 'l' }), [geom, scale])
  const armR = useMemo(() => ({ ...buildLaceArm(21, geom, scale), id: 'r' }), [geom, scale])
  const { ax, ay, cx, cy } = geom
  return (
    <svg className="lace-svg" viewBox={`0 0 200 ${viewH}`} preserveAspectRatio="xMidYMin meet" aria-hidden="true">
      <defs>
        <filter id="emboss" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="0.55" result="b" />
          <feSpecularLighting in="b" surfaceScale="2.2" specularConstant="0.75" specularExponent="16" lightingColor="#ffd9d6" result="s">
            <feDistantLight azimuth="235" elevation="42" />
          </feSpecularLighting>
          <feComposite in="s" in2="SourceAlpha" operator="in" result="s2" />
          <feComposite in="SourceGraphic" in2="s2" operator="arithmetic" k1="0" k2="1" k3="0.55" k4="0" result="lit" />
          <feDropShadow in="lit" dx="0.35" dy="0.9" stdDeviation="0.7" floodColor="#1d0207" floodOpacity="0.75" />
        </filter>
        <filter id="flapShadow" x="-5%" y="-5%" width="110%" height="120%">
          <feDropShadow dx="0" dy="1.6" stdDeviation="2.2" floodColor="#1d0207" floodOpacity="0.55" />
        </filter>
        <linearGradient id="flapShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.12" />
        </linearGradient>
      </defs>
      <pattern id="paperPat" patternUnits="userSpaceOnUse" width="110" height="110">
        <rect width="110" height="110" fill="#5e1622" />
        <image href="/images/bn/paper-burgundy.webp" width="110" height="110" />
      </pattern>
      {fill && (
        <>
          <path
            d={`M-400 -400 L600 -400 L600 ${ay} L${200 - ax} ${ay} L${cx} ${cy} L${ax} ${ay} L-400 ${ay} Z`}
            fill="url(#paperPat)"
            filter="url(#flapShadow)"
          />
          <path d={`M-400 -400 L600 -400 L600 ${ay} L${200 - ax} ${ay} L${cx} ${cy} L${ax} ${ay} L-400 ${ay} Z`} fill="url(#flapShade)" />
        </>
      )}
      <g filter="url(#emboss)">
        <LaceArm arm={arm} color={color} dark={dark} />
        <g transform="translate(200 0) scale(-1 1)">
          <LaceArm arm={armR} color={color} dark={dark} />
        </g>
      </g>
    </svg>
  )
}

export function Seal({ initials, className = '' }) {
  return (
    <div className={`seal ${className}`}>
      <svg viewBox="0 0 100 124" aria-hidden="true">
        <defs>
          <radialGradient id="pearl" cx="42%" cy="36%" r="70%">
            <stop offset="0" stopColor="#fff6f4" stopOpacity="0.85" />
            <stop offset="0.55" stopColor="#ecd3d3" stopOpacity="0.62" />
            <stop offset="1" stopColor="#c99da2" stopOpacity="0.55" />
          </radialGradient>
          <filter id="sealEmb">
            <feGaussianBlur in="SourceAlpha" stdDeviation="0.7" result="b" />
            <feSpecularLighting in="b" surfaceScale="2" specularConstant="0.8" specularExponent="14" lightingColor="#fff" result="s">
              <feDistantLight azimuth="235" elevation="45" />
            </feSpecularLighting>
            <feComposite in="s" in2="SourceAlpha" operator="in" result="s2" />
            <feComposite in="SourceGraphic" in2="s2" operator="arithmetic" k2="1" k3="0.6" />
          </filter>
        </defs>
        <path
          d="M50 3C72 2 92 22 95 52c3 34-14 66-44 69C21 124 4 98 5 64 6 30 24 4 50 3Z"
          fill="url(#pearl)"
          stroke="rgba(255,255,255,0.55)"
          strokeWidth="1.2"
        />
        <g filter="url(#sealEmb)" fill="none" stroke="rgba(140,60,72,0.45)" strokeWidth="0.9">
          <ellipse cx="50" cy="62" rx="34" ry="44" />
          <ellipse cx="50" cy="62" rx="30.5" ry="40" strokeDasharray="1 1.6" />
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d="M50 22 q5 7 0 14 q-5 -7 0 -14Z" transform={`rotate(${i * 45 - 0} 50 62) translate(0 -2)`} opacity="0.35" />
          ))}
          <path d="M28 92 q22 10 44 0" />
          <path d="M33 98 q17 7 34 0" strokeDasharray="1 1.4" />
        </g>
      </svg>
      <span className="seal-mono">
        {initials[0]}
        <i>&amp;</i>
        {initials[1]}
      </span>
    </div>
  )
}

// Slim line-art tulip sprig.
export function Tulip({ className = '', flip = false }) {
  return (
    <svg className={`tulip ${className}`} viewBox="0 0 60 140" aria-hidden="true" style={flip ? { transform: 'scaleX(-1)' } : undefined}>
      <g fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M30 134 C30 110 28 84 31 52" />
        <path d="M30 120 C18 110 10 92 12 70 C22 82 28 98 30 116" fill="currentColor" fillOpacity="0.08" />
        <path d="M31 100 C42 92 49 78 48 62 C39 70 33 82 31 96" fill="currentColor" fillOpacity="0.08" />
        <path d="M31 52 C22 50 17 40 18 24 C24 30 28 33 31 34 C34 33 38 30 44 24 C45 40 40 50 31 52Z" fill="currentColor" fillOpacity="0.12" />
        <path d="M31 34 C27 26 28 16 31 10 C34 16 35 26 31 34" fill="currentColor" fillOpacity="0.18" />
      </g>
    </svg>
  )
}

export function Divider({ className = '' }) {
  return (
    <svg className={`divider ${className}`} viewBox="0 0 220 20" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round">
        <path d="M6 10 H88" />
        <path d="M132 10 H214" />
        <path d="M96 10 c4 -7 10 -7 14 0 c4 7 10 7 14 0" />
        <path d="M96 10 c4 7 10 7 14 0 c4 -7 10 -7 14 0" opacity="0.6" />
      </g>
      <circle cx="110" cy="10" r="1.8" fill="currentColor" />
      <circle cx="90" cy="10" r="1.1" fill="currentColor" />
      <circle cx="130" cy="10" r="1.1" fill="currentColor" />
    </svg>
  )
}
