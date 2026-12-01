import * as THREE from 'three'
import { woodTexture, stoneTexture, signTexture, wineWaterTexture, glowTexture, plasterTexture, cv, toTexture } from '../tex.js'
import { makeStool, makeLantern, makePlanter, makeGlass, M } from '../props.js'

/* 03 와인 족욕 체험장 — 보랏빛 온기 · 오크 통 족욕 · 안내 배너 */
export function buildFootbath() {
  const group = new THREE.Group()
  const interactives = []
  const updaters = []

  const RW = 13
  const RD = 9
  const RH = 3.3

  /* ---------- 바닥 ---------- */
  const deckTex = woodTexture({ base: '#8a6844', dark: '#4d3620' })
  deckTex.repeat.set(6, 5)
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(RW, RD),
    new THREE.MeshStandardMaterial({ map: deckTex, roughness: 0.72 }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  group.add(floor)

  /* ---------- 벽 ---------- */
  const plasterTex = plasterTexture({ base: '#5e3c45', light: '#6f4a53' })
  const wallMat = new THREE.MeshStandardMaterial({ map: plasterTex, roughness: 0.95 })

  const back = new THREE.Mesh(new THREE.PlaneGeometry(RW, RH), wallMat)
  back.position.set(0, RH / 2, -RD / 2)
  back.receiveShadow = true
  group.add(back)

  for (const sx of [-1, 1]) {
    const side = new THREE.Mesh(new THREE.PlaneGeometry(RD, RH), wallMat)
    side.position.set((sx * RW) / 2, RH / 2, 0)
    side.rotation.y = (-sx * Math.PI) / 2
    side.receiveShadow = true
    group.add(side)
  }

  // 우드 하부 패널
  for (const [x, z, ry, w] of [[0, -RD / 2 + 0.03, 0, RW], [-RW / 2 + 0.03, 0, Math.PI / 2, RD], [RW / 2 - 0.03, 0, -Math.PI / 2, RD]]) {
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(w, 1.05, 0.06),
      new THREE.MeshStandardMaterial({ map: woodTexture({ base: '#6a4a2f' }), roughness: 0.8 }),
    )
    panel.position.set(x, 0.55, z)
    panel.rotation.y = ry
    group.add(panel)
  }

  // 천장 · 보
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(RW, RD),
    new THREE.MeshStandardMaterial({ color: 0x3a2429, roughness: 1, side: THREE.DoubleSide }),
  )
  ceiling.rotation.x = Math.PI / 2
  ceiling.position.y = RH
  group.add(ceiling)

  for (let i = -3; i <= 3; i++) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(RW, 0.14, 0.18), M.darkWood())
    beam.position.set(0, RH - 0.1, i * 1.25)
    group.add(beam)
  }

  /* ---------- 창 (앞면) : 저녁 정원 실루엣 ---------- */
  const { c, x: cx } = cv(1024, 512)
  const grad = cx.createLinearGradient(0, 0, 0, 512)
  grad.addColorStop(0, '#2c2038')
  grad.addColorStop(0.45, '#6b4a5e')
  grad.addColorStop(0.78, '#c98a6e')
  grad.addColorStop(1, '#f0c79c')
  cx.fillStyle = grad
  cx.fillRect(0, 0, 1024, 512)
  // 언덕 실루엣
  cx.fillStyle = 'rgba(30,20,26,0.85)'
  cx.beginPath()
  cx.moveTo(0, 420)
  cx.bezierCurveTo(220, 340, 380, 430, 560, 380)
  cx.bezierCurveTo(760, 330, 880, 400, 1024, 360)
  cx.lineTo(1024, 512)
  cx.lineTo(0, 512)
  cx.closePath()
  cx.fill()
  // 포도나무 실루엣
  cx.strokeStyle = 'rgba(24,16,20,0.9)'
  cx.lineWidth = 5
  for (let i = 0; i < 26; i++) {
    const px = 40 + i * 38
    cx.beginPath()
    cx.moveTo(px, 512)
    cx.lineTo(px, 430 - (i % 4) * 18)
    cx.stroke()
    cx.beginPath()
    cx.arc(px, 424 - (i % 4) * 18, 16, Math.PI, 0)
    cx.stroke()
  }
  const windowTex = toTexture(c)

  const glassWall = new THREE.Mesh(
    new THREE.PlaneGeometry(RW, RH),
    new THREE.MeshBasicMaterial({ map: windowTex, toneMapped: false }),
  )
  glassWall.position.set(0, RH / 2 - 0.05, RD / 2)
  glassWall.rotation.y = Math.PI
  group.add(glassWall)

  for (let i = -6; i <= 6; i++) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.07, RH, 0.07), M.iron())
    mullion.position.set(i * 1.0, RH / 2, RD / 2 - 0.04)
    group.add(mullion)
  }
  const transom = new THREE.Mesh(new THREE.BoxGeometry(RW, 0.1, 0.1), M.iron())
  transom.position.set(0, 2.35, RD / 2 - 0.04)
  group.add(transom)

  /* ---------- 족욕 통 ---------- */
  const tubTex = woodTexture({ base: '#7d5a37', dark: '#3b2a18' })
  const tubPositions = [-3.3, 0, 3.3]
  const waterTex = wineWaterTexture()

  tubPositions.forEach((tx, ti) => {
    const tub = new THREE.Group()

    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.96, 0.86, 0.72, 28, 1, true),
      new THREE.MeshStandardMaterial({ map: tubTex, roughness: 0.7, side: THREE.DoubleSide }),
    )
    body.position.y = 0.36
    body.castShadow = true
    body.receiveShadow = true
    tub.add(body)

    const bottom = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.86, 0.06, 28), M.darkWood())
    bottom.position.y = 0.04
    tub.add(bottom)

    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.055, 8, 32), M.oak())
    rim.rotation.x = Math.PI / 2
    rim.position.y = 0.72
    tub.add(rim)

    for (const y of [0.24, 0.52]) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.93, 0.018, 6, 32), M.iron())
      band.rotation.x = Math.PI / 2
      band.position.y = y
      tub.add(band)
    }

    const water = new THREE.Mesh(
      new THREE.CircleGeometry(0.92, 32),
      new THREE.MeshStandardMaterial({
        map: waterTex.clone(),
        roughness: 0.18,
        metalness: 0.25,
        transparent: true,
        opacity: 0.96,
        emissive: 0x3a0e1e,
        emissiveIntensity: 0.35,
      }),
    )
    water.rotation.x = -Math.PI / 2
    water.position.y = 0.63
    water.userData.id = 'tub'
    tub.add(water)
    interactives.push({ mesh: water, id: 'tub', cursor: '와인 족욕 안내' })

    // 김
    const steamGroup = new THREE.Group()
    const steamTex = glowTexture('rgba(255,240,245,0.9)')
    for (let i = 0; i < 7; i++) {
      const sPos = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: steamTex,
          transparent: true,
          opacity: 0.22,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      )
      sPos.position.set((Math.random() - 0.5) * 1.1, 0.75 + Math.random() * 0.5, (Math.random() - 0.5) * 1.1)
      const sc = 0.4 + Math.random() * 0.5
      sPos.scale.set(sc, sc, 1)
      sPos.userData = { base: sPos.position.y, speed: 0.08 + Math.random() * 0.1, phase: Math.random() * 6.28, sc }
      steamGroup.add(sPos)
    }
    tub.add(steamGroup)
    updaters.push((dt) => {
      const t = performance.now() * 0.001
      steamGroup.children.forEach((s, i) => {
        const u = s.userData
        s.position.y = u.base + ((t * u.speed + u.phase) % 1.2)
        s.position.x += Math.sin(t * 0.5 + i) * dt * 0.03
        s.material.opacity = 0.2 * (1 - ((t * u.speed + u.phase) % 1.2) / 1.2)
      })
      if (water.material.map) {
        water.material.map.offset.x = Math.sin(t * 0.18 + ti) * 0.01
        water.material.map.offset.y = Math.cos(t * 0.14 + ti) * 0.01
      }
    })

    // 통 옆 수건 걸이
    const stool = makeStool({ h: 0.42, r: 0.19 })
    stool.position.set(0.55, 0, 0.85)
    tub.add(stool)

    tub.position.set(tx, 0, -0.9)
    group.add(tub)

    // 앞쪽 낮은 벤치 (통을 향해 앉는 방향)
    const bench = new THREE.Group()
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.09, 0.46), M.oak())
    seat.position.y = 0.42
    seat.castShadow = true
    bench.add(seat)
    for (const bx of [-0.62, 0.62]) {
      for (const bz of [-0.15, 0.15]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), M.darkWood())
        leg.position.set(bx, 0.21, bz)
        bench.add(leg)
      }
    }
    const towel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.075, 0.42, 14),
      new THREE.MeshStandardMaterial({ color: 0xf2ece2, roughness: 0.9 }),
    )
    towel.rotation.z = Math.PI / 2
    towel.position.set(-0.4, 0.51, 0)
    bench.add(towel)
    bench.position.set(tx + 1.15, 0, 0.75)
    bench.rotation.y = -0.55
    group.add(bench)
  })

  /* ---------- 안내 배너 ---------- */
  const bannerTex = signTexture(
    [
      { text: 'WINE FOOT BATH', size: 104 },
      { text: '와인 족욕 체험  1인 7,000원', size: 78, serif: false, color: '#f6e3c4' },
      { text: '20분 내외 · 7세 이하 무료 · 10시–17시', size: 52, serif: false, color: '#d9b78c' },
    ],
    { w: 1200, h: 600, bg: 'rgba(46,14,30,0.94)', gold: '#d9a97a' },
  )
  const banner = new THREE.Mesh(
    new THREE.PlaneGeometry(3.5, 1.75),
    new THREE.MeshStandardMaterial({ map: bannerTex, roughness: 0.85, emissive: 0x2a0c1c, emissiveIntensity: 0.5 }),
  )
  banner.position.set(0, 2.5, -RD / 2 + 0.06)
  group.add(banner)
  banner.userData.id = 'book-footbath'
  interactives.push({ mesh: banner, id: 'book-footbath', cursor: '족욕 예약' })

  // 배너 조명
  const bannerLight = new THREE.SpotLight(0xffd0a0, 20, 9, 0.7, 0.5, 1.6)
  bannerLight.position.set(0, 3.1, -1.4)
  bannerLight.target.position.set(0, 2.0, -RD / 2)
  group.add(bannerLight)
  group.add(bannerLight.target)

  /* ---------- 조명 ---------- */
  group.add(new THREE.HemisphereLight(0xffd9e2, 0x2a1620, 0.78))
  const warm1 = new THREE.PointLight(0xffb27a, 26, 13, 2)
  warm1.position.set(-3.6, 2.7, 0.6)
  group.add(warm1)
  const warm2 = new THREE.PointLight(0xffb27a, 26, 13, 2)
  warm2.position.set(3.6, 2.7, 0.6)
  group.add(warm2)
  const violet = new THREE.PointLight(0x9c5cff, 7, 10, 2)
  violet.position.set(0, 1.2, -2.6)
  group.add(violet)

  // 좌우 창 — 저녁 빛
  for (const sx of [-1, 1]) {
    const win = new THREE.Mesh(
      new THREE.PlaneGeometry(6.4, 2.1),
      new THREE.MeshBasicMaterial({ map: windowTex, toneMapped: false }),
    )
    win.position.set(sx * (RW / 2 - 0.05), 1.95, -0.6)
    win.rotation.y = (-sx * Math.PI) / 2
    group.add(win)
    for (let i = -3; i <= 3; i++) {
      const mull = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.1, 0.06), M.iron())
      mull.position.set(sx * (RW / 2 - 0.09), 1.95, -0.6 + i * 0.92)
      group.add(mull)
    }
    const sill = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 6.4), M.darkWood())
    sill.position.set(sx * (RW / 2 - 0.1), 0.88, -0.6)
    group.add(sill)
  }

  // 천장 스트링 라이트
  const bulbMat = new THREE.MeshStandardMaterial({ color: 0xffd9a8, emissive: 0xffb877, emissiveIntensity: 3.4 })
  for (const sz of [-2.6, 1.4]) {
    for (let i = -5; i <= 5; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), bulbMat)
      b.position.set(i * 1.15, RH - 0.32 - Math.cos(i * 0.5) * 0.12, sz)
      group.add(b)
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('rgba(255,205,150,0.9)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.35 }))
      halo.scale.set(0.45, 0.45, 1)
      halo.position.copy(b.position)
      group.add(halo)
    }
  }

  // 천장 펜던트
  for (const px of [-4.4, 0, 4.4]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.55, 6), M.iron())
    cord.position.set(px, RH - 0.35, -0.9)
    group.add(cord)
    const shade = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.26, 16, 1, true),
      new THREE.MeshStandardMaterial({ color: 0x8c5b3a, roughness: 0.6, side: THREE.DoubleSide, metalness: 0.3 }),
    )
    shade.position.set(px, RH - 0.68, -0.9)
    group.add(shade)
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xffd9a8, emissive: 0xffb877, emissiveIntensity: 3 }),
    )
    bulb.position.set(px, RH - 0.76, -0.9)
    group.add(bulb)
  }

  /* ---------- 소품 ---------- */
  const lampA = makeLantern({ height: 0.3, light: false })
  lampA.position.set(-5.4, 0, -3.2)
  group.add(lampA)
  const lampB = makeLantern({ height: 0.3 })
  lampB.position.set(5.4, 0, -3.2)
  group.add(lampB)

  for (const [px, pz] of [[-5.6, 2.6], [5.6, 2.6], [-5.6, -2.8], [5.6, -2.8]]) {
    const p = makePlanter({ r: 0.32 })
    p.position.set(px, 0, pz)
    group.add(p)
  }

  // 사이드 테이블 (와인 한 잔)
  const tabletop = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 20), M.darkWood())
  tabletop.position.set(-4.9, 0.56, 0.9)
  group.add(tabletop)
  const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.56, 10), M.iron())
  tableLeg.position.set(-4.9, 0.28, 0.9)
  group.add(tableLeg)
  const glassA = makeGlass()
  glassA.position.set(-4.9, 0.59, 0.9)
  group.add(glassA)

  /* ---------- 경계 ---------- */
  const bounds = { minX: -5.7, maxX: 5.7, minZ: -3.5, maxZ: 3.9, minY: 1.2, maxY: 2.1 }
  const colliders = []
  tubPositions.forEach((tx) => {
    colliders.push({ x: tx, z: -0.9, r: 1.05 })
    colliders.push({ x: tx + 1.15, z: 0.75, r: 0.55 })
  })
  colliders.push({ x: -4.9, z: 0.9, r: 0.45 })

  const pose = { pos: [0, 1.62, 3.85], target: [0, 1.25, -1.6] }

  return {
    id: 'footbath',
    group,
    bounds,
    colliders,
    pose,
    floor,
    interactives,
    update: (dt) => updaters.forEach((u) => u(dt)),
    fog: { color: 0x2a1420, near: 9, far: 26 },
  }
}
