import { useState } from 'react';
import { Wizard, Field, type WizardStep } from '../Wizard';
import { BrowserPreview } from '../BrowserPreview';
import { buildMiniBookHtml } from '../outputHtml';

type Style = 'lineart' | 'pastel' | 'webtoon';
type Theme = 'green' | 'blue' | 'pink';

const SAMPLE_PASSAGES = `Many students lack the life experiences to imagine that people in other cultures live, behave, and believe differently …

---

During the day, a molecule called adenosine builds up in your brain. Adenosine binds with receptors …

===

Promotion deals closely with consumer psychology. We can't force people to think a certain way …`;

export function MiniBookWizard() {
  const [meta, setMeta]   = useState('세화고1 2026-1중간');
  const [date, setDate]   = useState('2026-05-26');
  const [theme, setTheme] = useState<Theme>('green');
  const [text, setText]   = useState(SAMPLE_PASSAGES);
  const [includeCover, setCover]   = useState(true);
  const [includeToc, setToc]       = useState(true);
  const [includeVocab, setVocab]   = useState(true);
  const [includeCartoon, setCart]  = useState(true);
  const [style, setStyle] = useState<Style>('lineart');

  const passages = text.split(/\n(?:---|===)\n/).map((p) => p.trim()).filter(Boolean);

  const steps: WizardStep[] = [
    {
      id: 'project', title: '프로젝트', sub: meta,
      render: () => (
        <>
          <Field label="시험 메타"><input value={meta} onChange={(e) => setMeta(e.target.value)} /></Field>
          <Field label="발행일"><input value={date} onChange={(e) => setDate(e.target.value)} /></Field>
          <Field label="테마 색">
            <div className="toggle-row">
              {(['green', 'blue', 'pink'] as Theme[]).map((t) => (
                <button key={t} className={`chip ${theme === t ? 'active' : ''}`} onClick={() => setTheme(t)}>{t}</button>
              ))}
            </div>
          </Field>
        </>
      ),
    },
    {
      id: 'passages', title: '페이지 구성', sub: `${passages.length} 지문`,
      render: () => (
        <>
          <Field label="지문 입력 (--- 또는 === 으로 구분)">
            <textarea value={text} onChange={(e) => setText(e.target.value)} />
          </Field>
          <div className="wizard-meta">감지된 지문: <b>{passages.length}</b>개</div>
        </>
      ),
    },
    {
      id: 'design', title: '내지 디자인', sub: style,
      render: () => (
        <>
          <Field label="포함 페이지">
            <div className="toggle-row">
              <button className={`chip ${includeCover ? 'active' : ''}`} onClick={() => setCover((v) => !v)}>표지</button>
              <button className={`chip ${includeToc ? 'active' : ''}`} onClick={() => setToc((v) => !v)}>목차</button>
              <button className={`chip ${includeVocab ? 'active' : ''}`} onClick={() => setVocab((v) => !v)}>종합어휘</button>
              <button className={`chip ${includeCartoon ? 'active' : ''}`} onClick={() => setCart((v) => !v)}>카툰 (+$0.04/지문)</button>
            </div>
          </Field>
          {includeCartoon && (
            <Field label="카툰 스타일">
              <div className="toggle-row">
                {(['lineart', 'pastel', 'webtoon'] as Style[]).map((s) => (
                  <button key={s} className={`chip ${style === s ? 'active' : ''}`} onClick={() => setStyle(s)}>{s}</button>
                ))}
              </div>
            </Field>
          )}
        </>
      ),
    },
    {
      id: 'analyze', title: '분석 (SSE)', sub: '실시간 진행',
      render: () => (
        <>
          <p className="sub">/api/generate_book/stream SSE로 지문별 분석 + 카툰 생성을 스트리밍합니다.</p>
          <div className="progress-list">
            {passages.map((p, i) => (
              <div key={i} className="progress-row">
                <span className="pr-label">지문 {i + 1} — {p.split(' ').slice(0, 5).join(' ')}…</span>
                <span className={`pr-status ${i === 0 ? 'ok' : i === 1 ? 'run' : 'wait'}`}>
                  {i === 0 ? '완료' : i === 1 ? '분석중' : '대기'}
                </span>
              </div>
            ))}
          </div>
        </>
      ),
    },
    {
      id: 'output', title: '저장 / 인쇄', sub: 'A5 / A4 2-up',
      render: () => (
        <>
          <Field label="출력 포맷">
            <div className="toggle-row">
              <span className="chip active">PDF (A5 단면)</span>
              <span className="chip">PDF (A4 2-up 임포지션)</span>
              <span className="chip">HTML</span>
            </div>
          </Field>
          <div className="wizard-meta">백엔드: localhost:8004 (미니북_claude/mvp_미니북)</div>
          <div className="wizard-meta">예상 비용: {passages.length} 지문 × (분석 $0.02 + 카툰 $0.04) ≈ ${(passages.length * 0.06).toFixed(2)}</div>
        </>
      ),
    },
  ];

  return (
    <Wizard
      title="미니북 생성 마법사"
      steps={steps}
      estimate={`${passages.length * 120} PT`}
      onFinish={() => alert(`mock: 미니북 생성 시작 (SSE /api/generate_book/stream, ${passages.length}지문)`)}
      preview={(id) => (
        <MiniBookPreview
          stepId={id}
          theme={theme}
          passages={passages}
          meta={meta}
          date={date}
          includeCover={includeCover}
          includeToc={includeToc}
          includeVocab={includeVocab}
          includeCartoon={includeCartoon}
        />
      )}
    />
  );
}

function MiniBookPreview({
  stepId, theme, passages, meta, date,
  includeCover, includeToc, includeVocab, includeCartoon,
}: {
  stepId: string;
  theme: Theme;
  passages: string[];
  meta: string;
  date: string;
  includeCover: boolean;
  includeToc: boolean;
  includeVocab: boolean;
  includeCartoon: boolean;
}) {
  if (stepId === 'output') {
    const filename = `output/미니북_${meta}_${theme}.html`.replace(/\s+/g, '_');
    return (
      <BrowserPreview
        filename={filename}
        html={buildMiniBookHtml({
          meta, date, theme, passages,
          includeCover, includeToc, includeVocab, includeCartoon,
        })}
      />
    );
  }
  const accent = theme === 'green' ? '#4ec9b0' : theme === 'blue' ? '#4ea1ff' : '#e8a5c2';
  return (
    <div className="preview-paper" style={{ maxWidth: 360 }}>
      <div style={{ borderTop: `4px solid ${accent}`, paddingTop: 8 }}>
        <h1 style={{ color: accent, borderBottom: 'none' }}>미니북</h1>
        <div className="meta-row"><span>A5 휴대용</span><span>{passages.length}지문</span></div>
      </div>
      <h2>목차</h2>
      <ol style={{ paddingLeft: 20, fontSize: 12 }}>
        {passages.map((p, i) => (
          <li key={i}>{p.split(' ').slice(0, 6).join(' ')}…</li>
        ))}
      </ol>
      <h2>지문 1 (Spread)</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 11 }}>
        <div>
          <b>본문</b>
          <p>{passages[0]?.slice(0, 140)}…</p>
        </div>
        <div style={{ background: '#f0f0f0', padding: 8, borderRadius: 3 }}>
          <b>카툰 + 출제포인트</b>
          <p style={{ color: '#777' }}>(이미지 자리)</p>
        </div>
      </div>
    </div>
  );
}
