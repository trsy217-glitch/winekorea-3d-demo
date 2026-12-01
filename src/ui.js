import { PACKAGES, STAMPS, PRODUCTS, SITE, NOTICE, ZONES } from './config.js'

const $ = (sel, root = document) => root.querySelector(sel)
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const won = (n) => n.toLocaleString('ko-KR')

const sheet = $('#sheet')
const body = $('#sheet-body')
let lastFocus = null

/* ---------------- 시트 열기/닫기 ---------------- */
function open(html, { onMount } = {}) {
  lastFocus = document.activeElement
  body.innerHTML = html
  sheet.hidden = false
  sheet.querySelector('.sheet-panel').scrollTop = 0
  onMount && onMount(body)
  const closeBtn = sheet.querySelector('.sheet-close')
  closeBtn && closeBtn.focus({ preventScroll: true })
}

export function close() {
  if (sheet.hidden) return
  sheet.hidden = true
  body.innerHTML = ''
  if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true })
}

sheet.addEventListener('click', (e) => {
  if (e.target.dataset && e.target.dataset.close) close()
})
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') close()
})

/* ---------------- 존 카드 ---------------- */
export function showZone(zone) {
  const data = ZONES.find((z) => z.id === zone)
  if (!data) return
  $('#zone-no').textContent = data.no
  $('#zone-name').textContent = data.name
  $('#zone-en').textContent = data.en
  $('#zone-desc').textContent = data.desc
  const chips = $('#zone-chips')
  chips.innerHTML = data.chips.map((c) => `<span>${esc(c)}</span>`).join('')
  document.querySelectorAll('.zone-tab').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.zone === zone)
  })
}

/* ---------------- 토스트 ---------------- */
let toastTimer = null
export function toast(msg, ms = 2400) {
  const el = $('#toast')
  el.textContent = msg
  el.classList.add('show')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => el.classList.remove('show'), ms)
}

/* ---------------- 예약 ---------------- */
export function openBook(preselect) {
  const today = new Date()
  const iso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  open(
    `
    <p class="eyebrow">Reservation</p>
    <h3>와이너리 체험 예약</h3>
    <p class="lead">체험을 고르고 날짜·인원을 입력하면 접수 화면까지 바로 확인할 수 있습니다. <b>본 화면은 데모</b>이며 실제 접수는 이루어지지 않습니다.</p>

    <div class="pkg-list" role="radiogroup" aria-label="체험 선택">
      ${PACKAGES.map((p) => `
        <label class="pkg" data-pkg="${p.id}">
          <input type="radio" name="pkg" value="${p.id}" ${p.id === (preselect || 'tour') ? 'checked' : ''} />
          <span class="radio"></span>
          <span class="pkg-main">
            <strong>${esc(p.name)}</strong>
            <em>${esc(p.meta)} · ${esc(p.note)}</em>
          </span>
          <span class="pkg-price"><b>${won(p.price)}원</b><span>${esc(p.unit)}</span></span>
        </label>`).join('')}
    </div>

    <div class="form-grid">
      <div class="field">
        <label for="bk-date">방문 날짜</label>
        <input id="bk-date" type="date" min="${iso}" value="${iso}" />
      </div>
      <div class="field">
        <label for="bk-people">인원</label>
        <input id="bk-people" type="number" inputmode="numeric" min="1" max="200" value="10" />
      </div>
      <div class="field full">
        <label for="bk-name">예약자 성함</label>
        <input id="bk-name" type="text" placeholder="예: 이소영" autocomplete="name" />
      </div>
      <div class="field full">
        <label for="bk-phone">연락처</label>
        <input id="bk-phone" type="tel" inputmode="tel" placeholder="010-0000-0000" autocomplete="tel" />
      </div>
    </div>

    <div class="total-row"><span>예상 금액 (인원 × 1인 요금)</span><b id="bk-total">70,000원</b></div>
    <p class="form-error" id="bk-error"></p>

    <div class="sheet-actions">
      <button class="btn btn-gold" type="button" id="bk-submit">예약 신청하기</button>
    </div>
    <p class="note">운영시간 ${esc(SITE.hours)} · 체험은 10시–17시 사이 진행됩니다. 실제 예약·문의 ${esc(SITE.tel)}.<br />${esc(NOTICE)}</p>
    `,
    {
      onMount(root) {
        const state = { pkg: preselect || 'tour' }
        const dateEl = $('#bk-date', root)
        const peopleEl = $('#bk-people', root)
        const nameEl = $('#bk-name', root)
        const phoneEl = $('#bk-phone', root)
        const totalEl = $('#bk-total', root)
        const errEl = $('#bk-error', root)

        const current = () => PACKAGES.find((p) => p.id === state.pkg)

        function sync({ resetPeople = false } = {}) {
          const p = current()
          root.querySelectorAll('.pkg').forEach((el) => el.classList.toggle('is-on', el.dataset.pkg === p.id))
          const min = p.min
          peopleEl.min = String(min)
          if (resetPeople || Number(peopleEl.value) < min) peopleEl.value = String(min)
          peopleEl.previousElementSibling.textContent = p.min > 1 ? `인원 (최소 ${p.min}인)` : '인원'
          totalEl.textContent = `${won(p.price * Math.max(1, Number(peopleEl.value) || 1))}원`
        }

        root.querySelectorAll('.pkg').forEach((el) => {
          el.addEventListener('click', () => {
            state.pkg = el.dataset.pkg
            root.querySelector(`input[value="${state.pkg}"]`).checked = true
            sync({ resetPeople: true })
          })
        })
        peopleEl.addEventListener('input', () => {
          const p = current()
          const v = Number(peopleEl.value) || 0
          totalEl.textContent = `${won(p.price * Math.max(1, v))}원`
        })

        $('#bk-submit', root).addEventListener('click', () => {
          const p = current()
          const people = Number(peopleEl.value) || 0
          const name = nameEl.value.trim()
          const phone = phoneEl.value.trim()
          const digits = phone.replace(/\D/g, '')
          const dateVal = dateEl.value

          if (!dateVal) return fail('방문 날짜를 선택해 주세요.')
          if (new Date(`${dateVal}T00:00:00`) < new Date(`${iso}T00:00:00`)) return fail('오늘 이후 날짜를 선택해 주세요.')
          if (people < p.min) return fail(`‘${p.name}’은(는) ${p.min}인 이상 예약입니다.`)
          if (!name) return fail('예약자 성함을 입력해 주세요.')
          if (digits.length < 9) return fail('연락처를 정확히 입력해 주세요.')

          errEl.textContent = ''
          showReceipt({ pkg: p, dateVal, people, name, phone })
        })

        function fail(msg) {
          errEl.textContent = msg
        }

        sync()
      },
    },
  )
}

