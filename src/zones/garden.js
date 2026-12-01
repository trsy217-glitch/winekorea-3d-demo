import * as THREE from 'three'
import { grassTexture, stoneTexture, stoneFloorTexture, signTexture, woodTexture, glowTexture } from '../tex.js'
import { makeBarrel, makePlanter, makeLantern, M } from '../props.js'

/* 01 야외 와이너리 정원 — 샤토마니 아치 · 포도밭 · 입구 */
export function buildGarden() {
  const group = new THREE.Group()
  const interactives = []
  const updaters = []

  /* ---------- 하늘 ---------- */
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(170, 32, 20),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        top: { value: new THREE.Color('#4d7ba4') },
        mid: { value: new THREE.Color('#b9cbd0') },
        bottom: { value: new THREE.Color('#f6d9ac') },
      },
      vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        varying vec3 vP; uniform vec3 top; uniform vec3 mid; uniform vec3 bottom;
        void main(){
          float h = normalize(vP).y;
          vec3 c = mix(bottom, mid, smoothstep(-0.02, 0.20, h));
          c = mix(c, top, smoothstep(0.12, 0.70, h));
          // 지평선 언저리의 따뜻한 헤이즈
          float haze = smoothstep(0.16, -0.02, h) * 0.55;
          c = mix(c, vec3(0.98, 0.85, 0.68), haze);
          gl_FragColor = vec4(c, 1.0);
        }`,
    }),
  )
  sky.name = 'sky'
  group.add(sky)

  /* ---------- 빛 ---------- */
  group.add(new THREE.HemisphereLight(0xd8e6f2, 0x3a4428, 0.52))
  const sun = new THREE.DirectionalLight(0xffdda6, 3.5)
  sun.position.set(26, 34, 18)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.camera.left = -34
  sun.shadow.camera.right = 34
  sun.shadow.camera.top = 34
  sun.shadow.camera.bottom = -34
  sun.shadow.camera.near = 1
  sun.shadow.camera.far = 90
  sun.shadow.bias = -0.0005
  sun.shadow.normalBias = 0.02
  group.add(sun)
  const fill = new THREE.DirectionalLight(0xdCE8ff, 0.35)
  fill.position.set(-18, 12, 22)
  group.add(fill)

  // 원경 안개 — 영동 계곡의 아침 공기
  group.userData.fog = { color: 0xd9dfd3, near: 45, far: 170 }

  /* ---------- 땅 · 길 ---------- */
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(80, 64),
    new THREE.MeshStandardMaterial({ map: grassTexture(), roughness: 1 }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  ground.name = 'ground'
  group.add(ground)

  const pathTex = stoneFloorTexture({ base: '#c2ad8e', line: '#9a8567' })
  pathTex.repeat.set(4.5, 34)
  const path = new THREE.Mesh(
    new THREE.PlaneGeometry(2.9, 28),
    new THREE.MeshStandardMaterial({ map: pathTex, roughness: 0.9 }),
  )
  path.rotation.x = -Math.PI / 2
  path.position.set(0, 0.02, 5)
  path.receiveShadow = true
  group.add(path)

  // 길 가장자리 석재 테두리
  for (const sx of [-1, 1]) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 28), new THREE.MeshStandardMaterial({ color: 0x9c8a72, roughness: 0.95 }))
    curb.position.set(sx * 1.53, 0.04, 5)
    curb.castShadow = true
    curb.receiveShadow = true
    group.add(curb)
  }

  /* ---------- 샤토마니 파사드 ---------- */
  const facadeTex = stoneTexture({ base: '#c5b191', light: '#dfcfae' })
  facadeTex.repeat.set(0.22, 0.22)

  const shape = new THREE.Shape()
  shape.moveTo(-9.5, 0)
  shape.lineTo(9.5, 0)
  shape.lineTo(9.5, 6.6)
  shape.lineTo(-9.5, 6.6)
  shape.closePath()

  const hole = new THREE.Path()
  hole.moveTo(-1.95, 0)
  hole.lineTo(-1.95, 2.62)
  hole.absarc(0, 2.62, 1.95, Math.PI, 0, true)
  hole.lineTo(1.95, 0)
  hole.closePath()
  shape.holes.push(hole)

  const facade = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 1.0, bevelEnabled: false, curveSegments: 24 }),
    new THREE.MeshStandardMaterial({ map: facadeTex, roughness: 0.95 }),
  )
  facade.position.set(0, 0, -8.4)
  facade.castShadow = true
  facade.receiveShadow = true
  group.add(facade)

  // 아치 테두리
  const trim = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.16, 10, 36, Math.PI), M.brass())
  trim.position.set(0, 2.62, -7.33)
  trim.castShadow = true
  group.add(trim)
  for (const sx of [-1, 1]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.62, 0.3), M.brass())
    pil.position.set(sx * 2.0, 1.31, -7.33)
    group.add(pil)
  }

  // 아치 안쪽 — 실제로 이어지는 어두운 토굴 입구 (벽·천장·바닥 면으로 구성)
  const innerTex = stoneTexture({ base: '#33251a', light: '#4e3a29' })
  innerTex.repeat.set(1, 1)
  const innerMat = new THREE.MeshStandardMaterial({ map: innerTex, roughness: 1, side: THREE.DoubleSide })
  const iw = 3.86
  const ih = 5.0
  const id = 7
  const iz = -7.45

  for (const sx of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(id, ih), innerMat)
    wall.position.set((sx * iw) / 2, ih / 2, iz - id / 2)
    wall.rotation.y = (-sx * Math.PI) / 2
    group.add(wall)
  }
  const ceilIn = new THREE.Mesh(new THREE.PlaneGeometry(iw, id), innerMat)
  ceilIn.rotation.x = Math.PI / 2
  ceilIn.position.set(0, ih, iz - id / 2)
  group.add(ceilIn)
  const floorIn = new THREE.Mesh(new THREE.PlaneGeometry(iw, id), new THREE.MeshStandardMaterial({ color: 0x2a1e16, roughness: 0.9 }))
  floorIn.rotation.x = -Math.PI / 2
  floorIn.position.set(0, 0.02, iz - id / 2)
  group.add(floorIn)

  const innerLight = new THREE.PointLight(0xffa860, 14, 14, 2)
  innerLight.position.set(0, 2.1, iz - 3.4)
  group.add(innerLight)
  const innerBack = new THREE.Mesh(
    new THREE.PlaneGeometry(iw, ih),
    new THREE.MeshBasicMaterial({ color: 0x120b07 }),
  )
  innerBack.position.set(0, ih / 2, iz - id + 0.05)
  group.add(innerBack)
  const innerGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture('rgba(255,170,96,0.85)'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.65,
    }),
  )
  innerGlow.scale.set(3.4, 3.4, 1)
  innerGlow.position.set(0, 1.9, iz - 5.4)
  group.add(innerGlow)

  // 아치 클릭 영역 (투명)
  const doorHit = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 4.2),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  )
  doorHit.position.set(0, 2.1, -8.0)
  doorHit.userData.id = 'cellar'
  group.add(doorHit)
  interactives.push({ mesh: doorHit, id: 'cellar', cursor: '들어가기' })

  // 간판
  const signTex = signTexture(
    [
      { text: 'CHÂTEAU MANI', size: 128, weight: 500 },
      { text: '샤토마니 · 와인코리아', size: 88, weight: 600, serif: false, color: '#ecd9b2' },
    ],
    { w: 1400, h: 460, bg: 'rgba(26,15,10,0.96)' },
  )
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(7.4, 1.75),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.7 }),
  )
  sign.position.set(0, 5.62, -7.34)
  group.add(sign)

  const signArm = new THREE.Mesh(new THREE.BoxGeometry(7.8, 2.05, 0.1), M.darkWood())
  signArm.position.set(0, 5.62, -7.42)
  group.add(signArm)

  // 지붕 (슬레이트 박공)
  const roofShape = new THREE.Shape()
  roofShape.moveTo(-9.9, 0)
  roofShape.lineTo(9.9, 0)
  roofShape.lineTo(0, 2.5)
  roofShape.closePath()
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 2.8, bevelEnabled: false })
  const roof = new THREE.Mesh(
    roofGeo,
    new THREE.MeshStandardMaterial({ color: 0x3b464a, roughness: 0.9 }),
  )
  roof.position.set(0, 6.58, -10.0)
  roof.castShadow = true
  group.add(roof)
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 2.9), M.iron())
  ridge.position.set(0, 9.06, -8.6)
  group.add(ridge)

  // 정면 창 + 셔터
  for (const sx of [-1, 1]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.2, 0.12), new THREE.MeshStandardMaterial({ color: 0xb9a687, roughness: 0.9 }))
    frame.position.set(sx * 5.6, 3.5, -7.36)
    group.add(frame)
    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(1.15, 1.85),
      new THREE.MeshStandardMaterial({ color: 0x2a1b16, roughness: 0.25, metalness: 0.2, emissive: 0xff9a55, emissiveIntensity: 0.18 }),
    )
    glass.position.set(sx * 5.6, 3.5, -7.29)
    group.add(glass)
    for (const o of [-1, 1]) {
      const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.05, 0.07), new THREE.MeshStandardMaterial({ color: 0x4a5f4a, roughness: 0.85 }))
      shutter.position.set(sx * 5.6 + o * 1.03, 3.5, -7.32)
      group.add(shutter)
    }
    const sill = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.1, 0.28), new THREE.MeshStandardMaterial({ color: 0xb9a687, roughness: 0.9 }))
    sill.position.set(sx * 5.6, 2.42, -7.3)
    group.add(sill)
  }

  // 좌우 탑
  for (const sx of [-1, 1]) {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(3.4, 8.2, 3.4), new THREE.MeshStandardMaterial({ map: facadeTex, roughness: 0.95 }))
    tower.position.set(sx * 11.2, 4.1, -8.9)
    tower.castShadow = true
    group.add(tower)
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(2.85, 2.6, 4),
      new THREE.MeshStandardMaterial({ color: 0x3d4a4e, roughness: 0.85 }),
    )
    roof.rotation.y = Math.PI / 4
    roof.position.set(sx * 11.2, 9.4, -8.9)
    roof.castShadow = true
    group.add(roof)
    const win = new THREE.Mesh(
      new THREE.PlaneGeometry(0.9, 1.5),
      new THREE.MeshStandardMaterial({ color: 0x2a1b12, emissive: 0xffa860, emissiveIntensity: 0.35, roughness: 0.3 }),
    )
    win.position.set(sx * 11.2, 4.6, -7.18)
    group.add(win)
  }

  /* ---------- 포도밭 ---------- */
  const postGeo = new THREE.BoxGeometry(0.12, 1.9, 0.12)
  const posts = []
  const leafGeo = new THREE.IcosahedronGeometry(0.3, 1)
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x4e6c36, roughness: 0.95 })
  const leaves = []
  const grapeGeo = new THREE.SphereGeometry(0.085, 6, 5)
  const grapeMat = new THREE.MeshStandardMaterial({ color: 0x5b2140, roughness: 0.55 })
  const grapes = []
  const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x3f5a2e, roughness: 1 })

  const rowXs = []
  for (const side of [-1, 1]) for (let i = 0; i < 5; i++) rowXs.push(side * (4.3 + i * 2.35))

  const zStart = -3.5
  const rowLen = 19

  for (const x of rowXs) {
    // 포도나무 덩굴 벽
    const hedge = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.5, rowLen), hedgeMat)
    hedge.position.set(x, 1.36, zStart + rowLen / 2)
    hedge.castShadow = true
    hedge.receiveShadow = true
    group.add(hedge)

    const trunk = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.0, 0.16), new THREE.MeshStandardMaterial({ color: 0x4a3423, roughness: 1 }))
    trunk.position.set(x, 0.5, zStart + 0.2)
    group.add(trunk)

    for (let z = zStart; z <= zStart + rowLen; z += 2.4) posts.push([x, 0.95, z])
    for (let z = zStart; z <= zStart + rowLen; z += 0.5) {
      leaves.push([x + (Math.random() - 0.5) * 0.95, 1.34 + (Math.random() - 0.5) * 0.55, z + (Math.random() - 0.5) * 0.5, Math.random() * Math.PI])
      if (Math.random() > 0.7) grapes.push([x + Math.sign(x) * 0.4, 0.98 + Math.random() * 0.35, z + (Math.random() - 0.5) * 0.7])
    }
    // 철사 줄 (덩굴 지지대)
    for (const wy of [1.15, 1.95]) {
      const wire = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, rowLen), new THREE.MeshStandardMaterial({ color: 0x6a655c, roughness: 0.6, metalness: 0.4 }))
      wire.position.set(x, wy, zStart + rowLen / 2)
      group.add(wire)
    }
  }

  const postMesh = new THREE.InstancedMesh(postGeo, new THREE.MeshStandardMaterial({ color: 0x5c4632, roughness: 0.95 }), posts.length)
  const m4 = new THREE.Matrix4()
  posts.forEach(([x, y, z], i) => {
    m4.makeTranslation(x, y, z)
    postMesh.setMatrixAt(i, m4)
  })
  postMesh.castShadow = true
  group.add(postMesh)

  const leafMesh = new THREE.InstancedMesh(leafGeo, leafMat, leaves.length)
  const q = new THREE.Quaternion()
  const e = new THREE.Euler()
  const v = new THREE.Vector3()
  const s = new THREE.Vector3()
  leaves.forEach(([x, y, z, r], i) => {
    e.set(r, r * 1.7, r * 0.6)
    q.setFromEuler(e)
    v.set(x, y, z)
    s.set(0.9, 0.75, 0.9)
    m4.compose(v, q, s)
    leafMesh.setMatrixAt(i, m4)
  })
  leafMesh.castShadow = true
  group.add(leafMesh)

  const grapeMesh = new THREE.InstancedMesh(grapeGeo, grapeMat, grapes.length)
  grapes.forEach(([x, y, z], i) => {
    m4.makeTranslation(x, y, z)
    grapeMesh.setMatrixAt(i, m4)
  })
  group.add(grapeMesh)

  /* ---------- 원경 언덕 · 나무 ---------- */
  const treeSpots = [
    [-19, 2], [-22, 10], [19, 4], [23, 12], [-17, -5], [18, -4], [-26, 16], [27, 17],
  ]
  treeSpots.forEach(([x, z], i) => {
    const tr = new THREE.Group()
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.34, 3.4, 8), new THREE.MeshStandardMaterial({ color: 0x45311f, roughness: 1 }))
    trunk.position.y = 1.7
    trunk.castShadow = true
    tr.add(trunk)
    const crownMat = new THREE.MeshStandardMaterial({ color: i % 2 ? 0x42602f : 0x3a5429, roughness: 1 })
    const lobes = [
      [0, 4.3, 0, 2.0],
      [-1.1, 3.9, 0.5, 1.4],
      [1.0, 4.0, -0.4, 1.5],
    ]
    lobes.forEach(([lx, ly, lz, r]) => {
      const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), crownMat)
      crown.position.set(lx, ly, lz)
      crown.scale.set(1, 0.86, 1)
      crown.castShadow = true
      tr.add(crown)
    })
    tr.position.set(x, 0, z)
    group.add(tr)
  })

  // 사이프러스 — 길 양옆 수직 포인트
  for (const [cx, cz, ch] of [[-3.4, 10.5, 4.2], [3.4, 10.5, 4.2], [-3.0, 15.2, 3.4], [3.0, 15.2, 3.4]]) {
    const cy = new THREE.Group()
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.8, 8), new THREE.MeshStandardMaterial({ color: 0x42301f, roughness: 1 }))
    trunk.position.y = 0.4
    cy.add(trunk)
    const body = new THREE.Mesh(
      new THREE.ConeGeometry(0.62, ch, 10),
      new THREE.MeshStandardMaterial({ color: 0x33502c, roughness: 1 }),
    )
    body.position.y = 0.75 + ch / 2
    body.castShadow = true
    cy.add(body)
    cy.position.set(cx, 0, cz)
    group.add(cy)
  }

  /* ---------- 안내판 · 오크통 · 화분 ---------- */
  const boardTex = signTexture(
    [
      { text: 'WINEKOREA', size: 96 },
      { text: '와이너리 투어 · 와인 족욕', size: 62, serif: false, color: '#f0dfbf' },
      { text: '1인 7,000원', size: 62, serif: false, color: '#d9b878' },
    ],
    { w: 900, h: 620, bg: 'rgba(34,21,15,0.94)' },
  )
  const board = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 1.3),
    new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.8, side: THREE.DoubleSide }),
  )
  board.position.set(2.95, 1.62, 3.2)
  board.rotation.y = -0.32
  board.userData.id = 'book'
  group.add(board)
  interactives.push({ mesh: board, id: 'book', cursor: '체험 예약' })

  for (const sx of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 8), M.darkWood())
    leg.position.set(2.95 + sx * 0.7, 0.8, 3.2 + sx * 0.3)
    group.add(leg)
  }

  const barrelA = makeBarrel({ withText: true })
  barrelA.position.set(-2.9, 0.5, 1.6)
  barrelA.rotation.z = Math.PI / 2
  barrelA.rotation.y = 0.3
  group.add(barrelA)

  const barrelB = makeBarrel({ r: 0.38 })
  barrelB.position.set(-3.6, 0.38, 3.1)
  group.add(barrelB)
  barrelB.userData.id = 'barrel'
  interactives.push({ mesh: barrelB, id: 'cellar', cursor: '오크통 토굴' })

  const planters = [[-2.2, 8.5], [2.2, 8.5], [-2.2, 12.5], [2.2, 12.5]]
  planters.forEach(([x, z]) => {
    const p = makePlanter({ r: 0.3 })
    p.position.set(x, 0, z)
    group.add(p)
  })

  // 입구 등불
  const lamp = makeLantern({ height: 0.34, light: true, intensity: 8, distance: 9 })
  lamp.position.set(2.7, 0.0, -6.6)
  group.add(lamp)

  /* ---------- 경계 · 상호작용 ---------- */
  const bounds = { minX: -12, maxX: 12, minZ: -7.2, maxZ: 17, minY: 1.25, maxY: 2.2 }
  const colliders = []
  for (const x of rowXs) {
    for (let z = zStart; z <= zStart + rowLen; z += 1.6) colliders.push({ x, z, r: 0.55 })
  }
  colliders.push({ x: -2.9, z: 1.6, r: 1.0 }, { x: -3.6, z: 3.1, r: 0.6 }, { x: 3.6, z: 3.4, r: 0.7 })

  const pose = { pos: [0, 1.65, 15.2], target: [0, 2.5, -8] }

  // 아주 느린 빛의 흔들림 (햇빛이 나뭇잎에 스며드는 느낌)
  let t = 0
  updaters.push((dt) => {
    t += dt
    if (t < 0.2) return
    t = 0
    sun.intensity = 2.95 + Math.sin(performance.now() * 0.00035) * 0.08
  })

  return {
    id: 'garden',
    group,
    bounds,
    colliders,
    pose,
    floor: [ground, path],
    interactives,
    update: (dt) => updaters.forEach((u) => u(dt)),
    sun,
    fog: { color: 0xd7ddcd, near: 48, far: 180 },
  }
}
