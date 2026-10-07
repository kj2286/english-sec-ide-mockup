# 영어비서 IDE Mockup — 빠른 시작

> Vite + React + TypeScript 기반. **소스 `index.html` 은 더블클릭해도 안 열립니다** (Vite가 `/src/main.tsx` 를 번들링해야 동작).

---

## ✅ 옵션 1 — 그냥 보고 싶다 (더블클릭으로 열기)

`dist-offline/index.html` 을 더블클릭하세요. 로컬 파일 시스템(`file://`)에서도 동작하도록 상대경로로 빌드된 정적 파일입니다.

```
dist-offline/
├─ index.html        ← 이걸 더블클릭
└─ assets/
   ├─ index-*.js
   └─ index-*.css
```

> Material Icons / Inter / Pretendard 같은 Google Fonts는 인터넷 연결 필요.

---

## ✅ 옵션 2 — 개발 환경으로 띄우기 (이어서 작업)

```bash
npm install
npm run dev          # http://localhost:5173/
```

수정 → 핫리로드 → 바로 반영.

빌드:
```bash
npm run build        # 기본: GitHub Pages용 (base: /english-sec-ide-mockup/)
VITE_BASE=./ npm run build   # 파일 직접 열기용 (base: ./)
npm run preview      # 빌드 결과 미리보기
```

---

## 🌐 현재 배포

- **외부 URL (영구)**: https://kj2286.github.io/english-sec-ide-mockup/
- **소스 GitHub**: https://github.com/kj2286/english-sec-ide-mockup
- **원본 GitHub**: https://github.com/Post-Math/english_sec_mvp_IDE_Style_mockup

GitHub Pages 재배포:
```bash
npm run build
npx gh-pages -d dist
```

---

## 🎨 디자인 시스템

- **컬러**: Airbnb DLS (Rausch `#FF5A5F`, light theme, soft shadow)
- **타이포**: Inter (영문) + Pretendard (한글) + JetBrains Mono (코드/메타)
- **아이콘**: Google Material Symbols Rounded (ligature 방식 — `<span class="mi">edit_note</span>`)
- **모션**: Framer Motion (v12) — `MotionConfig` 으로 글로벌 ease/duration 통일

자세한 토큰은 `src/styles.css` 의 `:root` + 하단 `AIRBNB DESIGN LANGUAGE OVERRIDE LAYER` 섹션 참고.

---

## 📁 디렉토리 구조

```
src/
├─ shell/                # AppShell, TitleBar, ActivityBar, SideBar, EditorArea, Inspector, StatusBar, CommandPalette
├─ panels/               # Explorer, Generate, Students, Presets, Stub
│  └─ generate/          # 5종 마법사 + outputHtml
├─ screens/              # Welcome, ClassList, StudentRoster, TestManagement, TestCreate, TestDetail, ReportGeneration, ReportPreview, ReportSend, ContentPlaceholder
├─ data/                 # mockProjects, mockClasses, reports
├─ ui/tokens.ts          # 디자인 토큰 TS 미러
├─ store.ts              # Zustand workspace store
├─ types.ts
└─ styles.css            # 디자인 시스템 + Airbnb 오버라이드 레이어
```

## 🔑 주요 의존성

- `react@18` + `react-dom@18` + `vite@5`
- `zustand` (state)
- `cmdk` (Command Palette)
- `react-hotkeys-hook` (단축키)
- `framer-motion@12` (애니메이션)
- `gh-pages` (배포)

## ⚠️ 알려진 이슈

- 일부 wizard step UI에 emoji 잔존 (점진적으로 Material Icons로 교체 중)
- `outputHtml.ts` (생성 결과물 템플릿) 는 별도 디자인 시스템 사용 — 영어비서 본체와 분리됨
