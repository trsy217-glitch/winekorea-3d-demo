import * as THREE from 'three'

/* ---------- 캔버스 헬퍼 ---------- */
export function cv(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return { c, x: c.getContext('2d') }
}

export function toTexture(c, { repeat = [1, 1], srgb = true, aniso = 4 } = {}) {
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(repeat[0], repeat[1])
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace
  t.anisotropy = aniso
  return t
}

const rnd = (a, b) => a + Math.random() * (b - a)

function grain(x, w, h, n, alpha = 0.06, size = 2) {
  for (let i = 0; i < n; i++) {
    x.fillStyle = `rgba(${Math.random() > 0.5 ? 255 : 0},${Math.random() > 0.5 ? 255 : 0},${Math.random() > 0.5 ? 255 : 0},${alpha * Math.random()})`
    x.fillRect(Math.random() * w, Math.random() * h, rnd(1, size), rnd(1, size))
  }
}

/* ---------- 석재 (토굴 벽) ---------- */
export function stoneTexture({ base = '#4a3a2e', light = '#6f5b49' } = {}) {
  const w = 512, h = 512
  const { c, x } = cv(w, h)
  x.fillStyle = base
  x.fillRect(0, 0, w, h)

  // 거친 석회암 블록 줄눈
  const rows = 8
  const rh = h / rows
  for (let r = 0; r < rows; r++) {
    let px = -rnd(0, 70)
    while (px < w) {
      const bw = rnd(50, 110)
      const v = rnd(-14, 18)
      x.fillStyle = shade(light, v)
      x.beginPath()
      roundRect(x, px + 1.5, r * rh + 1.5, bw - 3, rh - 3, 4)
      x.fill()
      // 표면 얼룩
      for (let i = 0; i < 8; i++) {
        x.fillStyle = `rgba(0,0,0,${rnd(0.02, 0.08)})`
        x.beginPath()
        x.arc(px + rnd(4, bw - 4), r * rh + rnd(4, rh - 4), rnd(2, 10), 0, Math.PI * 2)
        x.fill()
      }
      px += bw
    }
  }
  grain(x, w, h, 5000, 0.09, 2)
  return toTexture(c, { repeat: [3, 2] })
}

/* ---------- 바닥 석재 ---------- */
export function stoneFloorTexture({ base = '#39312a', line = '#241d18' } = {}) {
  const w = 512, h = 512
  const { c, x } = cv(w, h)
  x.fillStyle = base
  x.fillRect(0, 0, w, h)
  const n = 4
  const s = w / n
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      x.fillStyle = shade(base, rnd(-3, 5))
      x.fillRect(i * s + 2, j * s + 2, s - 4, s - 4)
      for (let k = 0; k < 26; k++) {
        x.fillStyle = `rgba(255,255,255,${rnd(0.004, 0.018)})`
        x.beginPath()
        x.arc(i * s + rnd(0, s), j * s + rnd(0, s), rnd(3, 22), 0, Math.PI * 2)
        x.fill()
      }
    }
  }
  x.strokeStyle = line
  x.lineWidth = 3
  for (let i = 0; i <= n; i++) {
    x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, h); x.stroke()
    x.beginPath(); x.moveTo(0, i * s); x.lineTo(w, i * s); x.stroke()
  }
  grain(x, w, h, 4000, 0.07, 2)
  return toTexture(c, { repeat: [4, 8] })
}

/* ---------- 오크 목재 ---------- */
export function woodTexture({ base = '#6b4a2e', dark = '#3d2817', plank = true } = {}) {
  const w = 512, h = 512
  const { c, x } = cv(w, h)
  x.fillStyle = base
  x.fillRect(0, 0, w, h)
  // 나뭇결
  for (let i = 0; i < 420; i++) {
    const y = Math.random() * h
    x.strokeStyle = `rgba(${Math.random() > 0.5 ? 0 : 255},${Math.random() > 0.5 ? 0 : 230},200,${rnd(0.01, 0.05)})`
    x.lineWidth = rnd(0.6, 2.4)
    x.beginPath()
    x.moveTo(0, y)
    for (let px = 0; px <= w; px += 32) x.lineTo(px, y + Math.sin((px + i) * 0.02) * rnd(1, 4))
    x.stroke()
  }
  if (plank) {
    x.strokeStyle = dark
    x.lineWidth = 3
    for (let i = 0; i <= 6; i++) {
      x.beginPath(); x.moveTo(0, (i * h) / 6); x.lineTo(w, (i * h) / 6); x.stroke()
    }
  }
  grain(x, w, h, 2200, 0.05, 1.5)
  return toTexture(c, { repeat: [2, 2] })
}

