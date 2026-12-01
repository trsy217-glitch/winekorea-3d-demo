import * as THREE from 'three'
import { marbleTexture, stoneTexture, plasterTexture, woodTexture, signTexture, productLabelTexture, glowTexture } from '../tex.js'
import { makeWineBottle, makeProductBottle, makeProductBox, makeGlass, makeStool, makeLantern, makePlanter, M } from '../props.js'

/* 04 샤토마니 × 효소세상 웰니스 라운지 — 시음 카운터 · 발효 제품 진열 */
export function buildLounge() {
  const group = new THREE.Group()
  const interactives = []
  const updaters = []

  const RW = 15
  const RD = 10
  const RH = 3.6

  /* ---------- 바닥 ---------- */
  const marb = marbleTexture({ base: '#efe7db', vein: '#b9a487' })
  marb.repeat.set(5, 3.5)
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(RW, RD),
    new THREE.MeshStandardMaterial({ map: marb, roughness: 0.35, metalness: 0.08 }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  group.add(floor)

  // 중앙 러그 (짙은 와인색)
  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(6.6, 3.6),
    new THREE.MeshStandardMaterial({ color: 0x43121f, roughness: 0.95 }),
  )
  rug.rotation.x = -Math.PI / 2
  rug.position.set(0, 0.01, 1.4)
  group.add(rug)

  /* ---------- 벽 ---------- */
  const wallTex = plasterTexture({ base: '#cbb99c', light: '#e0d0b2' })
  wallTex.repeat.set(3, 1.5)
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.9 })

  const back = new THREE.Mesh(new THREE.PlaneGeometry(RW, RH), wallMat)
  back.position.set(0, RH / 2, -RD / 2)
  back.receiveShadow = true
  group.add(back)

  for (const sx of [-1, 1]) {
    const side = new THREE.Mesh(new THREE.PlaneGeometry(RD, RH), wallMat)
    side.position.set((sx * RW) / 2, RH / 2, 0)
    side.rotation.y = (-sx * Math.PI) / 2
    group.add(side)
  }

  // 우드 웨인스코트
  const wainTex = woodTexture({ base: '#6d4a2f', dark: '#3d2817' })
  wainTex.repeat.set(6, 1)
  for (const [x, z, ry, w] of [
    [0, -RD / 2 + 0.04, 0, RW],
    [-RW / 2 + 0.04, 0, Math.PI / 2, RD],
    [RW / 2 - 0.04, 0, -Math.PI / 2, RD],
  ]) {
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(w, 1.05, 0.07),
      new THREE.MeshStandardMaterial({ map: wainTex, roughness: 0.7 }),
    )
    panel.position.set(x, 0.55, z)
    panel.rotation.y = ry
    group.add(panel)
    const rail = new THREE.Mesh(new THREE.BoxGeometry(w, 0.07, 0.11), M.brass())
    rail.position.set(x, 1.11, z)
    rail.rotation.y = ry
    group.add(rail)
  }

  // 천장
  const ceil = new THREE.Mesh(
    new THREE.PlaneGeometry(RW, RD),
    new THREE.MeshStandardMaterial({ map: woodTexture({ base: '#2e2016' }), roughness: 1, side: THREE.DoubleSide }),
  )
  ceil.rotation.x = Math.PI / 2
  ceil.position.y = RH
  group.add(ceil)

  /* ---------- 카운터 ---------- */
  const counterW = 7.4
  const bodyMat = new THREE.MeshStandardMaterial({ map: woodTexture({ base: '#4a2c22', dark: '#2a1712' }), roughness: 0.55 })
  const counter = new THREE.Mesh(new THREE.BoxGeometry(counterW, 0.98, 0.9), bodyMat)
  counter.position.set(0, 0.49, -2.3)
  counter.castShadow = true
  counter.receiveShadow = true
  group.add(counter)

  const topTex = marbleTexture({ base: '#f3ece0', vein: '#bda98b' })
  topTex.repeat.set(2, 0.6)
  const top = new THREE.Mesh(
    new THREE.BoxGeometry(counterW + 0.3, 0.09, 1.12),
    new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.22, metalness: 0.12 }),
  )
  top.position.set(0, 1.025, -2.3)
  top.castShadow = true
  group.add(top)

  const goldStrip = new THREE.Mesh(new THREE.BoxGeometry(counterW + 0.31, 0.02, 1.13), M.brass())
  goldStrip.position.set(0, 0.975, -2.3)
  group.add(goldStrip)

  // 카운터 전면 패널 홈
  for (let i = -3; i <= 3; i++) {
    const groove = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.8, 0.02), M.brass())
    groove.position.set(i * 1.02, 0.5, -1.84)
    group.add(groove)
  }

  /* ---------- 진열장 ---------- */
  const shelfZ = -4.55
  const shelfMat = new THREE.MeshStandardMaterial({ map: woodTexture({ base: '#3a2418' }), roughness: 0.8 })
  const shelfW = 7.4
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(shelfW, 2.5, 0.42), shelfMat)
  cabinet.position.set(0, 1.32, shelfZ - 0.24)
  group.add(cabinet)

  const shelfYs = [1.18, 1.78, 2.38]
  shelfYs.forEach((y) => {
    const shelf = new THREE.Mesh(
      new THREE.BoxGeometry(shelfW - 0.2, 0.05, 0.46),
      new THREE.MeshStandardMaterial({ map: woodTexture({ base: '#5a3a26' }), roughness: 0.6 }),
    )
    shelf.position.set(0, y, shelfZ)
    group.add(shelf)

    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(shelfW - 0.3, 0.012, 0.03),
      new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffbc78, emissiveIntensity: 2.4 }),
    )
    strip.position.set(0, y + 0.028, shelfZ - 0.2)
    group.add(strip)
  })

  // 진열 와인병
  const wineXs = [-3.0, -2.55, -2.1, -1.65, 1.65, 2.1, 2.55, 3.0]
  wineXs.forEach((x, i) => {
    const b = makeWineBottle({ label: `CHÂTEAU MANI ${2018 + (i % 4)}`, color: 0x2c1219 })
    b.position.set(x, 1.21 + (i % 2 === 0 ? 0 : 0), shelfZ)
    b.scale.setScalar(0.95)
    group.add(b)
  })

  // 진열 제품 박스 / 병
  const fitBox = makeProductBox({ name: '하루 1.3핏', sub: '30 DAYS', w: 0.34, h: 0.42, d: 0.12 })
  fitBox.position.set(-0.95, 1.42, shelfZ)
  group.add(fitBox)
  const fitBox2 = makeProductBox({ name: '하루 1.3핏', sub: '3 DAYS', w: 0.3, h: 0.36, d: 0.11 })
  fitBox2.position.set(-0.45, 1.39, shelfZ)
  group.add(fitBox2)
  const biome = makeProductBottle({ name: '클린바이옴', sub: 'FERMENTED', height: 0.34, tint: 0xd9c6b0 })
  biome.position.set(0.25, 1.21, shelfZ)
  group.add(biome)
  const mineral = makeProductBottle({ name: '오륜미네랄', sub: 'MINERAL WATER', height: 0.36, tint: 0xd8e6ea })
  mineral.position.set(0.95, 1.21, shelfZ)
  group.add(mineral)

  /* ---------- 카운터 위 시음 세팅 ---------- */
  const counterBottle = makeWineBottle({ label: 'CHÂTEAU MANI', color: 0x2c1219, height: 0.36 })
  counterBottle.position.set(-1.15, 1.07, -2.35)
  counterBottle.scale.setScalar(1.35)
  counterBottle.userData.id = 'product:wine'
  group.add(counterBottle)
  interactives.push({ mesh: counterBottle, id: 'product:wine', cursor: '샤토마니 와인' })

  const cMineral = makeProductBottle({ name: '오륜미네랄', sub: 'MINERAL WATER', height: 0.34 })
  cMineral.position.set(1.2, 1.07, -2.45)
  cMineral.scale.setScalar(1.3)
  cMineral.userData.id = 'product:mineral'
  group.add(cMineral)
  interactives.push({ mesh: cMineral, id: 'product:mineral', cursor: '오륜미네랄' })

  const cFit = makeProductBox({ name: '하루 1.3핏', sub: '30 DAYS', w: 0.3, h: 0.38, d: 0.13 })
  cFit.position.set(2.15, 1.26, -2.5)
  cFit.scale.setScalar(1.25)
  cFit.rotation.y = -0.3
  cFit.userData.id = 'product:fit'
  group.add(cFit)
  interactives.push({ mesh: cFit, id: 'product:fit', cursor: '하루 1.3핏' })

  const cBiome = makeProductBottle({ name: '클린바이옴', sub: 'FERMENTED', height: 0.32, tint: 0xd9c6b0 })
  cBiome.position.set(2.95, 1.07, -2.4)
  cBiome.scale.setScalar(1.3)
  cBiome.userData.id = 'product:biome'
  group.add(cBiome)
  interactives.push({ mesh: cBiome, id: 'product:biome', cursor: '클린바이옴' })

  // 잔 · 얼음 양동이
  for (const gx of [-0.45, -0.05, 0.35]) {
    const gl = makeGlass()
    gl.position.set(gx, 1.07, -2.05)
    group.add(gl)
  }
  const iceBucket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.18, 0.32, 18, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xc9a25c, roughness: 0.25, metalness: 0.9, side: THREE.DoubleSide }),
  )
  iceBucket.position.set(-2.5, 1.23, -2.35)
  group.add(iceBucket)

  /* ---------- 스툴 (카운터를 향해) ---------- */
  for (const sx of [-2.4, -0.8, 0.8, 2.4]) {
    const st = makeStool({ h: 0.58, r: 0.21 })
    st.position.set(sx, 0, -1.35)
    st.rotation.y = Math.PI // 좌석이 카운터(-z)를 향함
    group.add(st)
  }

  /* ---------- 벽 사인 ---------- */
  const signTex = signTexture(
    [
      { text: 'CHÂTEAU MANI × 효소세상', size: 96, serif: false },
      { text: 'WELLNESS LOUNGE · 와인과 발효가 만나는 자리', size: 44, serif: false, color: '#d8bb8f' },
    ],
    { w: 1400, h: 360, bg: 'rgba(34,18,22,0.94)' },
  )
  const wallSign = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 1.44),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.7 }),
  )
  wallSign.position.set(0, 3.0, -RD / 2 + 0.06)
  group.add(wallSign)

  // 좌측 벽 아치 액자
  const posterTex = signTexture(
    [
      { text: 'TERROIR', size: 88 },
      { text: '영동 · YOUNG DONG', size: 40, serif: false, color: '#e0c69c' },
      { text: '와인과 효소, 같은 발효의 언어', size: 34, serif: false, color: '#cdae86' },
    ],
    { w: 800, h: 1000, bg: '#f1e7d6', fg: '#4a2a1c', border: false },
  )
  const poster = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.9),
    new THREE.MeshStandardMaterial({ map: posterTex, roughness: 0.8 }),
  )
  poster.position.set(-RW / 2 + 0.07, 2.0, -0.4)
  poster.rotation.y = Math.PI / 2
  group.add(poster)

  /* ---------- 조명 ---------- */
  group.add(new THREE.HemisphereLight(0xffe9cf, 0x2a1a16, 0.95))
  const key = new THREE.PointLight(0xffcf9a, 20, 15, 2)
  key.position.set(0, 2.55, -0.4)
  group.add(key)
  const left = new THREE.PointLight(0xffd6ae, 26, 12, 2)
  left.position.set(-4.6, 2.6, 1.6)
  group.add(left)
  const right = new THREE.PointLight(0xffd6ae, 26, 12, 2)
  right.position.set(4.6, 2.6, 1.6)
  group.add(right)
  const shelfLight = new THREE.PointLight(0xffc28a, 16, 6, 2)
  shelfLight.position.set(0, 2.2, -4.0)
  group.add(shelfLight)

  // 펜던트 3
  for (const px of [-2.4, 0, 2.4]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.85, 6), M.iron())
    cord.position.set(px, RH - 0.45, -1.9)
    group.add(cord)
    const shade = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0xc9a25c, roughness: 0.3, metalness: 0.85, side: THREE.DoubleSide }),
    )
    shade.position.set(px, RH - 0.88, -1.9)
    shade.rotation.x = Math.PI
    group.add(shade)
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xffe4bb, emissive: 0xffc98a, emissiveIntensity: 4 }),
    )
    bulb.position.set(px, RH - 1.02, -1.9)
    group.add(bulb)
  }

  // 카운터 아래 무드 조명
  const underGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(counterW, 0.05),
    new THREE.MeshBasicMaterial({ color: 0xffb066, transparent: true, opacity: 0.5 }),
  )
  underGlow.rotation.x = Math.PI / 2
  underGlow.position.set(0, 0.02, -1.86)
  group.add(underGlow)

  /* ---------- 소품 ---------- */
  const lamp = makeLantern({ height: 0.34, light: false })
  lamp.position.set(-6.6, 0, -3.4)
  group.add(lamp)

  for (const [px, pz] of [[-6.8, 3.6], [6.8, 3.6], [-6.8, -3.6], [6.8, -3.6]]) {
    const p = makePlanter({ r: 0.36 })
    p.position.set(px, 0, pz)
    group.add(p)
  }

  /* ---------- 경계 ---------- */
  const bounds = { minX: -6.8, maxX: 6.8, minZ: -3.9, maxZ: 4.35, minY: 1.2, maxY: 2.2 }
  const colliders = [
    { x: -2.4, z: -2.3, r: 1.5 },
    { x: 0, z: -2.3, r: 1.5 },
    { x: 2.4, z: -2.3, r: 1.5 },
    { x: -2.4, z: -1.35, r: 0.45 },
    { x: -0.8, z: -1.35, r: 0.45 },
    { x: 0.8, z: -1.35, r: 0.45 },
    { x: 2.4, z: -1.35, r: 0.45 },
  ]

  const pose = { pos: [0, 1.62, 4.3], target: [0, 1.15, -3.2] }

  return {
    id: 'lounge',
    group,
    bounds,
    colliders,
    pose,
    floor,
    interactives,
    update: (dt) => updaters.forEach((u) => u(dt)),
    fog: { color: 0x1d1310, near: 10, far: 30 },
  }
}
