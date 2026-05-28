# 영어비서 — 5종 MVP × IDE-Style 마법사 UI 통합 매핑 (v0.1)

> 작성일: 2026-05-26
> 작성자: 영어컨텐츠팀 리드 황성진
> 본 문서는 `동형모의_claude / 미니북_claude / 어휘컨텐츠_claude / 워크북_claude / 지문분석{,2,3}_claude` 7개 폴더의 컨텐츠 생성 MVP를 IDE-Style 마법사 UI(`ide-mockup/`)로 통합하기 위한 매핑 명세다.
> 채택 원칙: **개발계획서 §4.3의 5단계 마법사 패턴**(좌: 단계 인디케이터 + 우: 라이브 프리뷰)을 모든 컨텐츠에 일관 적용. 백엔드 호출은 PoC 단계에서는 mock, Ver 1.0에서 실 연동.

---

## 0. 컨텐츠 → MVP 매핑 (단일 진실 공급원)

| # | IDE 컨텐츠 종류 | 채택 MVP | 폴더 | 백엔드 진입점 | 포트 |
|---|---|---|---|---|---|
| ① | **동형모의고사** | `prompt_study` (9-에이전트 파이프라인, end-to-end PASS) | `동형모의_prompt_study/` | LLM 9개 잡 (DAG) — `exam-digitizer → 4병렬 → prompt-architect → item-generator → exam-formatter → equivalence-verifier` | (백엔드 잡 큐) |
| ② | **지문분석지** | V2 채택 | `지문분석2_claude/mvp_지문분석2/` | `uvicorn backend.main:app` | 8000 |
| ③ | **워크북 / 주간지** | 단일 MVP | `워크북_claude/mvp_워크북/` | `python run.py` | 8002 |
| ④ | **어휘 컨텐츠** | 단일 MVP | `어휘컨텐츠_claude/mvp_어휘/` | `python run.py` | 8001 |
| ⑤ | **미니북** | 단일 MVP | `미니북_claude/mvp_미니북/` | `python run.py` | 8004 |

> 지문분석은 V1(단일 페이지 분석)·V2(분석+퀴즈+정답 3페이지)·V3(학원 PDF 10페이지) 3개 버전 중 **V2** 채택. 이유: 페이지 순차 진행 + 강사 inline 편집 + 라이브 프리뷰가 §4.3 마법사 패턴과 정확히 일치. V3 디자인은 Preset 라이브러리(§4.2)에 후속 추가.

---

## 1. 공통 통합 원칙

1. **마법사 셸 컴포넌트는 단일 구현** — `panels/generate/Wizard.tsx` 가 좌측 단계 인디케이터 + 우측 컨텐츠 슬롯. 5종은 각자의 `<Wizard>` 단계 배열만 다름.
2. **단계 컴포넌트 = 좌측 폼 + 우측 라이브 프리뷰** (이중 패널). 각 단계가 `Step<Props>` 인터페이스 구현.
3. **백엔드 어댑터 추상화** — `engines/generate/<contentKind>.ts` 가 각 MVP의 HTTP/CLI 호출을 mock과 실연동 둘 다 지원. PoC 단계 환경변수 `VITE_BACKEND_MODE=mock|live`.
4. **라이브 프리뷰 미리보기는 fixture 우선** — 각 MVP에 이미 있는 `sample_*.json` 또는 `out/*.html`을 `ide-mockup/src/data/fixtures/`에 복사해 mock 모드 표시용.
5. **출력 일관화** — 모든 컨텐츠는 HTML(브라우저) + PDF(인쇄/Playwright) + (옵션) HWPX. Status Bar에서 출력 포맷 토글.

---

## 2. ① 동형모의고사 — `동형모의_prompt_study` 채택 (변경 2026-05-26)

