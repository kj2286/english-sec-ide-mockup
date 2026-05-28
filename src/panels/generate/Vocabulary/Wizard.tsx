import { useState } from 'react';
import { Wizard, Field, type WizardStep } from '../Wizard';
import { BrowserPreview } from '../BrowserPreview';
import { buildVocabularyHtml } from '../outputHtml';

type VocabPreset = 'lavender' | 'minimal' | 'classic';

const SAMPLE_INPUT = `● 1과 Dream Big
The world will always have many doubters …

● 2과 Online Collaboration
Many students lack the life experiences …`;

export function VocabularyWizard() {
  const [meta, setMeta]     = useState('고1 1학기 기말고사');
  const [text, setText]     = useState(SAMPLE_INPUT);
  const [includeTest, setTest] = useState(true);
  const [includeBook, setBook] = useState(true);
  const [preset, setPreset]    = useState<VocabPreset>('lavender');

  const sectionCount = (text.match(/●/g) ?? []).length;

  const steps: WizardStep[] = [
    {
      id: 'project', title: '프로젝트', sub: meta,
      render: () => (
        <Field label="시험 / 단원 메타"><input value={meta} onChange={(e) => setMeta(e.target.value)} /></Field>
      ),
    },
    {
      id: 'compose', title: '컨텐츠 구성', sub: composeLabel(includeBook, includeTest),
      render: () => (
        <Field label="포함 항목">
          <div className="toggle-row">
            <button className={`chip ${includeBook ? 'active' : ''}`} onClick={() => setBook((v) => !v)}>단어장</button>
            <button className={`chip ${includeTest ? 'active' : ''}`} onClick={() => setTest((v) => !v)}>테스트</button>
          </div>
        </Field>
      ),
    },
    {
      id: 'design', title: '내지 디자인', sub: preset,
      render: () => (
        <Field label="Preset">
          <div className="toggle-row">
            {([
              { v: 'lavender', label: '라벤더 카드' },
              { v: 'minimal',  label: '미니멀' },
              { v: 'classic',  label: '클래식 표' },
            ] as { v: VocabPreset; label: string }[]).map((p) => (
              <button key={p.v} className={`chip ${preset === p.v ? 'active' : ''}`} onClick={() => setPreset(p.v)}>{p.label}</button>
            ))}
          </div>
        </Field>
      ),
    },
    {
      id: 'scope', title: '출제범위 입력', sub: `${sectionCount} 섹션`,
      render: () => (
        <>
          <Field label="텍스트 (● 헤더로 섹션 구분)">
            <textarea value={text} onChange={(e) => setText(e.target.value)} />
          </Field>
          <div className="wizard-meta">감지된 섹션: <b>{sectionCount}</b>개 — gpt-4.1 병렬 추출</div>
        </>
      ),
    },
    {
      id: 'output', title: '저장 / 인쇄', sub: 'html · pdf',
      render: () => (
        <>
          <Field label="출력 포맷">
            <div className="toggle-row">
              <span className="chip active">HTML (브라우저)</span>
              <span className="chip">PDF (Ctrl+P)</span>
              <span className="chip">CSV (단어 리스트)</span>
            </div>
          </Field>
          <div className="wizard-meta">백엔드: localhost:8001 (어휘컨텐츠_claude/mvp_어휘)</div>
        </>
      ),
    },
  ];

  return (
    <Wizard
      title="어휘 컨텐츠 생성 마법사"
      steps={steps}
      estimate={`${sectionCount * 80} PT`}
      onFinish={() => alert(`mock: 어휘 생성 시작 (POST /generate, ${sectionCount}섹션)`)}
      preview={(id) => (
        <VocabPreview
          stepId={id}
          text={text}
          meta={meta}
          preset={preset}
          includeBook={includeBook}
          includeTest={includeTest}
        />
      )}
    />
  );
}

function composeLabel(book: boolean, test: boolean) {
  if (book && test) return '단어장 + 테스트';
  if (book) return '단어장';
  if (test) return '테스트';
  return '(미선택)';
}

function VocabPreview({
  stepId, text, meta, preset, includeBook, includeTest,
}: {
  stepId: string;
  text: string;
  meta: string;
  preset: VocabPreset;
  includeBook: boolean;
  includeTest: boolean;
}) {
  const sections = text.split(/\n(?=●)/).filter((s) => s.trim().startsWith('●'));
  if (stepId === 'output') {
    const sectionHeads = sections.map((s) => s.split('\n')[0].replace('●', '').trim());
    const filename = `output/어휘_${meta}_${preset}.html`.replace(/\s+/g, '_');
    return (
      <BrowserPreview
        filename={filename}
        html={buildVocabularyHtml({
          meta, preset, sections: sectionHeads, includeBook, includeTest,
        })}
      />
    );
  }
  return (
    <div className="preview-paper">
      <h1>어휘 컨텐츠 — 미리보기</h1>
      <div className="meta-row">
        <span>섹션 {sections.length}개</span>
        <span>섹션당 8~25 카드</span>
      </div>
      {sections.slice(0, 2).map((s, i) => {
        const head = s.split('\n')[0].replace('●', '').trim();
        return (
          <div key={i} style={{ marginTop: 12 }}>
            <h2>{head}</h2>
            <div style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8,
              fontSize: 11,
            }}>
              <Card head="doubter"    pos="n."  ko="회의론자" />
              <Card head="collaborate" pos="v." ko="협력하다" />
              <Card head="authentic"   pos="adj." ko="진정한" />
              <Card head="empathy"     pos="n."  ko="공감" />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Card({ head, pos, ko }: { head: string; pos: string; ko: string }) {
  return (
    <div style={{
      background: '#f0eaff', borderRadius: 4,
      padding: '6px 10px',
    }}>
      <b>{head}</b> <span style={{ color: '#7a52b5' }}>· {pos}</span>
      <div style={{ color: '#333' }}>{ko}</div>
    </div>
  );
}