/* ---------- 대리석 ---------- */
export function marbleTexture({ base = '#efe9e0', vein = '#b9a58d' } = {}) {
  const w = 512, h = 512
  const { c, x } = cv(w, h)
  const g = x.createLinearGradient(0, 0, w, h)
  g.addColorStop(0, base)
  g.addColorStop(0.5, shade(base, 6))
  g.addColorStop(1, shade(base, -4))
  x.fillStyle = g
  x.fillRect(0, 0, w, h)
  for (let i = 0; i < 26; i++) {
    x.strokeStyle = `rgba(120,96,72,${rnd(0.04, 0.16)})`
    x.lineWidth = rnd(0.5, 2.6)
    x.beginPath()
    let px = rnd(-100, w), py = rnd(-50, h)
    x.moveTo(px, py)
    for (let k = 0; k < 9; k++) {
      px += rnd(30, 90)
      py += rnd(-40, 60)
      x.bezierCurveTo(px - 40, py - 20, px - 10, py + 30, px, py)
    }
    x.stroke()
  }
  grain(x, w, h, 1600, 0.03, 1)
  return toTexture(c, { repeat: [1, 1] })
}

/* ---------- 잔디 ---------- */
export function grassTexture() {
  const w = 512, h = 512
  const { c, x } = cv(w, h)
  x.fillStyle = '#455a2c'
  x.fillRect(0, 0, w, h)
  for (let i = 0; i < 6000; i++) {
    x.strokeStyle = `rgba(${rnd(52, 116)},${rnd(88, 152)},${rnd(34, 78)},${rnd(0.1, 0.5)})`
    x.lineWidth = rnd(0.5, 1.6)
    const px = Math.random() * w, py = Math.random() * h
    x.beginPath(); x.moveTo(px, py); x.lineTo(px + rnd(-2, 2), py - rnd(2, 7)); x.stroke()
  }
  // 마른 흙 패치
  for (let i = 0; i < 14; i++) {
    x.fillStyle = `rgba(120,104,64,${rnd(0.05, 0.14)})`
    x.beginPath()
    x.ellipse(Math.random() * w, Math.random() * h, rnd(10, 36), rnd(6, 20), Math.random() * 3, 0, Math.PI * 2)
    x.fill()
  }
  return toTexture(c, { repeat: [26, 26] })
}

/* ---------- 오크통 옆면 (밴드 포함) ---------- */
export function barrelTexture() {
  const w = 512, h = 256
  const { c, x } = cv(w, h)
  x.fillStyle = '#7a5231'
  x.fillRect(0, 0, w, h)
  for (let i = 0; i < 34; i++) {
    const pw = w / 34
    x.fillStyle = shade('#7a5231', rnd(-18, 18))
    x.fillRect(i * pw, 0, pw - 1, h)
  }
  for (let i = 0; i < 900; i++) {
    x.strokeStyle = `rgba(40,24,12,${rnd(0.02, 0.1)})`
    x.lineWidth = rnd(0.5, 1.5)
    const px = Math.random() * w
    x.beginPath(); x.moveTo(px, 0); x.lineTo(px + rnd(-3, 3), h); x.stroke()
  }
  // 철제 밴드
  ;[0.1, 0.3, 0.7, 0.9].forEach((p) => {
    const g = x.createLinearGradient(0, p * h - 8, 0, p * h + 8)
    g.addColorStop(0, '#1f1a14')
    g.addColorStop(0.45, '#4a4136')
    g.addColorStop(1, '#171310')
    x.fillStyle = g
    x.fillRect(0, p * h - 6, w, 12)
  })
  return toTexture(c, { repeat: [2, 1] })
}

/* ---------- 와인 물결 ---------- */
export function wineWaterTexture() {
  const w = 512, h = 512
  const { c, x } = cv(w, h)
  const g = x.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w / 2)
  g.addColorStop(0, '#7d2540')
  g.addColorStop(0.6, '#5c1730')
  g.addColorStop(1, '#3d0e21')
  x.fillStyle = g
  x.fillRect(0, 0, w, h)
  for (let i = 0; i < 90; i++) {
    x.strokeStyle = `rgba(255,190,220,${rnd(0.02, 0.09)})`
    x.lineWidth = rnd(0.6, 2)
    x.beginPath()
    const cy = Math.random() * h
    for (let px = 0; px <= w; px += 16) x.lineTo(px, cy + Math.sin(px * 0.05 + i) * 5)
    x.stroke()
  }
  return toTexture(c, { repeat: [1, 1] })
}

/* ---------- 간판·안내판 ---------- */
const KR = '"Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR","NanumGothic",sans-serif'
const SERIF = '"Playfair Display",Georgia,"Times New Roman",serif'

