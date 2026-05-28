import { useState } from 'react';
import { Wizard, Field, type WizardStep } from '../Wizard';
import { BrowserPreview } from '../BrowserPreview';
import { buildMockExamHtml } from '../outputHtml';

/**
 * 동형 모의고사 마법사
 *
 * 파이프라인 출처: `동형모의_prompt_study/README_파이프라인.md` + `생성_프롬프트.md` + `개발_인계_문서.md`
 *
 * 핵심 사실:
 *  - 9개 에이전트 / 3단계(Phase A 분석 → Phase B 프롬프트 합성 → Phase C 생성·검증)
 *  - 생성 대상 = 비듣기 24문항 (선택형 5~24 + 서답형 3~6) / 합계 **83.8점**
 *  - 듣기 6문항(선1~4·서1~2)은 오디오 필요로 본 서비스 범위 밖
 *  - Phase A·B는 학교·과목당 1회만, Phase C만 시험마다 반복 (캐싱 핵심)
 *  - equivalence-verifier 가 생성과 분리된 별도 패스로 정답 유일성·동형성 독립 검증
 *  - 산술 검산(배점 합계·문항 수·정답 분포)은 LLM이 아닌 코드로 강제
 *  - 변주 6규칙으로 같은 입력에서도 매번 다른 시험지 생성 (§6)
 */
