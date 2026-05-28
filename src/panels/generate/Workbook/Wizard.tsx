import { useState } from 'react';
import { Wizard, Field, type WizardStep } from '../Wizard';
import { BrowserPreview } from '../BrowserPreview';
import { buildWorkbookHtml } from '../outputHtml';

type Grade      = '고1' | '고2' | '고3';
type Difficulty = 'normal' | 'hard';
type Format     = 'simple' | 'sections' | 'weekly';

interface FormatSpec {
  label: string;
  sub: string;
  pages: string;
  layout: string;
  /** 이 결과물에 포함되는 페이지 / 요소 */
  contents: string[];
  preset: string;
  /** 이 결과물 형태가 적합한 유형 카테고리 (없으면 모두 허용) */
  recommendedGroups?: string[];
}

const formats: Record<Format, FormatSpec> = {
  simple: {
    label: '기본 워크북 (간단)',
    sub:   '선택한 유형마다 1문항씩 단일 컬럼으로, 끝에 정답·해설',
    pages: 'A4 1~2장',
    layout: '단일 컬럼',
    preset: 'workbook-simple',
    contents: [
      '선택한 유형별 문항 카드 (1문항/유형)',
      '문항 하단 빈 메모 공간',
      '마지막 페이지에 정답 + 해설 (한 화면 정리)',
    ],
  },
  sections: {
    label: '워크북 4섹션 통합 (개념·어법·서술·연습)',
    sub:   '한 학교/단원 학습용 워크북 풀세트 — 개념→어법→서술→연습 순',
    pages: 'A4 2~3장',
    layout: '4섹션 헤더 + 본문',
    preset: 'workbook-4section',
    contents: [
      '§1 개념 정리 (요지·주제 유형 위주)',
      '§2 어법 점검 (어법성·어휘 적합성 유형 위주)',
      '§3 서술형 (영작·빈칸 채우기)',
      '§4 연습 문제 (논리/추론 유형 위주)',
      '학교별 커스텀 헤더 + 정답·해설',
    ],
    recommendedGroups: ['mainIdea', 'lexicogram', 'logic'],
  },
  weekly: {
    label: '주간지 (신문형 A4 2단)',
    sub:   '1주 분량 — 상단 헤더 + 좌·우 2단 신문 레이아웃',
    pages: 'A4 2단 신문형',
    layout: '2단 (좌:이슈 · 우:문항)',
    preset: 'weekly-2col',
    contents: [
      '상단 헤더 (회차·학교·발행일)',
      '좌단 — 이번 주 핵심 이슈/지문',
      '우단 — 1주 분량 문항 (6~8문항)',
      '하단 — 정답 박스 (작은 글씨)',
      '풍선 도움말 형식의 해설 (선택)',
    ],
  },
};

interface TypeGroup {
  key: string;
  label: string;
  types: { id: string; label: string }[];
}

const groups: TypeGroup[] = [
  {
    key: 'inference', label: '추론',
    types: [
      { id: 'blank_inference',  label: '빈칸 추론' },
      { id: 'implicit_meaning', label: '함축 의미' },
    ],
  },
  {
    key: 'mainIdea', label: '대의',
    types: [
      { id: 'topic',     label: '주제' },
      { id: 'title',     label: '제목' },
      { id: 'main_idea', label: '요지' },
    ],
  },
  {
    key: 'logic', label: '논리',
    types: [
      { id: 'irrelevant', label: '무관한 문장' },
      { id: 'ordering',   label: '글의 순서' },
      { id: 'insert',     label: '문장 삽입' },
    ],
  },
  {
    key: 'lexicogram', label: '어휘·어법',
    types: [
      { id: 'grammar',   label: '어법성' },
      { id: 'vocab',     label: '어휘 적합성' },
      { id: 'word_form', label: '단어 변형' },
    ],
  },
];