**채택 사유**: `동형모의_claude`는 14일 명세서 상태(코드 미구현)이고 `동형모의_prompt_study`는 2021 한가람고 기출로 **end-to-end 1회 완주 + 검증 PASS** 완료. 마스터 프롬프트(`생성_프롬프트.md` §0~§11 모듈)와 9-에이전트 파이프라인이 실제로 동작 검증된 레퍼런스 구현.

### 2.1 사용자 입력 (4종)

| 입력 | 필수 | 형식 | 설명 |
|---|---|---|---|
| 이전 시험범위 지문 | 필수 | `.md` / `.txt` / `.hwpx` | 기출이 출제된 시험범위 원문 (예: `시험범위지문전체.md`) |
| 실제 기출 시험지 | 필수 | PDF | 그 시험범위로 출제된 기출 (예: `2021_1학년_1학기_중간고사_*.pdf`) |
| 정답 키 | 선택 | `.md` / 텍스트 | 없으면 정답 추정 + 보수 처리 항목 증가 |
| **새 시험범위 지문** | 필수 (Phase C 직전) | `.md` 등 | 출처라벨 포함 (`교과서 / 모의고사 / EBS수능특강 / 자체제작`) |

### 2.2 마법사 6단계 — 9-에이전트 파이프라인 매핑

| Step | 이름 | 매핑되는 에이전트 / Phase | 폼 필드 | 프리뷰 |
|---|---|---|---|---|
| 1 | 프로젝트 | (메타) | 학교·학년·시험명 + 분석 캐시 토글 | 분석 캐시 안내 |
| 2 | Phase A · 기출 역설계 | ① exam-digitizer (게이팅) → ②③④⑤ 병렬 | 기출 PDF + 시험범위 원문 + (정답키) | `analysis/기출_구조화.md` 청사진 표 발췌 |
| 3 | Phase B · 마스터 프롬프트 | ⑥ prompt-architect | (자동) | `생성_프롬프트.md` §0~§11 모듈 헤더 |
| 4 | 새 시험범위 | (Phase C 입력) | 새 시험범위 파일 + 출처라벨 분포 + 변주 시드 토글 | 지문 풀 카드 |
| 5 | Phase C · 생성·검증 | ⑦ item-generator → ⑧ exam-formatter → ⑨ equivalence-verifier | (자동) 진행률 + 5축 품질 평가 | `검증_보고_*.md` + 산술 검산 |
| 6 | 저장/인쇄 | 출력 | md/html/(hwpx)/pdf 토글 + 동봉 리포트 | A3 2단 HTML 미리보기 + 정답·해설·변주 시드·배점 검산 |

### 2.3 결과물 규격 (출처: `생성_프롬프트.md` §8 · `개발_인계_문서.md` §6)

- **생성 대상**: 비듣기 24문항 = 선택형 5~24 (20문항) + 서답형 3~6 (4문항)
- **배점 합계**: **정확히 83.8점** (선택형 68.8 + 서답형 15.0). 듣기 6문항(16.2점)은 오디오 필요로 범위 밖.
- **장문 세트**: 선18·19·20·서5 = 공통 장문 [가]~[마] 5단락 공유
- **자체제작**: 어법 5문항 (선21~24·서6) — 입력 지문 안 쓰고 소재만 차용해 LLM 창작
- **정답 분포 (§5-5)**: ①15% ②20% ③15% ④30% ⑤20% (한가람고 실측 범위), 동일 번호 3연속 금지
- **변주 (§6)**: 같은 시험범위라도 매번 다른 시험지 — 6규칙 (지문↔슬롯 배정 / 정답 위치 / 변형 지점 / 오답 기법 조합 / 왜곡 축 / 자체제작 신작)
- **출력 4종 세트** (md 정본 + html 미리보기 + 검증 보고 + 품질 리포트):
  - `output/동형모의_*.md` (정본, §8 출력 순서: 헤더 → 선택형 → 서답형 → 정답·해설 → 변주 시드 → 배점 검산)
  - `output/동형모의_*.html` (A3 세로 2단, 7페이지, 오버플로 0)
  - `output/검증_보고_*.md` (PASS/FAIL + 적발 사유 + 정정 이력)
  - `output/문항품질_리포트_*.md` (5축 상/중/하 평가)