export function MockExamWizard() {
  const [school, setSchool] = useState('한가람고등학교');
  const [grade, setGrade]   = useState('1학년');
  const [exam, setExam]     = useState('1학기 중간고사');
  const [useCache, setUseCache] = useState(true);
  const [variantSeed, setSeed]  = useState(true);
  const [outputs, setOutputs]   = useState<Set<string>>(
    new Set(['md', 'html'])
  );

  const toggleOutput = (k: string) => {
    setOutputs((prev) => {
      const next = new Set(prev);
      next.has(k) ? next.delete(k) : next.add(k);
      return next;
    });
  };

  const steps: WizardStep[] = [
    /* ────────── Step 1. 프로젝트 ────────── */
    {
      id: 'project', title: '프로젝트', sub: `${school} ${grade}`,
      render: () => (
        <>
          <Field label="학교"><input value={school} onChange={(e) => setSchool(e.target.value)} /></Field>
          <Field label="학년"><input value={grade} onChange={(e) => setGrade(e.target.value)} /></Field>
          <Field label="시험"><input value={exam} onChange={(e) => setExam(e.target.value)} /></Field>
          <Field label="Phase A·B 분석 캐시">
            <div className="toggle-row">
              <button className={`chip ${useCache ? 'active' : ''}`} onClick={() => setUseCache(true)}>
                ✓ 기존 분석 재사용
              </button>
              <button className={`chip ${!useCache ? 'active' : ''}`} onClick={() => setUseCache(false)}>
                새로 분석
              </button>
            </div>
          </Field>
          <div className="wizard-meta">
            같은 학교·과목의 기출이면 Phase A·B(분석 + 마스터 프롬프트)는 <b>1회만</b> 수행하고,
            시험 때마다 Phase C(생성·검증)만 반복하면 됩니다.
          </div>
        </>
      ),
    },

    /* ────────── Step 2. Phase A — 기출 역설계 ────────── */
    {
      id: 'phaseA', title: 'Phase A · 기출 역설계', sub: '5개 에이전트',
      render: () => (
        <>
          <Field label="기출 PDF (필수)">
            <div className="dropzone">
              📥 기출 시험지 PDF 드롭<br />
              <span className="muted">또는 파일 선택…</span>
            </div>
            <div className="wizard-meta">✓ 2021_1학년_1학기_중간고사_유소영_한혜령.pdf (3.2MB)</div>
          </Field>
          <Field label="이전 시험범위 원문 (필수)">
            <div className="dropzone">📥 시험범위*.md / .txt / .hwpx</div>
            <div className="wizard-meta">✓ 시험범위지문전체.md</div>
          </Field>
          <Field label="정답 키 (선택)">
            <div className="dropzone muted">없으면 정답 추정 모드 — 보수 처리 항목 증가</div>
            <div className="wizard-meta">✓ materials/정답.md</div>
          </Field>
          <Field label="9 에이전트 파이프라인 진행">
            <div className="progress-list">
              <Row label="① exam-digitizer (게이팅) → 기출_구조화.md" status="ok" />
              <Row label="② question-type-classifier → 유형_택소노미.md" status="ok" />
              <Row label="③ passage-mapping-analyst → 지문변형_규칙.md"   status="ok" />
              <Row label="④ distractor-analyst → 정오답_패턴.md"          status="ok" />
              <Row label="⑤ layout-analyst → 디자인_규격.md"              status="run" />
            </div>
          </Field>
          <div className="wizard-meta">
            ① 게이팅 후 ②③④⑤ 병렬 실행. OCR 미복원 항목은 <code>[※보수처리]</code> 표기로 보수적 고정.
          </div>
        </>
      ),
    },

    /* ────────── Step 3. Phase B — 마스터 프롬프트 합성 ────────── */
    {
      id: 'phaseB', title: 'Phase B · 마스터 프롬프트', sub: 'prompt-architect',
      render: () => (
        <>
          <p className="sub">
            ⑥ <b>prompt-architect</b> 가 Phase A 5개 산출물을 종합해 자기완결형 마스터 출제 프롬프트를 합성합니다.
            결과물: <code>생성_프롬프트.md</code> (§0~§11 모듈 구조)
          </p>
          <Field label="생성_프롬프트.md 미리보기 (§ 모듈 헤더)">
            <div className="progress-list">
              {[
                '§0 안내·보수처리 표기 규약',
                '§1 입력 명세 — 시험범위 지문 형식',
                '§2 작업 절차 (6단계)',
                '§3 시험 청사진 — 24문항 / 83.8점 표',
                '§4 유형별 생성 규칙 (A~U 모듈, 19종)',
                '§5 변형·오답 규칙 (출처별 강도 / 7대 기법 / 왜곡 7축)',
                '§6 변주 규칙 (6항목 — 같은 입력 다른 시험지)',
                '§7 디자인·발문 규격 (배점 [N.N점], 발문 라이브러리)',
                '§8 출력 형식 (md 정본)',
                '§9 품질 자기점검 체크리스트 (12항목)',
                '§10 예외 처리 — 입력 지문 부족 시',
                '§11 금지사항',
              ].map((m) => (
                <div key={m} className="progress-row">
                  <span className="pr-label" style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>{m}</span>
                  <span className="pr-status ok">ok</span>
                </div>
              ))}
            </div>
          </Field>
          <div className="wizard-meta">
            ✓ §3 청사진 배점 검산: 선택형 20문항 68.8점 + 서답형 4문항 15.0점 = <b>83.8점</b>
          </div>
        </>
      ),
    },

    /* ────────── Step 4. 새 시험범위 + Phase C 시작 ────────── */
    {
      id: 'newScope', title: '새 시험범위', sub: 'item-generator 입력',
      render: () => (
        <>
          <Field label="새 시험범위 지문 풀 (.md / .txt / .hwpx)">
            <div className="dropzone">📥 새 시험범위 드롭</div>
            <div className="wizard-meta">✓ materials/sample_01.md (12개 지문, 출처라벨 포함)</div>
          </Field>
          <Field label="지문 출처라벨 자동 분류 미리보기">
            <div className="toggle-row">
              <span className="chip active">교과서 6</span>
              <span className="chip active">모의고사 3</span>
              <span className="chip active">EBS수능특강 2</span>
              <span className="chip">자체제작 1</span>
            </div>
            <div className="wizard-meta">
              §5-1 출처별 변형 강도: 교과서 = 단락 분해해 3~5문항 재사용 / 모의·EBS = 1지문 1슬롯 / 자체제작 = 어법 전용
            </div>
          </Field>
          <Field label="변주 (§6 — 같은 시험범위라도 매번 다른 시험지)">
            <div className="toggle-row">
              <button className={`chip ${variantSeed ? 'active' : ''}`} onClick={() => setSeed(true)}>
                ✓ 변주 활성
              </button>
              <button className={`chip ${!variantSeed ? 'active' : ''}`} onClick={() => setSeed(false)}>
                고정 시드 (재현 모드)
              </button>
            </div>
            <div className="wizard-meta">
              변주 6규칙: 지문↔슬롯 배정 / 정답 위치 / 변형 지점 / 오답 기법 조합 / 왜곡 축 / 자체제작 문장 신작
            </div>
          </Field>
        </>
      ),
    },

    /* ────────── Step 5. Phase C — 생성 · 조판 · 독립 검증 ────────── */
    {
      id: 'phaseC', title: 'Phase C · 생성·검증', sub: '24문항 / 83.8점',
      render: () => (
        <>
          <Field label="Phase C 진행">
            <div className="progress-list">
              <Row label="⑦ item-generator — 비듣기 24문항 생성 (듣기 6문항 제외)" status="ok" />
              <Row label="⑧ exam-formatter — A3 세로 2단 HTML 조판 (오버플로 0)"  status="ok" />
              <Row label="⑨ equivalence-verifier — 독립 풀이·동형성 검증"        status="run" />
            </div>
          </Field>
          <Field label="문항 품질 5축 평가 (사용자 우선순위)">
            <div className="progress-list">
              <Row label="1. 유형 동일성"                              status="ok" />
              <Row label="2. 출제경향·의도 동일성"                      status="ok" />
              <Row label="3. 선택지 구성 유사성"                        status="ok" />
              <Row label="4. 선택지 난이도 유사성"                      status="ok" />
              <Row label="5. 오답유도 방향 & 정답 근거 방향 (★ 최우선)" status="run" />
            </div>
            <div className="wizard-meta">
              검증 FAIL 시 보고서 근거로 ⑦ 재실행 자동 루프 (최대 3회). 초과 시 사람 검토 큐로 에스컬레이션.
            </div>
          </Field>
          <Field label="산술 검산 (코드 강제)">
            <div className="progress-list">
              <Row label="선택형 20문항 합 = 68.8점" status="ok" />
              <Row label="서답형 4문항 합 = 15.0점"  status="ok" />
              <Row label="총합 = 83.8점 (목표 일치)" status="ok" />
              <Row label="정답 분포 ①15 ②20 ③15 ④30 ⑤20% — §5-5 범위 내" status="ok" />
              <Row label="동일 번호 3연속 금지 — 위반 0건" status="ok" />
            </div>
          </Field>
        </>
      ),
    },

    /* ────────── Step 6. 저장 / 인쇄 ────────── */
    {
      id: 'output', title: '저장 / 인쇄', sub: 'md · html · hwpx',
      render: () => (
        <>
          <Field label="출력 포맷">
            <div className="toggle-row">
              <button className={`chip ${outputs.has('md') ? 'active' : ''}`}    onClick={() => toggleOutput('md')}>MD (정본)</button>
              <button className={`chip ${outputs.has('html') ? 'active' : ''}`}  onClick={() => toggleOutput('html')}>HTML (A3 2단 미리보기)</button>
              <button className={`chip ${outputs.has('hwpx') ? 'active' : ''}`}  onClick={() => toggleOutput('hwpx')}>HWPX (정본 조판 — 별도)</button>
              <button className={`chip ${outputs.has('pdf') ? 'active' : ''}`}   onClick={() => toggleOutput('pdf')}>PDF (인쇄용)</button>
            </div>
          </Field>
          <Field label="동봉 리포트">
            <div className="toggle-row">
              <span className="chip active">검증_보고_*.md</span>
              <span className="chip active">문항품질_리포트_*.md</span>
              <span className="chip active">변주 시드 요약 표</span>
            </div>
          </Field>
          <div className="wizard-meta">
            ※ 정본 한글(hwpx) 조판은 별도 전담 처리. exam-formatter의 HTML은 <b>결과 확인용 미리보기</b>이며,
            머리말·꼬리말·교표 등 학교 종속 정보는 hwpx 단계에서 삽입합니다.
          </div>
          <div className="wizard-meta">
            ✅ 검증 PASS · 품질 5축 모두 '상'/'중' · 산술 검산 일치 · 변주 적용됨
          </div>
        </>
      ),
    },
  ];

  return (
    <Wizard
      title={`동형 모의고사 마법사 — ${school} ${grade} ${exam} (비듣기 24문항 / 83.8점)`}
      steps={steps}
      estimate="9개 에이전트 · 약 0.4 USD"
      onFinish={() => alert('mock: Phase C 시작 — item-generator → exam-formatter → equivalence-verifier')}
      preview={(id) => (
        <MockExamPreview
          stepId={id}
          school={school}
          grade={grade}
          exam={exam}
        />
      )}
    />
  );
}

