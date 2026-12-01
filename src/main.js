import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { CameraRig } from './rig.js'
import { buildGarden } from './zones/garden.js'
import { buildCellar } from './zones/cellar.js'
import { buildFootbath } from './zones/footbath.js'
import { buildLounge } from './zones/lounge.js'
import { initUI, showZone, toast } from './ui.js'

const canvas = document.getElementById('scene')
const fade = document.getElementById('fade')

// ?q=low — 검증용 저사양 모드 (구형 기기·자동 캡처)
const LOWQ = new URLSearchParams(location.search).get('q') === 'low'

const renderer = new THREE.WebGLRenderer({ canvas, antialias: !LOWQ, powerPreference: 'high-performance' })
renderer.setPixelRatio(LOWQ ? 1 : Math.min(window.devicePixelRatio || 1, 2))
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 0.94
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap

const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(window.innerWidth / window.innerHeight < 0.85 ? 66 : 56, window.innerWidth / window.innerHeight, 0.08, 320)
camera.position.set(0, 1.65, 14)

// 환경 반사 (실내 대리석·유리 질감)
const pmrem = new THREE.PMREMGenerator(renderer)
const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04)
scene.environment = envRT.texture
scene.environmentIntensity = 0.5

const rig = new CameraRig(camera, canvas)

/* ---------------- 존 관리 ---------------- */
const builders = { garden: buildGarden, cellar: buildCellar, footbath: buildFootbath, lounge: buildLounge }
const built = {}
let current = null
let switching = false

const navButtons = [...document.querySelectorAll('.zone-tab')]

function loadZone(id) {
  if (built[id]) return built[id]
  const zone = builders[id]()
  built[id] = zone
  return zone
}

async function goZone(id, { instant = false } = {}) {
  if (switching || (current && current.id === id)) return
  switching = true

  if (!instant) {
    fade.classList.add('on')
    await wait(430)
  }

  if (current) {
    scene.remove(current.group)
    if (current.sun) current.sun.dispose()
  }

  const zone = loadZone(id)
  scene.add(zone.group)
  scene.fog = zone.fog ? new THREE.Fog(zone.fog.color, zone.fog.near, zone.fog.far) : null
  scene.environmentIntensity = zone.id === 'garden' ? 0.3 : 0.6

  rig.setZone({ bounds: zone.bounds, colliders: zone.colliders, pose: zone.pose, instant: true })
  hideRing()

  current = zone
  showZone(id)
  navButtons.forEach((b) => b.classList.toggle('is-active', b.dataset.zone === id))

  await wait(120)
  fade.classList.remove('on')
  switching = false
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

/* ---------------- 바닥 도착 표시 링 ---------------- */
const ringGeo = new THREE.RingGeometry(0.26, 0.36, 40)
const ringMat = new THREE.MeshBasicMaterial({
  color: 0xe2c58f,
  transparent: true,
  opacity: 0,
  side: THREE.DoubleSide,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
})
const ring = new THREE.Mesh(ringGeo, ringMat)
ring.rotation.x = -Math.PI / 2
ring.visible = false
scene.add(ring)

let ringAlpha = 0
function showRing(point) {
  ring.position.set(point.x, (current?.floorY ?? 0.03) + 0.03, point.z)
  ring.visible = true
  ringAlpha = 0.9
}
function hideRing() {
  ring.visible = false
  ringAlpha = 0
}

/* ---------------- 탭 · 상호작용 ---------------- */
const raycaster = new THREE.Raycaster()
const ndc = new THREE.Vector2()

function pick(cx, cy) {
  const rect = canvas.getBoundingClientRect()
  ndc.set(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1)
  raycaster.setFromCamera(ndc, camera)
}

function interactiveOf(hit) {
  if (!current) return null
  for (const it of current.interactives) {
    let o = hit.object
    while (o) {
      if (o === it.mesh) return it
      o = o.parent
    }
  }
  return null
}

function handle(id) {
  if (['garden', 'cellar', 'footbath', 'lounge'].includes(id)) return goZone(id)
  if (id === 'book') return ui.openBook()
  if (id === 'book-footbath') return ui.openBook('footbath')
  if (id === 'tub') return ui.openInfo('tub')
  if (id.startsWith('product:')) return ui.openProduct(id.split(':')[1])
}

rig.onTap = (cx, cy) => {
  window.__wk.taps = (window.__wk.taps || 0) + 1
  if (!current || switching) return
  pick(cx, cy)
  const meshes = current.interactives.map((i) => i.mesh)
  const hits = raycaster.intersectObjects(meshes, true)
  if (hits.length) {
    const it = interactiveOf(hits[0])
    if (it) {
      handle(it.id)
      return
    }
  }
  const floorHit = raycaster.intersectObjects(current.floor, false)
  window.__wk.lastFloor = floorHit.length ? floorHit[0].point.toArray().map((n) => +n.toFixed(2)) : null
  if (floorHit.length) {
    rig.glideTo(floorHit[0].point)
    showRing(floorHit[0].point)
  }
}

// 데스크톱 커서
let hoverAt = 0
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || !current) return
  const now = performance.now()
  if (now - hoverAt < 110) return
  hoverAt = now
  pick(e.clientX, e.clientY)
  const hits = raycaster.intersectObjects(current.interactives.map((i) => i.mesh), true)
  canvas.style.cursor = hits.length ? 'pointer' : 'grab'
})