export function signTexture(lines, {
  w = 1024,
  h = 512,
  bg = 'rgba(20,12,9,0.92)',
  fg = '#f3e6cf',
  gold = '#c9a25c',
  border = true,
  serif = true,
  align = 'center',
} = {}) {
  const { c, x } = cv(w, h)
  x.fillStyle = bg
  x.fillRect(0, 0, w, h)

  if (border) {
    x.strokeStyle = gold
    x.lineWidth = 6
    x.strokeRect(18, 18, w - 36, h - 36)
    x.strokeStyle = 'rgba(201,162,92,0.4)'
    x.lineWidth = 2
    x.strokeRect(34, 34, w - 68, h - 68)
  }

  const n = lines.length
  const pad = h * 0.2
  const usable = h - pad * 2
  let y = pad
  lines.forEach((ln, i) => {
    const t = typeof ln === 'string' ? { text: ln } : ln
    const size = t.size || Math.min(usable / n * 0.62, w / (t.text.length * 0.62 + 2))
    x.font = `${t.weight || 600} ${size}px ${t.serif === false || !serif ? KR : SERIF}`
    x.fillStyle = t.color || (i === 0 ? fg : gold)
    x.textAlign = align
    x.textBaseline = 'middle'
    const cx = align === 'center' ? w / 2 : 60
    x.fillText(t.text, cx, y + usable / n / 2)
    y += usable / n
  })
  return toTexture(c, { repeat: [1, 1] })
}

export function productLabelTexture(name, sub, { bg = '#f6f0e4', fg = '#3a2318', accent = '#9c2b45' } = {}) {
  const w = 512, h = 512
  const { c, x } = cv(w, h)
  x.fillStyle = bg
  x.fillRect(0, 0, w, h)
  x.strokeStyle = accent
  x.lineWidth = 5
  x.strokeRect(16, 16, w - 32, h - 32)

  x.textAlign = 'center'
  x.fillStyle = accent
  x.font = `600 30px ${KR}`
  x.fillText(sub, w / 2, 84)

  x.fillStyle = fg
  const nameSize = name.length > 8 ? 54 : 70
  x.font = `700 ${nameSize}px ${KR}`
  wrapText(x, name, w / 2, 210, w - 90, nameSize * 1.2)

  x.strokeStyle = accent
  x.lineWidth = 2
  x.beginPath(); x.moveTo(w / 2 - 60, 330); x.lineTo(w / 2 + 60, 330); x.stroke()

  x.fillStyle = fg
  x.font = `400 28px ${KR}`
  x.fillText('일반식품', w / 2, 386)
  x.fillStyle = 'rgba(58,35,24,0.6)'
  x.font = `400 22px ${KR}`
  x.fillText('효소세상', w / 2, 430)
  return toTexture(c, { repeat: [1, 1] })
}

/* ---------- 스프라이트 (연기·빛무리) ---------- */
export function glowTexture(color = 'rgba(255,220,180,1)') {
  const { c, x } = cv(128, 128)
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, color)
  g.addColorStop(0.35, color.replace(/,[\d.]+\)$/, ',0.45)'))
  g.addColorStop(1, color.replace(/,[\d.]+\)$/, ',0)'))
  x.fillStyle = g
  x.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}

/* ---------- 회벽(플라스터) ---------- */
export function plasterTexture({ base = '#5b3a42', light = '#6d4750' } = {}) {
  const w = 512, h = 512
  const { c, x } = cv(w, h)
  x.fillStyle = base
  x.fillRect(0, 0, w, h)
  for (let i = 0; i < 180; i++) {
    const g = x.createRadialGradient(Math.random() * w, Math.random() * h, 0, Math.random() * w, Math.random() * h, rnd(20, 90))
    g.addColorStop(0, `rgba(${Math.random() > 0.5 ? 255 : 0},${Math.random() > 0.5 ? 240 : 30},${Math.random() > 0.5 ? 220 : 40},${rnd(0.008, 0.03)})`)
    g.addColorStop(1, 'rgba(0,0,0,0)')
    x.fillStyle = g
    x.fillRect(0, 0, w, h)
  }
  for (let i = 0; i < 40; i++) {
    x.strokeStyle = `rgba(255,235,220,${rnd(0.01, 0.035)})`
    x.lineWidth = rnd(0.5, 2)
    x.beginPath()
    x.moveTo(Math.random() * w, 0)
    x.bezierCurveTo(Math.random() * w, h * 0.4, Math.random() * w, h * 0.7, Math.random() * w, h)
    x.stroke()
  }
  grain(x, w, h, 2600, 0.04, 2)
  return toTexture(c, { repeat: [2, 1.4] })
}

/* ---------- 유틸 ---------- */
export function shade(hex, amt) {
  const c = new THREE.Color(hex)
  const h = {}
  c.getHSL(h)
  c.setHSL(h.h, h.s, Math.min(1, Math.max(0, h.l + amt / 100)))
  return `#${c.getHexString()}`
}

export function roundRect(x, px, py, w, h, r) {
  x.beginPath()
  x.moveTo(px + r, py)
  x.arcTo(px + w, py, px + w, py + h, r)
  x.arcTo(px + w, py + h, px, py + h, r)
  x.arcTo(px, py + h, px, py, r)
  x.arcTo(px, py, px + w, py, r)
  x.closePath()
}

export function wrapText(x, text, cx, y, maxW, lineH) {
  const words = text.split(' ')
  let line = ''
  let yy = y
  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (x.measureText(test).width > maxW && line) {
      x.fillText(line, cx, yy)
      line = w
      yy += lineH
    } else line = test
  }
  if (line) x.fillText(line, cx, yy)
}
