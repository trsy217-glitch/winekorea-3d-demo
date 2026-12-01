import * as THREE from 'three'

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a))

const PITCH_MIN = -0.5
const PITCH_MAX = 0.9
export const EYE = 1.65

/**
 * 1인칭 카메라 리그 — 소영 님 취향 반영
 * · 화면을 가리는 방향키 없이 드래그로 시선, 바닥 탭·휠·핀치로 걷기
 * · 위치는 매 프레임 존 경계(bounds)와 충돌체(colliders) 안으로 고정
 */
export class CameraRig {
  constructor(camera, dom, { bounds, colliders = [] } = {}) {
    this.camera = camera
    this.dom = dom
    this.bounds = bounds || { minX: -3, maxX: 3, minZ: -3, maxZ: 3, minY: 1.2, maxY: 2.4 }
    this.colliders = colliders

    this.pos = new THREE.Vector3(0, EYE, 4)
    this.goalPos = this.pos.clone()
    this.yaw = 0
    this.pitch = 0.05
    this.goalYaw = 0
    this.goalPitch = 0.05
    this.baseYaw = 0

    this.dragging = false
    this.moved = 0
    this.tween = null
    this.gliding = false
    this.enabled = true
    this.onUserInput = null
    this.onTap = null

    this.pointers = new Map()
    this.pinch = null
    this._downAt = 0
    this.keys = new Set()

    this._look = new THREE.Vector3()
    this._step = new THREE.Vector3()

    dom.addEventListener('pointerdown', (e) => this.onDown(e))
    dom.addEventListener('pointermove', (e) => this.onMove(e))
    dom.addEventListener('pointerup', (e) => this.onUp(e))
    dom.addEventListener('pointercancel', (e) => this.onUp(e))
    dom.addEventListener('wheel', (e) => this.onWheel(e), { passive: false })
    dom.addEventListener('contextmenu', (e) => e.preventDefault())

    window.addEventListener('keydown', (e) => {
      if (!this.enabled) return
      this.keys.add(e.key.toLowerCase())
    })
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()))
  }

  static lookFrom(pos, target) {
    const dir = new THREE.Vector3().subVectors(target, pos)
    const len = dir.length() || 1
    const pitch = Math.asin(clamp(-dir.y / len, -1, 1))
    const yaw = Math.atan2(-dir.x, -dir.z)
    return { yaw, pitch: clamp(pitch, PITCH_MIN, PITCH_MAX) }
  }

  clampPos(p) {
    const b = this.bounds
    p.x = clamp(p.x, b.minX, b.maxX)
    p.z = clamp(p.z, b.minZ, b.maxZ)
    p.y = clamp(p.y, b.minY, b.maxY)
    return p
  }

  avoidColliders(p, margin = 0.4) {
    for (const c of this.colliders || []) {
      const dx = p.x - c.x
      const dz = p.z - c.z
      const d = Math.hypot(dx, dz)
      const r = c.r + margin
      if (d < r) {
        if (d < 0.0001) {
          p.x = c.x + r
          p.z = c.z
        } else {
          p.x = c.x + (dx / d) * r
          p.z = c.z + (dz / d) * r
        }
      }
    }
    return this.clampPos(p)
  }

  setZone({ bounds, colliders = [], pose, instant = true }) {
    this.bounds = bounds
    this.colliders = colliders
    const target = new THREE.Vector3(pose.pos[0], pose.pos[1], pose.pos[2])
    this.clampPos(target)
    const look = CameraRig.lookFrom(target, new THREE.Vector3(pose.target[0], pose.target[1], pose.target[2]))
    this.baseYaw = look.yaw

    if (instant) {
      this.pos.copy(target)
      this.goalPos.copy(target)
      this.yaw = this.goalYaw = look.yaw
      this.pitch = this.goalPitch = look.pitch
      this.tween = null
      this.gliding = false
    } else {
      this.tween = {
        t: 0,
        duration: 1.4,
        from: { pos: this.pos.clone(), yaw: this.yaw, pitch: this.pitch },
        to: { pos: target, yaw: this.yaw + wrapAngle(look.yaw - this.yaw), pitch: look.pitch },
      }
    }
  }

  _shiftBy(forward, right) {
    const y = this.goalYaw
    const p = this.goalPos.clone()
    p.x += -Math.sin(y) * forward + Math.cos(y) * right
    p.z += -Math.cos(y) * forward - Math.sin(y) * right
    this.avoidColliders(p, 0.4)
    this.goalPos.copy(p)
    this.tween = null
    this.gliding = true
  }

  glideBy(distance) {
    if (!distance) return
    this._shiftBy(distance, 0)
    this.onUserInput && this.onUserInput()
  }

  glideTo(point) {
    const b = this.bounds
    const p = new THREE.Vector3(clamp(point.x, b.minX, b.maxX), EYE, clamp(point.z, b.minZ, b.maxZ))
    this.avoidColliders(p, 0.5)
    this.goalPos.copy(p)
    this.tween = null
    this.gliding = true
    this.onUserInput && this.onUserInput()
  }

  /* ---------------- 입력 ---------------- */
  onDown(e) {
    if (!this.enabled) return
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    this.moved = 0
    this.dragging = true
    this._downAt = performance.now()
    if (this.pointers.size === 2) {
      const [a, b] = [...this.pointers.values()]
      this.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) }
    }
    try { this.dom.setPointerCapture(e.pointerId) } catch {}
    this.onUserInput && this.onUserInput()
  }

  onMove(e) {
    if (!this.pointers.has(e.pointerId)) return
    const prev = this.pointers.get(e.pointerId)
    const dx = e.clientX - prev.x
    const dy = e.clientY - prev.y
    prev.x = e.clientX
    prev.y = e.clientY

    if (this.pointers.size === 2) {
      const [a, b] = [...this.pointers.values()]
      const d = Math.hypot(a.x - b.x, a.y - b.y)
      if (this.pinch && this.pinch.d > 8) this.glideBy(clamp((d - this.pinch.d) * 0.012, -0.2, 0.2))
      this.pinch = { d }
      return
    }

    if (!this.dragging) return
    this.moved += Math.abs(dx) + Math.abs(dy)
    if (this.moved > 3) this.tween = null
    this.goalYaw -= dx * 0.0045
    this.goalPitch = clamp(this.goalPitch - dy * 0.0034, PITCH_MIN, PITCH_MAX)
  }

  onUp(e) {
    const wasSingle = this.pointers.size === 1
    this.pointers.delete(e.pointerId)
    if (this.pointers.size < 2) this.pinch = null
    if (this.pointers.size === 0) this.dragging = false

    if (wasSingle && this.moved < 9 && performance.now() - this._downAt < 520) {
      this.onTap && this.onTap(e.clientX, e.clientY)
    }
  }

  onWheel(e) {
    if (!this.enabled) return
    e.preventDefault()
    const delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY
    this.glideBy(clamp(-delta * 0.0045, -0.9, 0.9))
  }

  /* ---------------- 프레임 ---------------- */
  update(dt) {
    const step = Math.min(dt, 0.06)

    // 키보드 보조 (WASD · 화살표) — 화면 버튼은 없음
    if (this.enabled && this.keys.size) {
      const k = this.keys
      let f = 0, r = 0
      if (k.has('w') || k.has('arrowup')) f += 1
      if (k.has('s') || k.has('arrowdown')) f -= 1
      if (k.has('a')) r -= 1
      if (k.has('d')) r += 1
      if (k.has('arrowleft')) this.goalYaw += 0.035
      if (k.has('arrowright')) this.goalYaw -= 0.035
      if (f || r) this.moveBy(f * 2.2 * step, r * 2.2 * step)
    }

    if (this.tween) {
      const tw = this.tween
      tw.t = Math.min(1, tw.t + step / tw.duration)
      const e = easeInOut(tw.t)
      this.goalPos.lerpVectors(tw.from.pos, tw.to.pos, e)
      this.goalYaw = tw.from.yaw + (tw.to.yaw - tw.from.yaw) * e
      this.goalPitch = tw.from.pitch + (tw.to.pitch - tw.from.pitch) * e
      this.clampPos(this.goalPos)
      if (tw.t >= 1) this.tween = null
    }

    this.clampPos(this.goalPos)
    this.goalPitch = clamp(this.goalPitch, PITCH_MIN, PITCH_MAX)

    const kp = 1 - Math.exp(-6.5 * step)
    const move = this._step.copy(this.goalPos).sub(this.pos).multiplyScalar(kp)
    const maxStep = 3.0 * step
    if (move.length() > maxStep) move.setLength(maxStep)
    this.pos.add(move)
    if (this.gliding && this.pos.distanceToSquared(this.goalPos) < 1e-4) this.gliding = false

    const kl = 1 - Math.exp(-15 * step)
    this.yaw += wrapAngle(this.goalYaw - this.yaw) * kl
    this.pitch += (this.goalPitch - this.pitch) * kl

    this.avoidColliders(this.pos, 0.3)

    const cp = Math.cos(this.pitch)
    this.camera.position.copy(this.pos)
    this._look.set(
      this.pos.x - Math.sin(this.yaw) * cp,
      this.pos.y - Math.sin(this.pitch),
      this.pos.z - Math.cos(this.yaw) * cp,
    )
    this.camera.lookAt(this._look)
  }

  moveBy(forward, right) {
    this._shiftBy(forward, right)
  }
}