### 2.4 백엔드 어댑터 (서비스화)
- **잡 큐 + DAG 스케줄러** — 9 에이전트를 의존성대로 (① 게이팅 → ②③④⑤ 병렬 → ⑥ → ⑦ → ⑧ → ⑨)
- **Phase A·B 캐싱** 필수 — 같은 학교·과목 기출이면 Phase A·B는 1회만, Phase C만 시험마다 반복
- **검증 실패 → 자동 재시도 루프** (최대 3회). 초과 시 사람 검토 큐로 에스컬레이션
- **산술 검산은 코드 강제** — 배점 합계·문항 수·정답 분포는 LLM이 아닌 코드로 (실제 발생 버그: 84.8 → 83.8 정정)
- PoC mock: `fixtures/mockExam_*.{md,html}` — `동형모의_prompt_study/output/동형모의_sample01_v1.html` 임베드

---

## 3. ② 지문분석지 (V2 채택)

### 3.1 입력
- 지문 텍스트 (textarea, 최대 1500단어)
- 제목 (선택)
- 옵션: 한국어 해석 포함, 퀴즈 난이도 혼합(`easy_first`/`balanced`/`hard_first`), 모델(`gpt-4o`/`gpt-4o-mini`)

### 3.2 마법사 5단계 (§4.3)

| Step | 이름 | MVP API | 폼 필드 | 프리뷰 |
|---|---|---|---|---|
| 1 | 프로젝트 | - | 학교·학년·회차 메타 | 메타 카드 |
| 2 | 페이지 구성 | (모드 선택) | 분석만 / 분석+퀴즈 / 분석+퀴즈+정답 토글 | 페이지 수 카운트 |
| 3 | 내지 디자인 | (Preset) | Preset 선택 (V2 기본 / V3 학원 핑크) | 디자인 카드 (썸네일) |
| 4 | 출제범위 | `POST /api/analyze` | 지문 textarea + 옵션 | 분석 결과 (그룹별 색칠 + SVG 와이어) |
| 5 | 저장/인쇄 | `POST /api/quiz` | 출력 포맷 | A4 3페이지 HTML iframe + PDF/HWPX |

### 3.3 백엔드 어댑터
- `engines/generate/passageAnalysis.ts`
- Mock fixture: `mvp_지문분석2/frontend/fixtures/sample_analysis.json` + `sample_quiz.json`

---

## 4. ③ 워크북 / 주간지

### 4.1 입력
- 본교재 텍스트 (textarea 또는 .txt/.md/.pdf 업로드, 최대 5MB)
- 학년 라디오 (`고1`/`고2`/`고3`)
- 17종 문제유형 체크박스 (`blank_inference`, `implicit_meaning`, `topic`, `title`, `irrelevant`, `ordering`, ...) — 카테고리 그룹화 권장

### 4.2 마법사 5단계 (§4.3)

| Step | 이름 | MVP 기능 | 폼 필드 | 프리뷰 |
|---|---|---|---|---|
| 1 | 프로젝트 | 폼 입력 | 본교재 업로드 + 학년 | 업로드 미리보기 |
| 2 | 페이지 구성 | 유형 체크 | **카테고리 토글: 추론/대의/논리/어휘·어법** | 선택된 유형 카드 |
| 3 | 내지 디자인 | (정적 CSS) | Preset 선택 | 디자인 썸네일 |
| 4 | 출제범위 | `difficulty` | normal/hard 라디오 | 난이도 카드 |
| 5 | 저장/인쇄 | `POST /generate` → `/workbook/{wid}` | 출력 포맷 | 6문항 카드 + 정답·해설 |

### 4.3 카테고리 그룹화 (UX 개선)
- **추론**: blank_inference, implicit_meaning
- **대의**: topic, title, main_idea
- **논리**: irrelevant, ordering, insert
- **어휘·어법**: grammar, vocab, word_form
- **기타**: …