function Row({ label, status }: { label: string; status: 'wait' | 'run' | 'ok' }) {
  const txt = status === 'ok' ? '완료' : status === 'run' ? '진행' : '대기';
  return (
    <div className="progress-row">
      <span className="pr-label">{label}</span>
      <span className={`pr-status ${status}`}>{txt}</span>
    </div>
  );
}

/* ─────────────────────────── 라이브 프리뷰 ─────────────────────────── */

function MockExamPreview({
  stepId, school, grade, exam,
}: {
  stepId: string;
  school: string;
  grade: string;
  exam: string;
}) {
  if (stepId === 'output') {
    const filename = `output/동형모의_${school}_${grade}.html`.replace(/\s+/g, '_');
    return (
      <BrowserPreview
        filename={filename}
        html={buildMockExamHtml({ school, grade, exam })}
      />
    );
  }

  if (stepId === 'phaseA' || stepId === 'project') {
    return (
      <div className="preview-paper">
        <h1>analysis/기출_구조화.md (미리보기)</h1>
        <div className="meta-row">
          <span>한가람고 1-1중간</span>
          <span>2021 · 비듣기 24문항</span>
          <span>총 83.8점</span>
        </div>
        <h2>슬롯 청사진 (§3) — 발췌</h2>
        <table style={{ width: '100%', fontSize: 11, borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#eee' }}>
              <th style={cell}>슬롯</th><th style={cell}>세부유형</th><th style={cell}>배점</th><th style={cell}>지문기반</th>
            </tr>
          </thead>
          <tbody>
            {[
              ['선5', '밑줄 ⓐ~ⓔ 지시대상 짝짓기', '3.2', '입력지문'],
              ['선7', '주장·요지',                  '3.3', '입력지문'],
              ['선8', '제목 추론',                 '3.3', '입력지문'],
              ['선12', '빈칸추론 (절)',            '3.8', '입력지문'],
              ['선18–20·서5', '장문 세트 [가]~[마]', '13.6', '입력지문'],
              ['선21–24·서6', '어법 5문항',         '17.6', '자체제작'],
            ].map((r) => (
              <tr key={r[0]}>
                {r.map((c, i) => <td key={i} style={cell}>{c}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (stepId === 'phaseB') {
    return (
      <div className="preview-paper">
        <h1>생성_프롬프트.md (마스터 출제 프롬프트)</h1>
        <div className="meta-row">
          <span>§0~§11 모듈</span>
          <span>독립 실행형 — 외부 LLM에 붙여넣기 가능</span>
        </div>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, background: '#eee', padding: 8, borderRadius: 4 }}>
          # 동형 모의고사 마스터 출제 프롬프트 — 고1 1학기 중간고사 영어 (비듣기){'\n\n'}
          ===== 프롬프트 시작 ====={'\n\n'}
          # 역할{'\n'}
          당신은 <b>고등학교 1학년 1학기 중간고사 영어 동형(同型) 모의고사 출제자</b>다.{'\n'}
          2021학년도 한가람고등학교 1학년 1학기 중간고사 영어 시험지를 기준 원형으로 삼아,{'\n'}
          입력으로 받은 새 시험범위 지문만으로 …{'\n\n'}
          ## 핵심 제약{'\n'}
          1. 생성 범위 = 비듣기 문항만 (선5~24 + 서3~6 = 24문항 / 83.8점){'\n'}
          2. 자체제작 지문 허용 (어법 5문항만){'\n'}
          3. 정답은 정확히 1개{'\n'}
          4. 난이도 = 고1 1학기 수준 유지
        </p>
      </div>
    );
  }

  if (stepId === 'phaseC') {
    return (
      <>
        <div className="preview-paper">
          <h1>output/검증_보고_sample01.md (요약)</h1>
          <div className="meta-row">
            <span>equivalence-verifier</span>
            <span style={{ color: '#2a8e62' }}>최종 PASS</span>
          </div>
          <h2>적발·정정 이력</h2>
          <ul style={{ fontSize: 12, paddingLeft: 20 }}>
            <li>FAIL #1: 배점 검산 84.8 → <b>83.8 정정</b></li>
            <li>FAIL #2: 선20 문장 삽입 정답 ③→④ 교정</li>
            <li>FAIL #3: 서5 [보기] 영작 복수 정답(leave...behind) 해소</li>
          </ul>
          <h2>최종 정답 분포</h2>
          <p style={{ fontSize: 12 }}>① 15% · ② 20% · ③ 15% · ④ 30% · ⑤ 20% (한가람고 실측 범위 내)</p>
        </div>
        <div className="preview-paper" style={{ marginTop: 12 }}>
          <h1>문항품질_리포트_sample01.md</h1>
          <p style={{ fontSize: 12 }}>5축 평가 — '하' 0건, '중' 4문항 (선6 · 선19 · 서4 · 서5) → 재생성으로 개선 완료</p>
        </div>
      </>
    );
  }

  // newScope or 기본
  return (
    <div className="preview-paper">
      <h1>새 시험범위 지문 풀 — materials/sample_01.md</h1>
      <div className="meta-row">
        <span>12개 지문</span>
        <span>교과서 6 / 모의 3 / EBS 2 / 자체제작 1</span>
      </div>
      <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, background: '#eee', padding: 8, borderRadius: 4 }}>
        [지문 #1]{'\n'}
        출처라벨: 교과서 / 1과 Dream Big{'\n'}
        소재: 꿈을 글로 기록하는 효과{'\n'}
        본문: The world will always have many doubters …{'\n\n'}
        [지문 #2]{'\n'}
        출처라벨: 모의고사 / 2020-3월 21번{'\n'}
        …
      </p>
    </div>
  );
}

const cell: React.CSSProperties = {
  border: '1px solid #ccc',
  padding: '4px 6px',
  textAlign: 'left',
};
