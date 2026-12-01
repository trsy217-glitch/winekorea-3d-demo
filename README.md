# 🍷 와인코리아 × 효소세상 — 3D 가상체험관 (1차 데모)

영동 와인코리아(샤토마니) 제안용 **Three.js 3D 가상체험관 프로토타입**입니다.
설치 없이 브라우저에서 열리고, 휴대폰 손가락으로 걷고 눌러 볼 수 있습니다.

| 항목 | 내용 |
| --- | --- |
| 라이브 | **https://trsy217-glitch.github.io/winekorea-3d-demo/** (GitHub Pages, 아래 “배포” 참고) |
| 단일 실행 파일 | `downloads/winekorea-3d-demo.html` (607KB, 더블클릭으로 실행) |
| 기술 | Three.js r180 + Vite 7, 외부 이미지·모델 파일 0개(모든 텍스처·모델 절차 생성) |
| 구성 | 4개 존 + 예약 모달 + 현장 QR/MR 미리보기 |

## 4개 존

| 존 | 내용 | 카메라 |
| --- | --- | --- |
| 01 야외 와이너리 정원 | 샤토마니 아치·지붕·포도밭 10열·사이프러스·안내판 | 입구 1인칭 |
| 02 200m 지하 오크통 저장토굴 | 아치형 석조 토굴, 오크통 2단 진열, 50/100/150/200M 표지, 앰버 조명, 먼지 | 토굴 입구 |
| 03 와인 족욕 체험장 | 오크 통 족욕 3개, 김·물결 애니메이션, 안내 배너, 저녁 창 | 입구 |
| 04 샤토마니 × 효소세상 라운지 | 대리석 카운터·진열장, 와인·효소세상 제품 클릭 시 스토리 카드 | 카운터 앞 |

## 조작 (소영 님 취향 반영)

- **방향키(십자 패드) 없음.** 화면을 드래그하면 시선만 부드럽게 회전합니다.
- **바닥을 톡** 누르면 그 자리까지 걸어갑니다(도착 지점에 금빛 링).
- 마우스 휠 / 두 손가락으로 앞뒤 이동. 키보드 `WASD`·화살표 보조 지원.
- 카메라는 **존 경계(bounds)와 충돌체(colliders) 밖으로 절대 나가지 않습니다.**
  (정원 x±12·z −7.2~17, 토굴 x±2.6·z −59.9~0.4 등)
- 상호작용: 아치(→토굴), 토굴 끝 표지판(→족욕), 족욕 통(안내), 배너(족욕 예약), 라운지 제품 4종(제품 카드).

## 예약·MR 화면

- **체험 예약**: 와이너리 투어 7,000원(10인 이상) / 와인 족욕 7,000원(인원 제한 없음) / CEO 패키지 30,000원(30인 이상)
  → 날짜·인원·성함·연락처 입력 → 접수번호가 있는 확인 화면. **데모 시뮬레이션이며 실제 접수·결제는 없습니다.**
- **현장 QR/MR 미리보기**: 카메라 프레임 목업 + 4곳 스탬프 미션(완료 시 시음권·샘플 교환 동선 안내).
- 가격·시간·주소·전화는 와인코리아 공식 안내(2026-11 확인)만 사용했습니다:
  충북 영동군 영동읍 영동황간로 662 · 043-744-3211 · 화–토 09:00–18:00, 체험 10–17시.

## 실행 / 빌드

```bash
cd repos/winekorea-3d
npm install          # three, vite
npm run dev          # http://localhost:5180
npm run build        # dist/ (정적 파일)
npm run inline       # dist + JS/CSS 인라인 → downloads/winekorea-3d-demo.html
```

`?q=low` 를 붙이면 저사양 모드(안티앨리어싱 끄기, 픽셀비 1)로 열립니다.

## 배포 (GitHub Pages — 2026-12-01 완료)

| 항목 | 내용 |
| --- | --- |
| 저장소 | `https://github.com/trsy217-glitch/winekorea-3d-demo` (Public) |
| 라이브 | **`https://trsy217-glitch.github.io/winekorea-3d-demo/`** |
| 방식 | `main` = 소스, `gh-pages` = 빌드 산출물 → Pages가 `gh-pages` 루트를 서빙 |

`dist/`는 `.gitignore`에 있어 소스 브랜치에는 올리지 않고, 빌드 결과만 `gh-pages`에 push합니다.

```bash
cd repos/winekorea-3d
npm run build

# 빌드 결과를 gh-pages 브랜치로 올리기
rm -rf /tmp/ghp && mkdir /tmp/ghp && cp -r dist/. /tmp/ghp/ && touch /tmp/ghp/.nojekyll
cd /tmp/ghp && git init -b gh-pages \
  && git add -A && git commit -m "deploy: 빌드 산출물" \
  && git push --force https://github.com/trsy217-glitch/winekorea-3d-demo.git gh-pages
```

수정한 소스는 `main`에 push하고, 위 명령으로 `gh-pages`를 갱신하면 1분 안에 라이브에 반영됩니다.
(약 600KB, Three.js 포함. 서버·DB 없음.)

> Vercel로 옮길 경우: `gh-pages` 대신 Vercel에 저장소를 Import하고 Framework `Vite`를 고르면 같은 결과가 나옵니다.

## 수정 포인트

| 파일 | 내용 |
| --- | --- |
| `src/config.js` | 존 소개 문구, 체험 패키지·가격·최소 인원, 스탬프, 효소세상 제품 문구 |
| `src/zones/garden.js` · `cellar.js` · `footbath.js` · `lounge.js` | 각 존의 3D 구성·조명·경계 |
| `src/props.js` | 오크통·와인병·제품·스툴 등 공용 소품 |
| `src/tex.js` | 석재·목재·대리석·간판 등 절차적 텍스처 |
| `src/ui.js` | 예약·MR·제품 카드·도움말 화면 |
| `src/styles.css` | HUD·모달 디자인(모바일 우선) |

## 검증 결과 (2026-11-29)

- 4개 존 전환·아치/포탈 클릭 이동·바닥 탭 이동·드래그 시선·경계 clamp 동작 확인
- 예약: CEO 패키지 선택 시 최소 30인 자동 적용, 30명 × 30,000원 = 900,000원, 접수번호 발급 화면 확인
- MR: 스탬프 4개 토글 시 `4 / 4` 및 보상 문구 표시
- 콘솔 오류 0건, 단일 실행 파일(`file://`)에서도 정상 동작
- 스크린샷: `downloads/winekorea-3d-preview-*.png` (데스크톱 1280×800, 모바일 390×844)

## 남은 일 (2단계 제안용)

- 실제 예약 접수 연동(구글시트·알림톡), 현장 QR WebAR 실구현, 다국어(영문), GA4 이벤트
- 와이너리 실사 360° 파노라마로 교체하면 로딩을 늘리지 않고 사실감을 크게 올릴 수 있습니다.