/* ---------------- UI ---------------- */
const ui = initUI()

navButtons.forEach((btn) => btn.addEventListener('click', () => goZone(btn.dataset.zone)))

document.getElementById('btn-start').addEventListener('click', () => {
  const intro = document.getElementById('intro')
  intro.classList.add('hide')
  const hint = document.getElementById('hint')
  setTimeout(() => hint.classList.add('show'), 1200)
  setTimeout(() => hint.classList.remove('show'), 9000)
  window.__wk.started = true
})

/* ---------------- 렌더 루프 ---------------- */
const clock = new THREE.Clock()
let frames = 0

function tick() {
  const dt = Math.min(clock.getDelta(), 0.05)
  rig.update(dt)
  if (current) current.update(dt)

  if (rig.gliding && !ring.visible) ring.visible = true
  if (ring.visible) {
    ringAlpha = Math.max(0, ringAlpha - dt * 0.9)
    ringMat.opacity = ringAlpha * 0.75
    ring.scale.setScalar(1 + (0.9 - ringAlpha) * 0.35)
    if (ringAlpha <= 0 && !rig.gliding) ring.visible = false
  }

  renderer.render(scene, camera)
  frames++
  window.__wk.frames = frames
  requestAnimationFrame(tick)
}

/* ---------------- 리사이즈 ---------------- */
function resize() {
  const w = window.innerWidth
  const h = window.innerHeight
  camera.aspect = w / h
  camera.fov = w / h < 0.85 ? 66 : 56
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(LOWQ ? 1 : Math.min(window.devicePixelRatio || 1, 2))
  renderer.setSize(w, h)
}
window.addEventListener('resize', resize)
window.addEventListener('orientationchange', () => setTimeout(resize, 250))

/* ---------------- 부팅 ---------------- */
async function boot() {
  // 정원을 먼저 만들어 즉시 보여 줍니다 (나머지 존은 이동할 때 생성)
  const garden = loadZone('garden')
  scene.add(garden.group)
  scene.environmentIntensity = 0.3
  current = garden
  rig.setZone({ bounds: garden.bounds, colliders: garden.colliders, pose: garden.pose, instant: true })
  showZone('garden')

  // 첫 프레임 렌더 후 시작 버튼 활성화
  renderer.compile(scene, camera)
  renderer.render(scene, camera)

  const start = document.getElementById('btn-start')
  start.disabled = false
  const loading = document.getElementById('intro-loading')
  loading.classList.add('done')

  tick()
}

window.__wk = {
  scene,
  camera,
  rig,
  goZone,
  get current() {
    return current && current.id
  },
  get pos() {
    return camera.position.toArray().map((n) => +n.toFixed(2))
  },
  started: false,
  frames: 0,
}

boot().catch((err) => {
  console.error(err)
  const loading = document.getElementById('intro-loading')
  if (loading) loading.textContent = '화면을 불러오지 못했습니다. 새로고침해 주세요.'
})