### 4.4 백엔드 어댑터
- `engines/generate/workbook.ts`
- Mock fixture: 워크북 샘플 HTML 일부 임베드

---

## 5. ④ 어휘 컨텐츠

### 5.1 입력
- `.txt` 파일 (드래그&드롭, 100~30000자)
- 필수 포맷: `● 섹션헤더` 줄로 섹션 구분
- 메타: 학년·과목 (예: "고1 1학기 기말고사")

### 5.2 마법사 4단계 (§4.3)

| Step | 이름 | MVP 함수 | 폼 필드 | 프리뷰 |
|---|---|---|---|---|
| 1 | 프로젝트 | 폼 | 학년·과목·시험명 | 메타 카드 |
| 2 | 컨텐츠 구성 | `split_sections` | 단어장 / 테스트 / 둘 다 토글 | 섹션 헤더 자동 추출 리스트 |
| 3 | 내지 디자인 | (Jinja2 result.html) | Preset 선택 (라벤더 기본) | 카드 그리드 썸네일 |
| 4 | 출제범위 / 저장 | `extract` → `/book/{pid}` | 파일 업로드 + 출력 포맷 | 카드 그리드 라이브 프리뷰 |

> 어휘는 §4.3 표에서 "프로젝트 → 컨텐츠구성 → 내지디자인 → 출제범위 → 저장/인쇄" 5단계로 명시되어 있으나, MVP 흐름 (입력 → 분할 → 추출 → 결과)이 4단계라 **저장/인쇄**를 4단계에 통합하거나 5단계로 분리 둘 다 가능. **본 통합본은 5단계 유지** (인쇄 단계의 출력 포맷 선택을 위해).

### 5.3 백엔드 어댑터
- `engines/generate/vocabulary.ts`
- Mock fixture: `mvp_어휘/tests/fixtures/sample_book.json`

---

## 6. ⑤ 미니북

### 6.1 입력
- 메타: 학교·학년·시험명·범위·발행일·테마색 (현재 `green`만)
- N개 지문: textarea 또는 `.txt` 일괄 업로드 (구분자: 빈 줄 2개+, `---`, `===`)
- 옵션: 표지/목차/종합어휘, 카툰 생성(+$0.04/지문), 스타일(`lineart`/`pastel`/`webtoon`), 모델(`gpt-4o`/`gpt-5.4-mini`)

### 6.2 마법사 5단계 (§4.3)

| Step | 이름 | MVP 단계 | 폼 필드 | 프리뷰 |
|---|---|---|---|---|
| 1 | 프로젝트 (Meta) | - | 학교·학년·시험·범위·발행일·테마 | 표지 카드 |
| 2 | 페이지 구성 (Passages) | N 지문 입력 | textarea/업로드 + 드래그 정렬 | 지문 카드 N개 |
| 3 | 내지 디자인 (Options) | 옵션 토글 | 표지/목차/종합어휘/카툰 + 스타일 | 컬러 팔레트 |
| 4 | 출제범위 (Analyze) | `/api/generate_book/stream` SSE | (자동) 분석 시작 | 지문별 상태(대기→분석→카툰→완료) 진행률 |
| 5 | 저장/인쇄 (Download) | `/api/pdf_book` | 출력 포맷 (A5 단면 / A4 2-up) | HTML iframe + PDF |

### 6.3 백엔드 어댑터
- `engines/generate/miniBook.ts`
- 핵심: **SSE 스트리밍** 지원 — Step 4에서 EventSource 리스너로 지문별 진행률 표시
- Mock fixture: `mvp_미니북/out/skeleton.pdf` 또는 `layout_with_cartoon.pdf` 미리보기

---

## 7. ide-mockup 적용 영향 — 신규/변경 파일