function showReceipt({ pkg, dateVal, people, name, phone }) {
  const d = new Date(`${dateVal}T00:00:00`)
  const days = ['일', '월', '화', '수', '목', '금', '토']
  const dateText = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')} (${days[d.getDay()]})`
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase()
  const no = `WK-${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${rand}`
  const total = pkg.price * people

  open(`
    <div class="receipt">
      <div class="check">✓</div>
      <p class="eyebrow" style="margin-bottom:6px">Demo confirmation</p>
      <h3 style="text-align:center">예약이 접수된 화면입니다</h3>
      <p class="no">${esc(no)}</p>
      <dl>
        <dt>체험</dt><dd>${esc(pkg.name)}</dd>
        <dt>방문일</dt><dd>${esc(dateText)}</dd>
        <dt>인원</dt><dd>${people}명</dd>
        <dt>예약자</dt><dd>${esc(name)}</dd>
        <dt>연락처</dt><dd>${esc(phone)}</dd>
        <dt>예상 금액</dt><dd>${won(total)}원</dd>
      </dl>
      <div class="sheet-actions">
        <button class="btn btn-gold" type="button" data-close="1">확인</button>
      </div>
      <p class="note">${esc(NOTICE)}<br />실제 예약 문의 ${esc(SITE.tel)} · ${esc(SITE.hours)}</p>
    </div>
  `)
}

/* ---------------- 현장 QR MR ---------------- */
export function openMR() {
  const checked = new Set()
  open(
    `
    <p class="eyebrow">On-site MR Preview</p>
    <h3>현장 QR 체험 미리보기</h3>
    <p class="lead">현장에 붙은 QR을 휴대폰 카메라로 찍으면 앱 설치 없이 브라우저에서 열립니다. 화면 위에 가상 도슨트와 발효 스토리가 겹쳐 보이고, 4곳을 돌면 스탬프가 완성됩니다.</p>

    <div class="mr-frame" aria-hidden="true">
      <div class="scan"></div>
      <span class="ar-tag">MR · LIVE</span>
      <div class="ar-card">
        <b>오크통 저장토굴 · 200m</b>
        <span>“지금 보고 계신 통은 샤토마니 레드 숙성용입니다.”</span>
      </div>
    </div>

    <div class="stamp-head">
      <strong>스탬프 미션</strong>
      <span id="stamp-count">0 / 4</span>
    </div>
    <div class="stamps">
      ${STAMPS.map((s) => `
        <button class="stamp" type="button" data-stamp="${s.id}">
          <span class="mark">✓</span>
          <span><b>${esc(s.label)}</b><span>${esc(s.hint)}</span></span>
        </button>`).join('')}
    </div>
    <div class="reward" id="reward">스탬프 4개 완성 — 시음권 또는 효소세상 샘플 교환으로 이어지는 동선을 제안합니다. (현장 운영 정책에 맞춰 조정)</div>

    <div class="sheet-actions">
      <button class="btn" type="button" id="mr-reset">스탬프 초기화</button>
      <button class="btn btn-gold" type="button" data-close="1">확인</button>
    </div>
    <p class="note">현장 QR·MR 화면은 2단계 구축 항목입니다. 이 화면은 체험 방식과 스탬프 동선을 미리 보여주는 데모입니다.</p>
    `,
    {
      onMount(root) {
        const count = $('#stamp-count', root)
        const reward = $('#reward', root)
        const sync = () => {
          count.textContent = `${checked.size} / 4`
          reward.classList.toggle('show', checked.size === 4)
          root.querySelectorAll('.stamp').forEach((el) => el.classList.toggle('is-on', checked.has(el.dataset.stamp)))
        }
        root.querySelectorAll('.stamp').forEach((el) => {
          el.addEventListener('click', () => {
            const id = el.dataset.stamp
            if (checked.has(id)) checked.delete(id)
            else checked.add(id)
            sync()
            if (checked.size === 4) toast('스탬프 4개 완성!')
          })
        })
        $('#mr-reset', root).addEventListener('click', () => {
          checked.clear()
          sync()
        })
      },
    },
  )
}

