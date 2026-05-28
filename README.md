# 영어비서 — IDE-Style Mockup

> **학원 영어강사용 컨텐츠 제작 IDE** (PoC v0.1)
>
> VS Code 메타포 안에서 5종 컨텐츠(동형모의·지문분석·워크북·어휘·미니북)를 마법사로 만들고, 결과물을 브라우저 미리보기 창에서 직접 편집한다.

## Quick Start

```bash
npm install
npm run dev          # http://localhost:5173/

npm run typecheck    # tsc --noEmit
npm run build        # production build → dist/
npm run preview      # serve built bundle
```

## Repo Layout

```
english-secretary-ide/
├─ src/                              # React 앱 소스
│  ├─ shell/                         # AppShell, ActivityBar, SideBar, EditorArea, StatusBar 등
│  ├─ panels/                        # Explorer / Generate / Students / Presets
│  ├─ panels/generate/               # 5종 마법사 + BrowserPreview + outputHtml
│  ├─ screens/                       # Welcome, ContentPlaceholder
│  ├─ data/mockProjects.ts           # 시드 데이터 (Ver 1.0에서 IndexedDB로 교체 예정)
│  └─ ui/tokens.ts                   # 디자인 토큰 TS 미러
├─ docs/                             # 기획·계획 문서
│  ├─ product_description.md         # 제품 UI/UX 10대 원칙
│  ├─ 개발계획서_초안.md             # 기술 스택 · §4.3 마법사 패턴 · IndexedDB
│  ├─ MVP_통합매핑.md                # 5종 MVP → 마법사 단계 매핑
│  ├─ 평가리포트_v0.1.md             # 3축 평가 (2.95/5) + L1~L5/C1~C5 제안
│  ├─ 디자인_시스템_토큰.md          # 색·간격·타이포
│  ├─ 2026-05-27_상품런칭_회의자료.md / .html   # 회의용 자료 (HTML은 풀스크린 슬라이드)
│  └─ wireframes/                    # 5장 와이어프레임 HTML + 공통 CSS
├─ index.html · vite.config.ts · tsconfig*.json · package.json
└─ README.md · .gitignore
```

## Stack

- **React 18** + **TypeScript** + **Vite 5**
- **Zustand** — 워크스페이스 상태(activePanel, tabs, inspector, currentProject)
- **cmdk** — Command Palette (`Ctrl+Shift+P`)
- **react-hotkeys-hook** — 단축키
- (계획) IndexedDB(Dexie) + 백엔드 동기 / TipTap 본문 편집기

## 구현된 것 (PoC 범위)

| 영역 | 항목 |
|---|---|
| 셸 | Title / Activity(6+1) / Side / Editor(Tabs) / Status / Inspector(5탭) |
| 5종 마법사 | MockExam · PassageAnalysis · Workbook · Vocabulary · MiniBook — 좌 폼 / 우 라이브 프리뷰 |
| 저장/인쇄 단계 | 5종 모두 iframe + `contentEditable` 브라우저 윈도우 (본문 직접 편집) |
| Status Bar | 누적 자산 카운터 (📂 N 프로젝트 · 🎨 N Preset · 📝 N 컨텐츠 · 💎 N PT) |
| Sidebar 패널 | Explorer · Generate · Students(4메뉴) · Presets(2메뉴) · 검색/마켓 stub |
| 단축키 | `Ctrl+Shift+ P / E / F / G / Y / M / L / I` |

## 미구현 (의도적 — Ver 1.0+)

- 실제 컨텐츠 생성 백엔드 연동 (5종 MVP — 본 리포 범위 밖, 회사 내부 별도 폴더)
- 인증 · 결제 · PT 충전
- IndexedDB 영속화 + 백엔드 동기
- HWPX 정본 출력 5종 통합 ([L3](docs/평가리포트_v0.1.md))
- 학생관리 / 나만의 프리셋 실기능 — 메뉴 자리만 확보
- AI MCP 어댑터 — mock 응답

전체 미구현 항목은 [`docs/평가리포트_v0.1.md`](docs/평가리포트_v0.1.md) §1.3 / §2.4 와 [`docs/2026-05-27_상품런칭_회의자료.md`](docs/2026-05-27_상품런칭_회의자료.md) §5 (로드맵) 참고.

## 단축키

| Shortcut | 동작 |
|---|---|
| `Ctrl+Shift+P` | Command Palette |
| `Ctrl+Shift+E` | 탐색기 토글 |
| `Ctrl+Shift+F` | 검색 토글 |
| `Ctrl+Shift+G` | 컨텐츠 생성 패널 토글 |
| `Ctrl+Shift+Y` | 나만의 프리셋 토글 |
| `Ctrl+Shift+M` | 컨텐츠 마켓 토글 |
| `Ctrl+Shift+L` | 학생 관리 토글 |
| `Ctrl+Shift+I` | Inspector 토글 |

## 회의 자료

상품 런칭 회의용 슬라이드는 `docs/2026-05-27_상품런칭_회의자료.html`을 브라우저로 열어 보세요.

- `←` / `→` / `Space` / `Page Up/Down` 으로 탐색
- `F` 또는 `F11` 으로 전체화면
- `Home` / `End` / 숫자 `1~9` 직접 점프

## 라이선스 / 권리

내부 PoC. 외부 배포 전 라이선스 문구 별도 결정 필요.