```
ide-mockup/src/
├─ panels/
│  └─ generate/                       # 신규
│     ├─ Wizard.tsx                   # 공통 마법사 셸 (단계 + 프리뷰)
│     ├─ wizardConfig.ts              # 5종 단계 배열 정의
│     ├─ MockExam/Wizard.tsx          # 동형모의 단계 컴포넌트
│     ├─ PassageAnalysis/Wizard.tsx
│     ├─ Workbook/Wizard.tsx
│     ├─ Vocabulary/Wizard.tsx
│     └─ MiniBook/Wizard.tsx
├─ engines/                           # 신규
│  └─ generate/
│     ├─ types.ts                     # GenerateRequest/Response 인터페이스
│     ├─ mockExam.ts                  # CLI 호출 (live) / fixture (mock)
│     ├─ passageAnalysis.ts           # HTTP :8000 (live) / fixture (mock)
│     ├─ workbook.ts                  # HTTP :8002 (live) / fixture (mock)
│     ├─ vocabulary.ts                # HTTP :8001 (live) / fixture (mock)
│     └─ miniBook.ts                  # HTTP :8004 SSE (live) / fixture (mock)
├─ shell/EditorArea.tsx               # 변경: wizard 탭 → Wizard.tsx 마운트
└─ data/fixtures/                     # 신규
   ├─ mockExam_blueprint.json
   ├─ passageAnalysis_sample.json
   ├─ workbook_sample.json
   ├─ vocabulary_sample.json
   └─ miniBook_sample.json
```

---

## 8. 통합 단계 (실행 트랙)

### Phase 2-A: 공통 마법사 셸 + 1종(MockExam) 완성 — 1일
- `Wizard.tsx` 공통 셸 (단계 인디케이터, prev/next, 프리뷰 슬롯)
- `MockExam/Wizard.tsx` 6단계 구현 (mock 데이터)
- `EditorArea.tsx`에서 `kind === 'wizard'` 탭 라우팅
- typecheck + 빌드 통과

### Phase 2-B: 나머지 4종 — 2일
- PassageAnalysis / Workbook / Vocabulary / MiniBook 각자 단계 컴포넌트
- mock fixture 임베드
- 각 백엔드 어댑터 stub (`engines/generate/*.ts`)

### Phase 2-C: 라이브 모드 (옵션, §8.2 트랙) — 별도 트랙
- 환경변수 `VITE_BACKEND_MODE=live`
- 각 MVP를 동시 실행 → 5개 포트 (8000/8001/8002/8004 + CLI) 프록시
- CORS 설정 (FastAPI에 `localhost:5173` 허용)
- SSE 리스너 (미니북)

---

## 9. 결정 사항 / 미해결

- [x] 지문분석은 **V2 채택** (V3 디자인은 Preset 라이브러리에 후속)
- [x] PoC 단계는 **mock 모드 우선**, 라이브 연동은 §8.2 W7~ 트랙
- [x] 어휘 마법사는 5단계 유지 (출력 포맷 선택을 위해)
- [ ] 동형모의 `postmath` CLI는 명세만 있고 코드 미구현 — PoC mock으로 진행, 실 연동은 14일 작업 후
- [ ] 워크북 17종 문제유형의 **카테고리 그룹화 라벨**은 강사 사용자 인터뷰(§9 W1–W2)에서 검증 필요
- [ ] 미니북 SSE 리스너는 라이브 모드 도입 시 cmdk command palette에서도 진행률 미러링할지 (Phase 2-C)
- [ ] HWPX 출력 — 동형모의 ✅(hwpx-skill), 미니북·지문분석 ❌. 일관성을 위해 Ver 1.0에서 모든 컨텐츠에 hwpx-skill 통합

---

> 한 줄 요약: 5종 MVP는 모두 §4.3 마법사 패턴(단계 인디케이터 + 라이브 프리뷰)에 깨끗이 매핑된다. PoC는 fixture 기반 mock으로 단계 UI만 구현하고, 라이브 연동(8000/8001/8002/8004 + CLI)은 §8.2 트랙에서 별도 진행한다.