/* ---------------- 제품 카드 ---------------- */
export function openProduct(key) {
  const p = PRODUCTS[key]
  if (!p) return
  open(`
    <p class="eyebrow">Lounge Selection</p>
    <div class="product-head">
      <div class="product-thumb">${p.tag === '와인코리아' ? '🍷' : '🌿'}</div>
      <div class="product-meta">
        <span class="tag">${esc(p.tag)}</span>
        <h4>${esc(p.name)}</h4>
        <p>${esc(p.spec)}</p>
      </div>
    </div>
    <p class="product-story">${esc(p.story)}</p>
    <ul class="fact-list">
      ${p.facts.map((f) => `<li><span>구분</span><span>${esc(f)}</span></li>`).join('')}
    </ul>
    <div class="sheet-actions">
      <button class="btn" type="button" data-close="1">라운지로 돌아가기</button>
      <button class="btn btn-gold" type="button" id="prod-book">체험 예약</button>
    </div>
    <p class="note">효소세상 제품은 건강기능식품이 아닌 일반식품입니다. 표시된 정보는 제안용 데모 기준입니다.</p>
  `, {
    onMount(root) {
      $('#prod-book', root).addEventListener('click', () => openBook('tour'))
    },
  })
}

/* ---------------- 안내 (족욕 등) ---------------- */
export function openInfo(kind) {
  if (kind === 'tub') {
    open(`
      <p class="eyebrow">Wine Foot Bath</p>
      <h3>와인 족욕 체험</h3>
      <p class="lead">포도 향이 가득한 따뜻한 와인 물에 발을 담그는 20분. 인원 제한 없이 이용할 수 있고, 7세 이하 어린이는 무료입니다.</p>
      <ul class="fact-list">
        <li><span>이용 요금</span><span>1인 7,000원</span></li>
        <li><span>소요 시간</span><span>20분 내외</span></li>
        <li><span>가능 시간</span><span>10시–17시</span></li>
        <li><span>예약</span><span>인원 제한 없음 · 사전 예약 권장</span></li>
      </ul>
      <div class="sheet-actions">
        <button class="btn btn-gold" type="button" id="tub-book">족욕 예약하기</button>
      </div>
      <p class="note">${esc(NOTICE)}</p>
    `, {
      onMount(root) {
        $('#tub-book', root).addEventListener('click', () => openBook('footbath'))
      },
    })
  }
}

/* ---------------- 조작 안내 ---------------- */
export function openHelp() {
  open(`
    <p class="eyebrow">How to move</p>
    <h3>둘러보는 방법</h3>
    <div class="help-list">
      <div class="help-item"><i>↔</i><div><b>드래그</b> — 화면을 좌우로 끌면 시선이 부드럽게 돌아갑니다. 위아래로는 각도만 조금 움직입니다.</div></div>
      <div class="help-item"><i>⌖</i><div><b>바닥 톡</b> — 걷고 싶은 바닥을 누르면 그 자리까지 걸어갑니다. 벽·오크통·족욕 통은 피해 섭니다.</div></div>
      <div class="help-item"><i>+</i><div><b>휠 · 두 손가락</b> — 마우스 휠이나 두 손가락으로 앞뒤로 살짝 이동합니다.</div></div>
      <div class="help-item"><i>◎</i><div><b>눌러 보기</b> — 아치·안내판·족욕 통·제품을 누르면 이동하거나 설명이 열립니다.</div></div>
      <div class="help-item"><i>01</i><div><b>존 이동</b> — 아래 번호를 누르면 정원 · 오크통 토굴 · 족욕장 · 라운지로 바로 이동합니다.</div></div>
    </div>
    <div class="sheet-actions">
      <button class="btn btn-gold" type="button" data-close="1">알겠습니다</button>
    </div>
    <p class="note">화면을 가리는 방향키는 두지 않았습니다. 손가락과 마우스만으로 둘러보세요.</p>
  `)
}

export function initUI() {
  $('#btn-book').addEventListener('click', () => openBook())
  $('#btn-mr').addEventListener('click', () => openMR())
  $('#btn-help').addEventListener('click', () => openHelp())
  return { showZone, openBook, openMR, openProduct, openInfo, openHelp, toast, close }
}
