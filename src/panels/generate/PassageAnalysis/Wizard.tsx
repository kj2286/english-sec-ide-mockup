import { useState } from 'react';
import { Wizard, Field, type WizardStep } from '../Wizard';
import { BrowserPreview } from '../BrowserPreview';
import { buildAnalysisHtml } from '../outputHtml';

type Version  = 'v1' | 'v2' | 'v3';
type PageMode = 'analysisOnly' | 'analysisQuiz' | 'full';
type QuizDiff = 'easy_first' | 'balanced' | 'hard_first';

interface VersionSpec {
  /** 결과물의 한 줄 이름 (예: "단일 페이지 분석") */
  label: string;
  /** 결과물에 무엇이 들어있는지 — 사용자가 받는 페이지 구성 */
  sub: string;
  /** 페이지 수·매체 */
  pages: string;
  /** 어느 폴더 / 어느 mvp 폴더의 출력 규격을 따르는지 */
  folder: string;
  /** 그 결과물을 만드는 백엔드 스택 (참고용) */
  backend: string;
  defaultMode: PageMode;
  /** 페이지 모드 토글을 사용자가 바꿀 수 있는가 (V2만 true) */
  modeEditable: boolean;
  preset: string;
  /** 그 결과물에 자동 포함되는 페이지/요소 */
  contents: string[];
}

const versions: Record<Version, VersionSpec> = {
  v1: {
    label: '단일 페이지 분석지 (V1)',
    sub:   '한 장에 전체해석 + 핵심정리 + 문장별해석 + 구문분석을 압축',
    pages: '1페이지 HTML/PDF',
    folder: '지문분석_claude/mvp/',
    backend: 'FastAPI · gpt-4.1 출력 규격',
    defaultMode: 'analysisOnly',
    modeEditable: false,
    preset: 'v1-single',
    contents: [
      '전체 해석 (한국어)',
      '핵심 정리 1단락',
      '문장별 해석',
      '색상 코딩 구문 분석 (S/V/O/M 토큰, 괄호 구조)',
    ],
  },
  v2: {
    label: 'A4 3페이지 학습지 (V2)',
    sub:   '분석 + 객관식 퀴즈 + 정답·해설 — 강사 inline 편집 가능',
    pages: '3페이지 A4',
    folder: '지문분석2_claude/mvp_지문분석2/',
    backend: 'FastAPI :8000 · gpt-4o · /api/analyze + /api/quiz',
    defaultMode: 'full',
    modeEditable: true,
    preset: 'v2-clean',
    contents: [
      'p.1 — 의미 그룹 색칠 + SVG 와이어 (주제 반복 시각화)',
      'p.2 — 객관식 4~6문항 (난이도 혼합 옵션)',
      'p.3 — 정답·해설 (분석 그룹으로 근거 링크)',
      '@media print 3페이지 분할 + 강사 inline 편집',
    ],
  },
  v3: {
    label: '학원 교재 PDF 10페이지 (V3)',
    sub:   '표지·디바이더·심층분석·요약·구조까지 완본 한 권',
    pages: '10페이지 PDF',
    folder: '지문분석3_claude/mvp_지문분석3/',
    backend: 'FastAPI · WeasyPrint · 스냅샷 회귀 테스트',
    defaultMode: 'full',
    modeEditable: false,
    preset: 'v3-pink',
    contents: [
      '표지 + 디바이더 자동 생성',
      '본문 + 문장별 심층 분석',
      '요약 페이지',
      '구조 페이지 (h1 / h\' / para 사이드 라벨)',
      '분홍 테마 + 우측 워터마크 (Turtle\'s English 레퍼런스 1:1 재현)',
    ],
  },
};

const SAMPLE_PASSAGE = `Many students lack the life experiences to imagine that people in other cultures live, behave, and believe differently. Online collaborations create authentic ways for students to learn about places they have never experienced. Through guided exchange with peers abroad, learners develop intercultural competence and empathy …`;

