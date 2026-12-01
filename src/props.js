import * as THREE from 'three'
import { barrelTexture, woodTexture, productLabelTexture, glowTexture } from './tex.js'

/* ---------- 공용 머티리얼 ---------- */
const cache = {}
export function mat(key, make) {
  if (!cache[key]) cache[key] = make()
  return cache[key]
}

export const M = {
  oak: () => mat('oak', () => new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.75, metalness: 0.05 })),
  darkWood: () =>
    mat('darkWood', () =>
      new THREE.MeshStandardMaterial({ map: woodTexture({ base: '#4a3020' }), roughness: 0.7, metalness: 0.05 }),
    ),
  brass: () => mat('brass', () => new THREE.MeshStandardMaterial({ color: 0xc9a25c, roughness: 0.32, metalness: 0.9 })),
  iron: () => mat('iron', () => new THREE.MeshStandardMaterial({ color: 0x2a2a2c, roughness: 0.5, metalness: 0.8 })),
  glass: () =>
    mat('glass', () =>
      new THREE.MeshPhysicalMaterial({
        color: 0x2a1a20,
        roughness: 0.08,
        metalness: 0,
        transmission: 0.55,
        thickness: 0.4,
        transparent: true,
        opacity: 0.92,
      }),
    ),
}

/* ---------- 오크통 ---------- */
export function makeBarrel({ r = 0.42, h = 1.0, withText = false } = {}) {
  const g = new THREE.Group()
  const pts = []
  const N = 12
  for (let i = 0; i <= N; i++) {
    const t = i / N
    const y = -h / 2 + t * h
    const rad = r * (0.86 + 0.14 * Math.sin(Math.PI * t))
    pts.push(new THREE.Vector2(rad, y))
  }
  const body = new THREE.Mesh(
    new THREE.LatheGeometry(pts, 24),
    new THREE.MeshStandardMaterial({ map: barrelTexture(), roughness: 0.72, metalness: 0.06 }),
  )
  body.castShadow = true
  body.receiveShadow = true
  g.add(body)

  for (const y of [-h * 0.34, 0, h * 0.34]) {
    const rad = r * (0.86 + 0.14 * Math.sin(Math.PI * (0.5 + y / h)))
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(rad * 1.005, 0.018, 6, 26), M.iron())
    hoop.rotation.x = Math.PI / 2
    hoop.position.y = y
    g.add(hoop)
  }

  const lid = new THREE.Mesh(new THREE.CircleGeometry(r * 0.87, 24), M.darkWood())
  lid.rotation.x = -Math.PI / 2
  lid.position.y = h / 2 + 0.001
  g.add(lid)

  if (withText) {
    const tex = productLabelTexture('CHÂTEAU MANI', 'OAK BARREL', { bg: '#e8dcc4', accent: '#6d2b3c' })
    const plate = new THREE.Mesh(
      new THREE.PlaneGeometry(0.28, 0.28),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }),
    )
    plate.position.set(0, 0, r * 0.995)
    g.add(plate)
  }
  return g
}

/* ---------- 와인병 ---------- */
export function makeWineBottle({ label = 'CHÂTEAU MANI', color = 0x32141c, height = 0.32 } = {}) {
  const g = new THREE.Group()
  const s = height / 0.32
  const pts = [
    [0.0, 0], [0.042, 0], [0.045, 0.01], [0.045, 0.17], [0.04, 0.2],
    [0.02, 0.235], [0.016, 0.26], [0.016, 0.29], [0.019, 0.295], [0.0, 0.297],
  ].map(([x, y]) => new THREE.Vector2(x * s, y * s))

  const bottle = new THREE.Mesh(
    new THREE.LatheGeometry(pts, 20),
    new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.12,
      metalness: 0.05,
      clearcoat: 0.8,
      clearcoatRoughness: 0.1,
    }),
  )
  g.add(bottle)

  const tex = productLabelTexture(label.split(' ')[0], label.split(' ').slice(1).join(' ') || 'WINE', {
    bg: '#f1e6d2',
    accent: '#7a1f34',
  })
  const lbl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0452 * s, 0.0452 * s, 0.085 * s, 20, 1, true),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }),
  )
  lbl.position.y = 0.1 * s
  g.add(lbl)

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.019 * s, 0.019 * s, 0.035 * s, 14), M.brass())
  cap.position.y = 0.28 * s
  g.add(cap)
  return g
}

/* ---------- 효소세상 제품 (병) ---------- */
export function makeProductBottle({ name = '오륜미네랄', sub = 'MINERAL WATER', height = 0.3, tint = 0xdfe9ee } = {}) {
  const g = new THREE.Group()
  const s = height / 0.3
  const pts = [
    [0, 0], [0.055, 0], [0.058, 0.02], [0.058, 0.2], [0.05, 0.23],
    [0.025, 0.25], [0.022, 0.28], [0.024, 0.29], [0, 0.29],
  ].map(([x, y]) => new THREE.Vector2(x * s, y * s))

  const body = new THREE.Mesh(
    new THREE.LatheGeometry(pts, 22),
    new THREE.MeshPhysicalMaterial({
      color: tint,
      roughness: 0.18,
      metalness: 0.02,
      transmission: 0.35,
      thickness: 0.3,
      transparent: true,
      opacity: 0.95,
    }),
  )
  g.add(body)

  const tex = productLabelTexture(name, sub, { bg: '#f7f2e7', accent: '#2c6b5f' })
  const lbl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0585 * s, 0.0585 * s, 0.13 * s, 22, 1, true),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }),
  )
  lbl.position.y = 0.1 * s
  g.add(lbl)

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.025 * s, 0.025 * s, 0.028 * s, 16), M.brass())
  cap.position.y = 0.285 * s
  g.add(cap)
  return g
}

