import * as THREE from 'three'
import { stoneTexture, stoneFloorTexture, woodTexture, signTexture, barrelTexture, glowTexture } from '../tex.js'
import { makeBarrel, makeLantern, makeGlass, M } from '../props.js'

/* 02 200m 지하 오크통 저장토굴 — 아치형 석조 토굴 · 오크통 · 앰버 조명 */
export function buildCellar() {
  const group = new THREE.Group()
  const interactives = []
  const updaters = []
  const LEN = 68
  const W = 8.2
  const R = W / 2
  const SPRING = 1.75 // 아치 시작 높이
  const START_Z = 1.5

  /* ---------- 토굴 껍데기 ---------- */
  const shape = new THREE.Shape()
  shape.moveTo(-R, 0)
  shape.lineTo(-R, SPRING)
  shape.absarc(0, SPRING, R, Math.PI, 0, true)
  shape.lineTo(R, 0)
  shape.closePath()

  const shellGeo = new THREE.ExtrudeGeometry(shape, { depth: LEN, bevelEnabled: false, curveSegments: 26 })
  const wallTex = stoneTexture({ base: '#463527', light: '#6b5842' })
  wallTex.repeat.set(0.3, 0.3)
  const shell = new THREE.Mesh(
    shellGeo,
    new THREE.MeshStandardMaterial({ map: wallTex, roughness: 1, side: THREE.BackSide }),
  )
  shell.rotation.y = Math.PI
  shell.position.set(0, 0, START_Z)
  group.add(shell)

  /* ---------- 바닥 ---------- */
  const floorTex = stoneFloorTexture({ base: '#3b3128', line: '#2a211a' })
  floorTex.repeat.set(2, 26)
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(W, LEN),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.58, metalness: 0.05 }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.set(0, 0.005, START_Z - LEN / 2)
  group.add(floor)

  // 중앙 통로의 희미한 와인빛 반사
  const runner = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, LEN - 4),
    new THREE.MeshStandardMaterial({ color: 0x3a1a22, roughness: 0.32, metalness: 0.24, transparent: true, opacity: 0.5 }),
  )
  runner.rotation.x = -Math.PI / 2
  runner.position.set(0, 0.012, START_Z - LEN / 2)
  group.add(runner)

  /* ---------- 아치 리브 ---------- */
  const ribMat = new THREE.MeshStandardMaterial({ color: 0x6b5842, roughness: 0.95 })
  const ribGeo = new THREE.TorusGeometry(R - 0.04, 0.13, 8, 30, Math.PI)
  for (let i = 0; i < 17; i++) {
    const rib = new THREE.Mesh(ribGeo, ribMat)
    rib.position.set(0, SPRING, START_Z - 1 - i * 4)
    group.add(rib)
  }

  /* ---------- 오크통 진열 (양쪽 2단) ---------- */
  const barrelTex = barrelTexture()
  barrelTex.repeat.set(1, 1)
  const barrelGeoPts = []
  const bh = 0.86
  const br = 0.28
  for (let i = 0; i <= 10; i++) {
    const t = i / 10
    barrelGeoPts.push(new THREE.Vector2(br * (0.86 + 0.14 * Math.sin(Math.PI * t)), -bh / 2 + t * bh))
  }
  const barrelGeo = new THREE.LatheGeometry(barrelGeoPts, 14)
  barrelGeo.rotateZ(Math.PI / 2)

  const step = 1.08
  const count = Math.floor((LEN - 8) / step)
  const levels = [0.36, 1.02]
  const total = count * levels.length * 2
  const barrels = new THREE.InstancedMesh(
    barrelGeo,
    new THREE.MeshStandardMaterial({ map: barrelTex, roughness: 0.92, metalness: 0.02 }),
    total,
  )
  const m4 = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const eul = new THREE.Euler()
  const v3 = new THREE.Vector3()
  const s3 = new THREE.Vector3(1, 1, 1)
  let idx = 0
  for (const side of [-1, 1]) {
    for (const y of levels) {
      for (let i = 0; i < count; i++) {
        const z = START_Z - 3 - i * step
        v3.set(side * 3.15, y, z)
        eul.set(0, 0, 0)
        q.setFromEuler(eul)
        m4.compose(v3, q, s3)
        barrels.setMatrixAt(idx++, m4)
      }
    }
  }
  group.add(barrels)

  // 나무 진열대 (통 뒤쪽)
  const rackMat = new THREE.MeshStandardMaterial({ map: woodTexture({ base: '#3f2c1d' }), roughness: 0.92 })
  for (const side of [-1, 1]) {
    for (const y of [0.16, 0.88, 1.6]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, LEN - 8), rackMat)
      beam.position.set(side * 3.25, y, START_Z - 3 - (LEN - 8) / 2)
      group.add(beam)
    }
    for (let z = START_Z - 3; z > START_Z - LEN + 4; z -= 7) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.8, 0.12), rackMat)
      post.position.set(side * 3.6, 0.9, z)
      group.add(post)
    }
  }

  /* ---------- 조명 ---------- */
  group.add(new THREE.HemisphereLight(0x7a6047, 0x140c07, 0.22))
  const lampZs = [-4, -15, -26, -37, -48, -58]
  lampZs.forEach((z, i) => {
    const lamp = makeLantern({ height: 0.24, light: true, intensity: 11, distance: 10 })
    lamp.position.set(i % 2 === 0 ? -3.1 : 3.1, 1.62 + (i % 3) * 0.42, z)
    lamp.scale.setScalar(0.85)
    group.add(lamp)
  })
  const ambientWarm = new THREE.PointLight(0xffa860, 8, 26, 2)
  ambientWarm.position.set(0, 2.6, -18)
  group.add(ambientWarm)

  const glow = glowTexture('rgba(255,168,92,0.85)')

  /* ---------- 거리 표지 ---------- */
  const distances = [
    [-9, '50M'],
    [-23, '100M'],
    [-37, '150M'],
    [-51, '200M'],
  ]
  distances.forEach(([z, label]) => {
    const tex = signTexture(
      [
        { text: label, size: 190, weight: 600 },
        { text: '오크통 저장토굴', size: 68, serif: false, color: '#dfc9a2' },
      ],
      { w: 520, h: 420, bg: 'rgba(20,12,8,0.9)' },
    )
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.8, 0.64),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }),
    )
    plaque.position.set(-4.02, 2.05, z)
    plaque.rotation.y = Math.PI / 2
    group.add(plaque)
  })

  /* ---------- 통로 끝 포탈 ---------- */
  const endZ = START_Z - LEN + 5
  const portalTex = signTexture(
    [
      { text: 'WINE FOOT BATH', size: 104 },
      { text: '와인 족욕 체험장', size: 92, serif: false, color: '#f6dcb4' },
    ],
    { w: 900, h: 460, bg: 'rgba(58,16,34,0.95)', gold: '#e0b070' },
  )
  const portal = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 1.64),
    new THREE.MeshStandardMaterial({ map: portalTex, roughness: 0.7, emissive: 0x4a1a28, emissiveIntensity: 0.5 }),
  )
  portal.position.set(0, 1.95, endZ + 0.4)
  group.add(portal)
  portal.userData.id = 'footbath'
  interactives.push({ mesh: portal, id: 'footbath', cursor: '족욕장으로' })

  const warm = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glow, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.75 }),
  )
  warm.scale.set(6, 5, 1)
  warm.position.set(0, 2.0, endZ - 0.2)
  group.add(warm)

  // 끝 벽
  const endWall = new THREE.Mesh(new THREE.PlaneGeometry(W + 1, 5), new THREE.MeshStandardMaterial({ color: 0x140c08, roughness: 1 }))
  endWall.position.set(0, 2, endZ - 1.2)
  group.add(endWall)

  /* ---------- 시음 배럴 테이블 ---------- */
  const table = makeBarrel({ r: 0.5, h: 0.92, withText: true })
  table.rotation.z = Math.PI / 2
  table.position.set(1.85, 0.6, -22)
  group.add(table)

  const barrelTop = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.06, 24), M.darkWood())
  barrelTop.position.set(1.85, 0.94, -22)
  group.add(barrelTop)
  const g1 = makeGlass()
  g1.position.set(1.7, 0.97, -22.15)
  group.add(g1)
  const g2 = makeGlass()
  g2.position.set(2.0, 0.97, -21.9)
  group.add(g2)
  const candle = makeLantern({ height: 0.11, light: true, intensity: 2.4, distance: 4 })
  candle.position.set(1.85, 0.97, -22.4)
  group.add(candle)

  /* ---------- 먼지 ---------- */
  const dustGeo = new THREE.BufferGeometry()
  const dustCount = 180
  const arr = new Float32Array(dustCount * 3)
  for (let i = 0; i < dustCount; i++) {
    arr[i * 3] = (Math.random() - 0.5) * 5.2
    arr[i * 3 + 1] = Math.random() * 3.6
    arr[i * 3 + 2] = START_Z - Math.random() * LEN
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(arr, 3))
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: 0xffd7a3, size: 0.04, transparent: true, opacity: 0.5, depthWrite: false }),
  )
  group.add(dust)
  updaters.push((dt) => {
    const p = dustGeo.attributes.position
    for (let i = 0; i < dustCount; i++) {
      p.array[i * 3 + 1] += dt * 0.04
      if (p.array[i * 3 + 1] > 3.8) p.array[i * 3 + 1] = 0.15
    }
    p.needsUpdate = true
  })

  /* ---------- 경계 ---------- */
  const bounds = { minX: -2.6, maxX: 2.6, minZ: endZ + 1.6, maxZ: 0.4, minY: 1.2, maxY: 2.0 }
  const colliders = [{ x: 1.85, z: -22, r: 0.62 }]
  const pose = { pos: [0, 1.65, 0.2], target: [0, 1.85, -32] }

  return {
    id: 'cellar',
    group,
    bounds,
    colliders,
    pose,
    floor,
    interactives,
    update: (dt) => updaters.forEach((u) => u(dt)),
    fog: { color: 0x120a06, near: 9, far: 58 },
  }
}