export function PassageAnalysisWizard() {
  const [version, setVersion] = useState<Version>('v2');
  const [school, setSchool]   = useState('세화고1학년 2026-1중간');
  const [title, setTitle]     = useState('Lesson 3 — Online Collaboration');
  const [text, setText]       = useState(SAMPLE_PASSAGE);
  const [pageMode, setPageMode] = useState<PageMode>('full');
  const [quizDiff, setQuizDiff] = useState<QuizDiff>('balanced');

  const v = versions[version];

  const chooseVersion = (id: Version) => {
    setVersion(id);
    setPageMode(versions[id].defaultMode);
  };

  const steps: WizardStep[] = [
    /* ────────── Step 1. 프로젝트 + 결과물 형태 선택 ────────── */
    {
      id: 'project', title: '결과물 형태 · 프로젝트', sub: v.label,
      render: () => (
        <>
          <Field label="결과물 기준 — 어떤 형태로 받을지 (3종 중 1택)">
            <div className="version-grid">
              {(['v1', 'v2', 'v3'] as Version[]).map((id) => {
                const info = versions[id];
                return (
                  <button
                    key={id}
                    className={`version-card ${version === id ? 'active' : ''}`}
                    onClick={() => chooseVersion(id)}
                  >
                    <div className="vc-badge">{info.pages}</div>
                    <div className="vc-title">{info.label}</div>
                    <div className="vc-sub">{info.sub}</div>
                    <div className="vc-meta">출력 규격: {info.folder}</div>
                  </button>
                );
              })}
            </div>
            <div className="wizard-meta">
              선택한 결과물 형태에 따라 이후 단계의 페이지 구성·디자인·출력 포맷이 자동으로 맞춰집니다.
            </div>
          </Field>
          <Field label="프로젝트"><input value={school} onChange={(e) => setSchool(e.target.value)} /></Field>
          <Field label="자료 제목"><input value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
        </>
      ),
    },

    /* ────────── Step 2. 페이지 구성 ────────── */
    {
      id: 'pages', title: '페이지 구성', sub: pageModeLabel(pageMode),
      render: () => (
        <>
          <Field label="페이지 구성">
            {v.modeEditable ? (
              <div className="toggle-row">
                {(['analysisOnly', 'analysisQuiz', 'full'] as PageMode[]).map((m) => (
                  <button key={m} className={`chip ${pageMode === m ? 'active' : ''}`} onClick={() => setPageMode(m)}>
                    {pageModeLabel(m)}
                  </button>
                ))}
              </div>
            ) : (
              <>
                <div className="toggle-row">
                  <span className="chip active">{pageModeLabel(v.defaultMode)} (고정)</span>
                </div>
                <div className="wizard-meta">
                  {version === 'v1' ? 'V1은 단일 페이지에 분석만 제공합니다. 퀴즈/정답이 필요하면 V2를 선택하세요.'
                                    : 'V3은 표지·디바이더·심층분석·요약·구조까지 10페이지 풀세트로 고정 제공합니다.'}
                </div>
              </>
            )}
          </Field>
          {pageMode !== 'analysisOnly' && version === 'v2' && (
            <Field label="퀴즈 난이도 혼합">
              <div className="toggle-row">
                {(['easy_first', 'balanced', 'hard_first'] as QuizDiff[]).map((d) => (
                  <button key={d} className={`chip ${quizDiff === d ? 'active' : ''}`} onClick={() => setQuizDiff(d)}>
                    {d.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </Field>
          )}
          <Field label="포함 항목">
            <div className="toggle-row">
              <span className="chip active">한국어 해석</span>
              {version === 'v1' && <span className="chip active">구문분석 (S/V/O 색칠)</span>}
              {version === 'v2' && <span className="chip active">의미그룹 색칠 + SVG 와이어</span>}
              {version === 'v3' && <span className="chip active">문장별 심층분석</span>}
              {version === 'v3' && <span className="chip active">요약 + 구조</span>}
              <span className="chip">서술형 4문항</span>
            </div>
          </Field>
        </>
      ),
    },

    /* ────────── Step 3. 내지 디자인 ────────── */
    {
      id: 'design', title: '내지 디자인', sub: v.preset,
      render: () => (
        <>
          <Field label="Preset (현재 버전 전용)">
            <div className="toggle-row">
              <span className="chip active">{v.preset}</span>
            </div>
            <div className="wizard-meta">
              {version === 'v1' && '단일 페이지 미니멀. 색상 코딩만 강조.'}
              {version === 'v2' && 'A4 3페이지 클린 톤. @media print 분할.'}
              {version === 'v3' && 'Turtle\'s English 분홍 테마 + 우측 워터마크.'}
            </div>
          </Field>
          <Field label="결과물에 포함되는 페이지 / 요소">
            <ul style={{ margin: 0, paddingLeft: 20, fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
              {v.contents.map((f) => <li key={f}>{f}</li>)}
            </ul>
          </Field>
        </>
      ),
    },

    /* ────────── Step 4. 출제범위 / 지문 ────────── */
    {
      id: 'scope', title: '출제범위 / 지문', sub: '본교재 입력',
      render: () => (
        <Field label="지문 텍스트 (영어, 1500 단어 이내)">
          <textarea value={text} onChange={(e) => setText(e.target.value)} />
        </Field>
      ),
    },

    /* ────────── Step 5. 저장 / 인쇄 ────────── */
    {
      id: 'output', title: '저장 / 인쇄', sub: v.pages,
      render: () => (
        <>
          <Field label="출력 포맷">
            <div className="toggle-row">
              <span className="chip active">PDF ({v.pages})</span>
              <span className="chip">HTML</span>
              {version === 'v2' && <span className="chip">HWPX</span>}
            </div>
          </Field>
          <div className="wizard-meta">백엔드: <b>{v.folder}</b></div>
          <div className="wizard-meta">스택: {v.backend}</div>
        </>
      ),
    },
  ];

  return (
    <Wizard
      title={`지문분석지 생성 마법사 — ${v.label}`}
      steps={steps}
      estimate={version === 'v3' ? '420 PT' : version === 'v2' ? '240 PT' : '120 PT'}
      onFinish={() => alert(`mock: ${v.label} 생성 시작 (${v.folder})`)}
      preview={(id) => (
        <PassageAnalysisPreview
          stepId={id}
          version={version}
          title={title}
          text={text}
          mode={pageMode}
        />
      )}
    />
  );
}

function pageModeLabel(m: PageMode) {
  return m === 'analysisOnly' ? '분석만' : m === 'analysisQuiz' ? '분석 + 퀴즈' : '분석+퀴즈+정답';
}

/* ─────────────────────────── 라이브 프리뷰 ─────────────────────────── */

function PassageAnalysisPreview({
  stepId, version, title, text, mode,
}: {
  stepId: string;
  version: Version;
  title: string;
  text: string;
  mode: PageMode;
}) {
  if (stepId === 'output') {
    const safeTitle = title.replace(/[\s/\\]+/g, '_');
    const filename = `output/지문분석_${safeTitle}_${version}.html`;
    return (
      <BrowserPreview
        filename={filename}
        html={buildAnalysisHtml({ version, title, text, mode })}
      />
    );
  }
  if (version === 'v1') return <V1Preview title={title} text={text} />;
  if (version === 'v3') return <V3Preview title={title} text={text} />;
  return <V2Preview title={title} text={text} mode={mode} />;
}

function V1Preview({ title, text }: { title: string; text: string }) {
  return (
    <div className="preview-paper">
      <h1>{title}</h1>
      <div className="meta-row"><span>V1 단일 페이지 분석</span><span>지문분석_claude/mvp/</span></div>

      <h2>전체 해석</h2>
      <p style={{ fontSize: 12 }}>많은 학생들은 다른 문화권 사람들이 어떻게 살고, 행동하고, 믿는지 상상할 인생 경험이 부족하다 …</p>

      <h2>핵심 정리</h2>
      <p style={{ fontSize: 12 }}>주제: 온라인 협업이 가져오는 문화 간 이해와 공감의 가치</p>

      <h2>문장별 해석 + 구문분석 (S/V/O 색칠)</h2>
      <p style={{ fontSize: 11 }}>
        <span style={{ color: '#c0392b', fontWeight: 700 }}>[S]</span> Many students{' '}
        <span style={{ color: '#2980b9', fontWeight: 700 }}>[V]</span> lack{' '}
        <span style={{ color: '#27ae60', fontWeight: 700 }}>[O]</span> the life experiences{' '}
        <span style={{ color: '#7f8c8d' }}>(to imagine that …)</span>
      </p>
      <p style={{ fontSize: 11, color: '#666' }}>{text.slice(0, 200)}…</p>
    </div>
  );
}

function V2Preview({ title, text, mode }: { title: string; text: string; mode: PageMode }) {
  return (
    <>
      <div className="preview-paper">
        <h1>{title}</h1>
        <div className="meta-row">
          <span>V2 — 페이지 1 (분석)</span>
          <span>{mode === 'analysisOnly' ? '1페이지' : mode === 'analysisQuiz' ? '2페이지' : '3페이지'}</span>
        </div>
        <h2>본문 / 의미 그룹 색칠</h2>
        <p style={{ fontSize: 12 }}>
          <span style={{ background: '#fff3b0' }}>Many students lack the life experiences</span>{' '}
          to imagine that <span style={{ background: '#cdeac0' }}>people in other cultures live, behave, and believe differently</span>.{' '}
          {text.slice(60, 220)}…
        </p>
        <h2>주제 (Topic)</h2>
        <p style={{ fontSize: 12 }}>온라인 협업이 학생들의 문화 간 이해와 공감 능력 발달에 미치는 가치</p>
      </div>
      {mode !== 'analysisOnly' && (
        <div className="preview-paper" style={{ marginTop: 12 }}>
          <h1>페이지 2 (퀴즈)</h1>
          <p><span className="qno">Q1.</span> 글의 주제로 가장 적절한 것은?</p>
          <span className="choice">① 온라인 협업의 한계점</span>
          <span className="choice">② 문화 간 이해를 돕는 온라인 협업의 가치</span>
          <span className="choice">③ 해외 유학의 필요성</span>
          <span className="choice">④ 학교 교육 과정의 다양화</span>
          <span className="choice">⑤ 영어 회화 능력 향상의 비결</span>
        </div>
      )}
      {mode === 'full' && (
        <div className="preview-paper" style={{ marginTop: 12 }}>
          <h1>페이지 3 (정답·해설)</h1>
          <p style={{ fontSize: 12 }}>Q1 · 정답 ② · 해설: g2 주제 그룹("authentic ways", "intercultural competence")에 직접 근거.</p>
        </div>
      )}
    </>
  );
}

function V3Preview({ title, text }: { title: string; text: string }) {
  return (
    <div className="preview-paper" style={{ borderTop: '4px solid #e8a5c2' }}>
      <h1 style={{ color: '#c54078', borderBottom: 'none' }}>{title}</h1>
      <div className="meta-row" style={{ color: '#c54078' }}>
        <span>V3 — Turtle's English 풍 학원 PDF</span>
        <span>10페이지 풀세트</span>
      </div>
      <div style={{
        position: 'relative',
        padding: 12,
        background: 'linear-gradient(to right, #fdebf2 0%, #ffffff 100%)',
        borderRadius: 4,
      }}>
        <div style={{
          position: 'absolute', right: 4, top: 4,
          fontSize: 8, color: '#c54078', opacity: 0.4,
          transform: 'rotate(90deg)', transformOrigin: 'right top',
        }}>
          Turtle's English Lab
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '70px 1fr', gap: 8, fontSize: 11 }}>
          <span style={{ background: '#c54078', color: '#fff', padding: '2px 6px', borderRadius: 3, textAlign: 'center', height: 'fit-content' }}>h1</span>
          <span>주제 명사구: <b>The Value of Online Collaboration in Cross-Cultural Learning</b></span>
          <span style={{ background: '#f2a3c0', color: '#fff', padding: '2px 6px', borderRadius: 3, textAlign: 'center', height: 'fit-content' }}>h'</span>
          <span>핵심 명제: Online collaboration develops intercultural competence …</span>
          <span style={{ background: '#f8d3e1', color: '#5a2a3e', padding: '2px 6px', borderRadius: 3, textAlign: 'center', height: 'fit-content' }}>para</span>
          <span>{text.slice(0, 160)}…</span>
        </div>
      </div>
      <h2 style={{ marginTop: 12, color: '#c54078' }}>문장별 심층 분석 · 요약 · 구조</h2>
      <p style={{ fontSize: 11, color: '#666' }}>(표지 / 디바이더 / 본문 / 심층분석 / 요약 / 구조 10페이지 풀세트로 자동 생성)</p>
    </div>
  );
}