export function WorkbookWizard() {
  const [format, setFormat] = useState<Format>('simple');
  const [grade, setGrade]   = useState<Grade>('고1');
  const [text, setText]     = useState('Many students lack the life experiences to imagine that people in other cultures live, behave, and believe differently …');
  const [selected, setSelected] = useState<Set<string>>(
    new Set(['blank_inference', 'topic', 'ordering', 'grammar'])
  );
  const [difficulty, setDiff] = useState<Difficulty>('normal');

  const f = formats[format];

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const steps: WizardStep[] = [
    /* ────────── Step 1. 결과물 형태 · 프로젝트 ────────── */
    {
      id: 'project', title: '결과물 형태 · 프로젝트', sub: f.label,
      render: () => (
        <>
          <Field label="결과물 기준 — 어떤 형태로 받을지 (3종 중 1택)">
            <div className="version-grid">
              {(['simple', 'sections', 'weekly'] as Format[]).map((id) => {
                const info = formats[id];
                return (
                  <button
                    key={id}
                    className={`version-card ${format === id ? 'active' : ''}`}
                    onClick={() => setFormat(id)}
                  >
                    <div className="vc-badge">{info.pages}</div>
                    <div className="vc-title">{info.label}</div>
                    <div className="vc-sub">{info.sub}</div>
                    <div className="vc-meta">레이아웃: {info.layout}</div>
                  </button>
                );
              })}
            </div>
            <div className="wizard-meta">
              선택한 결과물 형태에 따라 페이지 구성과 출력 포맷이 자동으로 맞춰집니다.
            </div>
          </Field>
          <Field label="본교재 텍스트 (또는 .txt/.md/.pdf 업로드)">
            <textarea value={text} onChange={(e) => setText(e.target.value)} />
          </Field>
          <Field label="학년">
            <div className="toggle-row">
              {(['고1', '고2', '고3'] as Grade[]).map((g) => (
                <button key={g} className={`chip ${grade === g ? 'active' : ''}`} onClick={() => setGrade(g)}>{g}</button>
              ))}
            </div>
          </Field>
        </>
      ),
    },

    /* ────────── Step 2. 페이지 구성 (문제 유형) ────────── */
    {
      id: 'pages', title: '페이지 구성', sub: `${selected.size}개 유형`,
      render: () => (
        <>
          <p className="sub">
            카테고리별로 유형을 선택하세요. 선택한 유형마다 1문항씩 생성됩니다.
            {f.recommendedGroups && (
              <> <b>{f.label.split(' ')[0]}</b> 결과물에는 <b style={{ color: 'var(--accent)' }}>{
                f.recommendedGroups.map((k) => groups.find((g) => g.key === k)?.label).join(' · ')
              }</b> 카테고리가 적합합니다.</>
            )}
          </p>
          {groups.map((g) => {
            const isRec = f.recommendedGroups?.includes(g.key);
            return (
              <Field
                key={g.key}
                label={`${g.label}${isRec ? '  ⭐ 권장' : ''}`}
              >
                <div className="toggle-row">
                  {g.types.map((t) => (
                    <button
                      key={t.id}
                      className={`chip ${selected.has(t.id) ? 'active' : ''}`}
                      onClick={() => toggle(t.id)}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </Field>
            );
          })}
        </>
      ),
    },

    /* ────────── Step 3. 내지 디자인 (결과물 형태에 자동 고정) ────────── */
    {
      id: 'design', title: '내지 디자인', sub: f.preset,
      render: () => (
        <>
          <Field label="Preset (결과물 형태 전용)">
            <div className="toggle-row">
              <span className="chip active">{f.preset}</span>
            </div>
            <div className="wizard-meta">
              결과물 형태(<b>{f.label}</b>)에 맞는 디자인 프리셋이 자동 적용됩니다.
              다른 디자인을 쓰려면 Step 1에서 결과물 형태를 바꾸세요.
            </div>
          </Field>
          <Field label="결과물에 포함되는 페이지 / 요소">
            <ul style={{ margin: 0, paddingLeft: 20, fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
              {f.contents.map((c) => <li key={c}>{c}</li>)}
            </ul>
          </Field>
        </>
      ),
    },

    /* ────────── Step 4. 출제범위 / 난이도 ────────── */
    {
      id: 'scope', title: '출제범위 / 난이도', sub: difficulty,
      render: () => (
        <Field label="난이도">
          <div className="toggle-row">
            {(['normal', 'hard'] as Difficulty[]).map((d) => (
              <button key={d} className={`chip ${difficulty === d ? 'active' : ''}`} onClick={() => setDiff(d)}>{d}</button>
            ))}
          </div>
        </Field>
      ),
    },

    /* ────────── Step 5. 저장 / 인쇄 ────────── */
    {
      id: 'output', title: '저장 / 인쇄', sub: f.pages,
      render: () => (
        <>
          <Field label="출력 포맷">
            <div className="toggle-row">
              <span className="chip active">HTML (브라우저)</span>
              <span className="chip active">PDF ({f.pages})</span>
              {format === 'sections' && <span className="chip">HWPX (학교 정본)</span>}
            </div>
          </Field>
          <div className="wizard-meta">결과물 형태: <b>{f.label}</b> · 레이아웃 <b>{f.layout}</b></div>
          <div className="wizard-meta">백엔드: localhost:8002 (워크북_claude/mvp_워크북)</div>
          <div className="wizard-meta">선택 유형: {[...selected].join(', ')}</div>
        </>
      ),
    },
  ];

  return (
    <Wizard
      title={`워크북 / 주간지 생성 마법사 — ${f.label}`}
      steps={steps}
      estimate={`${selected.size * 40} PT`}
      onFinish={() => alert(`mock: ${f.label} 생성 시작 (POST /generate, ${selected.size}유형)`)}
      preview={(id) => (
        <WorkbookPreview
          stepId={id}
          format={format}
          grade={grade}
          selected={[...selected]}
        />
      )}
    />
  );
}

/* ─────────────────────────── 라이브 프리뷰 ─────────────────────────── */

function WorkbookPreview({
  stepId, format, grade, selected,
}: {
  stepId: string;
  format: Format;
  grade: string;
  selected: string[];
}) {
  if (stepId === 'output') {
    const selectedLabels = selected.map(labelOf);
    const grouped = groups
      .map((g) => ({
        label: g.label,
        items: g.types.filter((t) => selected.includes(t.id)).map((t) => t.label),
      }))
      .filter((g) => g.items.length > 0);
    const filename = `output/워크북_${grade}_${format}.html`;
    return (
      <BrowserPreview
        filename={filename}
        html={buildWorkbookHtml({ format, grade, selectedLabels, grouped })}
      />
    );
  }
  if (format === 'sections') return <SectionsPreview grade={grade} selected={selected} />;
  if (format === 'weekly')   return <WeeklyPreview   grade={grade} selected={selected} />;
  return <SimplePreview grade={grade} selected={selected} />;
}

function SimplePreview({ grade, selected }: { grade: string; selected: string[] }) {
  return (
    <div className="preview-paper">
      <h1>워크북 — {grade} 기본형</h1>
      <div className="meta-row">
        <span>{selected.length}문항</span>
        <span>A4 단일 컬럼</span>
      </div>
      {selected.slice(0, 3).map((id, i) => (
        <div key={id} style={{ marginTop: 14 }}>
          <p><span className="qno">{i + 1}.</span> {labelOf(id)} — 다음 글에 대한 적절한 답을 고르시오.</p>
          <p style={{ fontSize: 11, color: '#555' }}>
            Many students lack the life experiences to imagine that people in other cultures live …
          </p>
          <span className="choice">① …</span>
          <span className="choice">② …</span>
          <span className="choice">③ …</span>
          <span className="choice">④ …</span>
          <span className="choice">⑤ …</span>
        </div>
      ))}
      {selected.length > 3 && <p className="muted" style={{ fontSize: 11, marginTop: 10 }}>(외 {selected.length - 3}문항)</p>}
    </div>
  );
}

function SectionsPreview({ grade, selected }: { grade: string; selected: string[] }) {
  const grouped = groups.map((g) => ({
    key: g.key,
    label: g.label,
    items: g.types.filter((t) => selected.includes(t.id)).map((t) => t.label),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="preview-paper">
      <h1>{grade} 워크북 — 4섹션 통합</h1>
      <div className="meta-row"><span>{selected.length}문항</span><span>4섹션 헤더 + 본문</span></div>
      {grouped.map((g, i) => (
        <div key={g.key} style={{ marginTop: 14 }}>
          <h2 style={{ background: '#fdebd0', padding: '4px 8px', borderLeft: '4px solid #c0392b' }}>
            §{i + 1} {g.label}
          </h2>
          {g.items.slice(0, 2).map((label, j) => (
            <div key={j} style={{ marginTop: 6 }}>
              <p style={{ fontSize: 12 }}><span className="qno">{i + 1}-{j + 1}.</span> {label} — 다음 글…</p>
            </div>
          ))}
        </div>
      ))}
      <p className="muted" style={{ fontSize: 11, marginTop: 10 }}>(섹션 헤더로 학습 흐름 구성)</p>
    </div>
  );
}

function WeeklyPreview({ grade, selected }: { grade: string; selected: string[] }) {
  return (
    <div className="preview-paper">
      <div style={{ borderBottom: '3px double #333', paddingBottom: 6, marginBottom: 10 }}>
        <h1 style={{ borderBottom: 'none', marginBottom: 2 }}>{grade} 주간지 — Issue #12</h1>
        <div style={{ fontSize: 10, color: '#777', display: 'flex', justifyContent: 'space-between' }}>
          <span>2026-05-26 발행</span>
          <span>{selected.length}문항</span>
          <span>A4 2단 신문형</span>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, borderTop: '1px solid #ccc', paddingTop: 8 }}>
        <div>
          <h2 style={{ fontSize: 13, borderLeft: '3px solid #c0392b', paddingLeft: 6 }}>이번 주 핵심 이슈</h2>
          <p style={{ fontSize: 11, color: '#555' }}>
            Online collaborations create authentic ways for students to learn about places they have never experienced …
          </p>
        </div>
        <div>
          <h2 style={{ fontSize: 13, borderLeft: '3px solid #2980b9', paddingLeft: 6 }}>이번 주 문항</h2>
          {selected.slice(0, 4).map((id, i) => (
            <p key={id} style={{ fontSize: 11, margin: '4px 0' }}>
              <span className="qno">{i + 1}.</span> {labelOf(id)} …
            </p>
          ))}
        </div>
      </div>
      <p className="muted" style={{ fontSize: 10, marginTop: 8, textAlign: 'center' }}>
        — 정답 박스는 하단에 작게 배치 —
      </p>
    </div>
  );
}

function labelOf(id: string) {
  for (const g of groups) for (const t of g.types) if (t.id === id) return t.label;
  return id;
}