/* ---------- 제품 박스 ---------- */
export function makeProductBox({ name = '하루 1.3핏', sub = '30 DAYS', w = 0.24, h = 0.3, d = 0.1 } = {}) {
  const tex = productLabelTexture(name, sub, { bg: '#f4e9d6', accent: '#8a4a1f' })
  const side = new THREE.MeshStandardMaterial({ color: 0xe7d9c0, roughness: 0.8 })
  const front = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, side, side, front, side])
  box.castShadow = true
  return box
}

/* ---------- 유리 시음잔 ---------- */
export function makeGlass() {
  const g = new THREE.Group()
  const pts = [
    [0, 0], [0.03, 0], [0.032, 0.004], [0.008, 0.008], [0.006, 0.055],
    [0.03, 0.07], [0.042, 0.09], [0.045, 0.13], [0.042, 0.145], [0, 0.145],
  ].map(([x, y]) => new THREE.Vector2(x, y))
  const glass = new THREE.Mesh(
    new THREE.LatheGeometry(pts, 20),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.9,
      thickness: 0.2,
      roughness: 0.05,
      transparent: true,
      opacity: 0.4,
      side: THREE.DoubleSide,
    }),
  )
  g.add(glass)
  const wine = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.03, 0.035, 18),
    new THREE.MeshPhysicalMaterial({ color: 0x63142b, roughness: 0.15, transmission: 0.4, thickness: 0.2 }),
  )
  wine.position.y = 0.085
  g.add(wine)
  return g
}

/* ---------- 스툴 ---------- */
export function makeStool({ h = 0.46, r = 0.2 } = {}) {
  const g = new THREE.Group()
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.05, 20), new THREE.MeshStandardMaterial({ color: 0x7a5636, roughness: 0.62 }))
  seat.position.y = h
  seat.castShadow = true
  g.add(seat)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, h, 8), new THREE.MeshStandardMaterial({ color: 0x4a3020, roughness: 0.8 }))
    leg.position.set(Math.cos(a) * r * 0.62, h / 2, Math.sin(a) * r * 0.62)
    leg.rotation.z = Math.cos(a) * 0.09
    leg.rotation.x = -Math.sin(a) * 0.09
    leg.castShadow = true
    g.add(leg)
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.6, 0.012, 6, 20), M.iron())
  ring.rotation.x = Math.PI / 2
  ring.position.y = h * 0.35
  g.add(ring)
  return g
}

/* ---------- 등불 ---------- */
export function makeLantern({ color = 0xffb877, height = 0.3, light = false, intensity = 5, distance = 6 } = {}) {
  const g = new THREE.Group()
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.02, 16), M.iron())
  g.add(base)
  const cage = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, height, 12, 1, true), M.iron())
  cage.position.y = height / 2
  g.add(cage)
  const core = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, height * 0.62, 12),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2.2, roughness: 0.4 }),
  )
  core.position.y = height / 2
  g.add(core)
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.08, 12), M.iron())
  top.position.y = height + 0.02
  g.add(top)
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture('rgba(255,196,130,0.9)'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.55,
    }),
  )
  halo.scale.set(0.9, 0.9, 1)
  halo.position.y = height / 2
  g.add(halo)

  if (light) {
    const pl = new THREE.PointLight(color, intensity, distance, 2)
    pl.position.y = height / 2
    g.add(pl)
  }
  return g
}

/* ---------- 화분 ---------- */
export function makePlanter({ r = 0.28 } = {}) {
  const g = new THREE.Group()
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.78, 0.32, 16), M.oak())
  pot.position.y = 0.16
  pot.castShadow = true
  g.add(pot)
  const bush = new THREE.Mesh(
    new THREE.IcosahedronGeometry(r * 1.1, 1),
    new THREE.MeshStandardMaterial({ color: 0x6b7f52, roughness: 0.95, flatShading: true }),
  )
  bush.position.y = 0.44
  bush.scale.set(1, 0.8, 1)
  bush.castShadow = true
  g.add(bush)
  const flowers = new THREE.Mesh(
    new THREE.IcosahedronGeometry(r * 0.55, 0),
    new THREE.MeshStandardMaterial({ color: 0x9b86b8, roughness: 0.9, flatShading: true }),
  )
  flowers.position.y = 0.58
  g.add(flowers)
  return g
}

/* ---------- 벽 액자 ---------- */
export function makeFrame(tex, w = 1.2, h = 0.8) {
  const g = new THREE.Group()
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, h + 0.08, 0.04), M.brass())
  g.add(frame)
  const pic = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75 }),
  )
  pic.position.z = 0.025
  g.add(pic)
  return g
}
