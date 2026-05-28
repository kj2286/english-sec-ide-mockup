/**
 * 영어비서 IDE-style — Design Tokens (TypeScript mirror)
 *
 * `styles.css`의 `:root` CSS 변수를 코드에서 접근 가능한 형태로 미러링한다.
 * 토큰의 단일 진실 공급원은 여전히 `styles.css`이며, 본 모듈은:
 *  - 런타임 JS 접근 (chart 라이브러리, canvas, 동적 스타일)
 *  - 타입 안정성 (자동완성 + 오타 방지)
 *  - 디자인 시스템 문서(`IDE_Style_mockup/디자인_시스템_토큰.md`)와의 정합 검증
 * 을 목적으로 한다.
 *
 * 변경 규칙: 토큰을 새로 추가/수정할 때는 `styles.css`, 이 파일,
 * 그리고 토큰 정의서(.md) 세 곳을 함께 갱신한다.
 */

export const color = {
  bg: {
    app:          '#1e1e1e',
    titlebar:     '#3c3c3c',
    actbar:       '#333333',
    sidebar:      '#252526',
    editor:       '#1e1e1e',
    tabActive:    '#1e1e1e',
    tabInactive:  '#2d2d2d',
    hover:        '#2a2d2e',
    selection:    '#094771',
    statusbar:    '#c0392b',
    inspector:    '#252526',
    panelHeader:  '#2d2d2d',
    card:         '#2a2a2b',
    cardHover:    '#323233',
    preview:      '#f7f7f7',
  },
  fg: {
    preview:   '#1a1a1a',
    primary:   '#cccccc',
    secondary: '#9d9d9d',
    muted:     '#6b6b6b',
    bright:    '#ffffff',
    link:      '#4ea1ff',
  },
  border: {
    base:   '#2d2d30',
    strong: '#454545',
  },
  accent: {
    base:  '#e74c3c',
    hover: '#c0392b',
    soft:  'rgba(231,76,60,0.15)',
    fg:    '#ffffff',
  },
  semantic: {
    info:  '#4ea1ff',
    warn:  '#ffc857',
    error: '#f48771',
    ok:    '#4ec9b0',
  },
} as const;

export const font = {
  ui:   "'Pretendard', 'Segoe UI', 'Apple SD Gothic Neo', sans-serif",
  mono: "'JetBrains Mono', 'D2Coding', 'Consolas', monospace",
  sizeBase: 13,
} as const;

export const size = {
  titlebarH:  32,
  statusbarH: 22,
  tabH:       35,
  actbarW:    48,
  sidebarW:   280,
  inspectorW: 320,
} as const;

export const radius = {
  sm: 3,
  md: 4,
  lg: 6,
  xl: 8,
  pill: 10,
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

/**
 * CSS 변수 이름 매핑 — 런타임에서 `getComputedStyle().getPropertyValue('--bg-app')`
 * 같은 코드를 쓸 때 오타 없이 참조하기 위한 키.
 */
export const cssVar = {
  bgApp:           '--bg-app',
  bgTitlebar:      '--bg-titlebar',
  bgActbar:        '--bg-actbar',
  bgSidebar:       '--bg-sidebar',
  bgEditor:        '--bg-editor',
  bgTabActive:     '--bg-tab-active',
  bgTabInactive:   '--bg-tab-inactive',
  bgHover:         '--bg-hover',
  bgSelection:     '--bg-selection',
  bgStatusbar:     '--bg-statusbar',
  bgInspector:     '--bg-inspector',
  bgPanelHeader:   '--bg-panel-header',
  bgCard:          '--bg-card',
  bgCardHover:     '--bg-card-hover',
  bgPreview:       '--bg-preview',
  fgPreview:       '--fg-preview',
  textPrimary:     '--text-primary',
  textSecondary:   '--text-secondary',
  textMuted:       '--text-muted',
  textBright:      '--text-bright',
  textLink:        '--text-link',
  border:          '--border',
  borderStrong:    '--border-strong',
  accent:          '--accent',
  accentHover:     '--accent-hover',
  accentSoft:      '--accent-soft',
  accentFg:        '--accent-fg',
  info:            '--info',
  warn:            '--warn',
  error:           '--error',
  ok:              '--ok',
  fontUi:          '--font-ui',
  fontMono:        '--font-mono',
  hTitlebar:       '--h-titlebar',
  hStatusbar:      '--h-statusbar',
  hTab:            '--h-tab',
  wActbar:         '--w-actbar',
  wSidebar:        '--w-sidebar',
} as const;

export type Token = typeof color;
