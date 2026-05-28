const COMMON_HEAD = `
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body {
    background: #f3f3f3;
    font-family: 'Times New Roman', 'Nanum Myeongjo', serif;
    color: #1a1a1a;
    padding: 24px;
    line-height: 1.55;
  }
  .page {
    background: #fff;
    margin: 0 auto 16px;
    padding: 28px 32px;
    max-width: 880px;
    border: 1px solid #d0d0d0;
    box-shadow: 0 1px 3px rgba(0,0,0,0.08);
    border-radius: 2px;
  }
  .doc-head {
    border-bottom: 2px solid #111;
    padding-bottom: 8px;
    margin-bottom: 14px;
    display: flex; align-items: baseline; justify-content: space-between;
  }
  .doc-head h1 { font-size: 20px; margin: 0; }
  .doc-head .sub { font-size: 11px; color: #555; }
  .meta { font-size: 11px; color: #555; display: flex; gap: 14px; margin-bottom: 10px; }
  h2 { font-size: 14px; margin: 18px 0 6px; padding-left: 6px; border-left: 3px solid #c0392b; }
  p { font-size: 13px; margin: 6px 0; }
  .qno { font-weight: 700; color: #c0392b; margin-right: 4px; }
  .points { color: #888; font-size: 11px; margin-left: 4px; }
  .choice { display: block; font-size: 12px; margin: 2px 0 2px 14px; }
  .passage {
    background: #fafafa;
    border-left: 2px solid #c0392b;
    padding: 8px 10px;
    margin: 6px 0;
    font-size: 12px;
    color: #333;
  }
  [contenteditable="true"]:focus {
    outline: 2px dashed #f39c12;
    outline-offset: 2px;
    background: #fffce8;
  }
</style>
`;

const EDITABLE_BODY_INTRO = `
<!-- 편집 가능: 본문 어디든 클릭해서 직접 수정 -->
`;

function shell(title: string, body: string): string {
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>${escapeHtml(title)}</title>
${COMMON_HEAD}
</head>
<body contenteditable="true" spellcheck="false">
${EDITABLE_BODY_INTRO}
${body}
</body>
</html>`;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* ─────────────────────────── 동형 모의고사 ─────────────────────────── */

interface MockExamHtmlInput {
  school: string;
  grade: string;
  exam: string;
}

export function buildMockExamHtml({ school, grade, exam }: MockExamHtmlInput): string {
  const head = escapeHtml(`${school} ${grade} · ${exam}`);
  const body = `
<div class="page">
  <div class="doc-head">
    <h1>${head}</h1>
    <span class="sub">영어 (비듣기 24문항 / 83.8점) · 동형모의</span>
  </div>
  <div class="meta">
    <span>📑 7페이지 · A3 세로 2단</span>
    <span>✅ 검증 PASS</span>
    <span>변주 시드 #4F-22A</span>
  </div>

  <h2>──── 선택형 ────</h2>

  <p><span class="qno">5.</span>다음 글의 밑줄 친 ⓐ~ⓔ가 문맥상 의미하는 바가 같은 것끼리 짝지어진 것은?<span class="points">[3.2점]</span></p>
  <div class="passage">
    When melatonin levels rise in the evening, <u>ⓐ a chemical signal</u> spreads through the body.
    Soon, <u>ⓑ another molecular cue</u> from the suprachiasmatic nucleus reaches peripheral tissues,
    and <u>ⓒ this internal signal</u> is what synchronizes our sleep rhythm with night and day.
    Researchers describe <u>ⓓ this nightly chemical wave</u> as a master regulator,
    while clinicians refer to <u>ⓔ the same signaling cascade</u> when discussing circadian disorders.
  </div>
  <span class="choice">① ⓐ-ⓒ / ⓑ-ⓓ-ⓔ</span>
  <span class="choice">② ⓐ-ⓒ-ⓔ / ⓑ-ⓓ</span>
  <span class="choice">③ ⓐ-ⓓ / ⓑ-ⓒ-ⓔ</span>
  <span class="choice">④ ⓐ-ⓑ / ⓒ-ⓓ-ⓔ</span>
  <span class="choice">⑤ ⓐ-ⓑ-ⓒ-ⓓ-ⓔ (전체 동일)</span>

  <p><span class="qno">7.</span>윗글의 주장으로 가장 적절한 것은?<span class="points">[3.3점]</span></p>
  <span class="choice">① 청소년기에는 충분한 수면이 필요하다.</span>
  <span class="choice">② 멜라토닌 분비는 빛 환경에 의해 조절된다.</span>
  <span class="choice">③ 야간 조명은 생체리듬을 교란할 수 있다.</span>
  <span class="choice">④ 운동 시간을 일정하게 유지해야 한다.</span>
  <span class="choice">⑤ 카페인 섭취는 수면의 질을 떨어뜨린다.</span>

  <p><span class="qno">8.</span>윗글의 제목으로 가장 적절한 것은?<span class="points">[3.3점]</span></p>
  <span class="choice">① The Body's Nightly Reset Switch</span>
  <span class="choice">② Why Teenagers Sleep Late</span>
  <span class="choice">③ Caffeine and Cognitive Decline</span>
  <span class="choice">④ Daylight Saving Time in Question</span>
  <span class="choice">⑤ A Brief History of Insomnia</span>

  <h2>──── 서답형 ────</h2>

  <p><span class="qno">서5.</span>다음 [보기]의 단어를 모두 사용하여 어법에 맞게 한 문장으로 영작하시오. (필요시 어형 변화 허용)<span class="points">[4.4점]</span></p>
  <div class="passage">[보기] leave / behind / the / habits / old / behind / when / starting / a new chapter</div>

  <div class="meta" style="margin-top:18px;border-top:1px dashed #aaa;padding-top:8px;">
    <span>※ 듣기 6문항(선1~4, 서1~2)은 오디오 영역으로 본 세트에서 제외</span>
  </div>
</div>
`;
  return shell(`${school} ${grade} ${exam} — 동형모의`, body);
}

/* ─────────────────────────── 지문분석지 V1/V2/V3 ─────────────────────────── */

type AnalysisVersion = 'v1' | 'v2' | 'v3';
type AnalysisMode    = 'analysisOnly' | 'analysisQuiz' | 'full';

interface AnalysisHtmlInput {
  version: AnalysisVersion;
  title: string;
  text: string;
  mode: AnalysisMode;
}

export function buildAnalysisHtml({ version, title, text, mode }: AnalysisHtmlInput): string {
  if (version === 'v1') return buildV1(title, text);
  if (version === 'v3') return buildV3(title, text);
  return buildV2(title, text, mode);
}

function buildV1(title: string, text: string): string {
  const body = `
<div class="page">
  <div class="doc-head">
    <h1>${escapeHtml(title)}</h1>
    <span class="sub">V1 · 단일 페이지 분석지</span>
  </div>
  <div class="meta"><span>지문분석_claude/mvp/</span><span>1페이지 HTML/PDF</span></div>

  <h2>전체 해석</h2>
  <p>많은 학생들은 다른 문화권 사람들이 어떻게 살고, 행동하고, 믿는지 상상할 인생 경험이 부족하다.
  온라인 협업은 학생들이 한 번도 경험하지 못한 장소들에 대해 배울 수 있는 진정한 방법을 제공한다.</p>

  <h2>핵심 정리</h2>
  <p>주제: 온라인 협업이 가져오는 문화 간 이해와 공감의 가치</p>

  <h2>문장별 해석 + 구문분석 (S/V/O 색칠)</h2>
  <p>
    <span style="color:#c0392b;font-weight:700;">[S]</span> Many students
    <span style="color:#2980b9;font-weight:700;">[V]</span> lack
    <span style="color:#27ae60;font-weight:700;">[O]</span> the life experiences
    <span style="color:#7f8c8d;">(to imagine that people in other cultures live, behave, and believe differently).</span>
  </p>
  <div class="passage">${escapeHtml(text)}</div>
</div>
`;
  return shell(`${title} — V1`, body);
}

function buildV2(title: string, text: string, mode: AnalysisMode): string {
  const p1 = `
<div class="page">
  <div class="doc-head">
    <h1>${escapeHtml(title)}</h1>
    <span class="sub">V2 · A4 페이지 1 — 분석</span>
  </div>
  <div class="meta"><span>지문분석2_claude/mvp_지문분석2/</span><span>의미그룹 색칠 + SVG 와이어</span></div>

  <h2>본문 / 의미 그룹 색칠</h2>
  <p>
    <span style="background:#fff3b0;">Many students lack the life experiences</span>
    to imagine that
    <span style="background:#cdeac0;">people in other cultures live, behave, and believe differently</span>.
    ${escapeHtml(text.slice(60, 240))}…
  </p>

  <h2>주제 (Topic)</h2>
  <p>온라인 협업이 학생들의 문화 간 이해와 공감 능력 발달에 미치는 가치</p>
</div>
`;
  const p2 = mode !== 'analysisOnly' ? `
<div class="page">
  <div class="doc-head">
    <h1>페이지 2 — 객관식 퀴즈</h1>
    <span class="sub">V2 · 난이도 혼합</span>
  </div>
  <p><span class="qno">Q1.</span>글의 주제로 가장 적절한 것은?</p>
  <span class="choice">① 온라인 협업의 한계점</span>
  <span class="choice">② 문화 간 이해를 돕는 온라인 협업의 가치</span>
  <span class="choice">③ 해외 유학의 필요성</span>
  <span class="choice">④ 학교 교육 과정의 다양화</span>
  <span class="choice">⑤ 영어 회화 능력 향상의 비결</span>

  <p style="margin-top:14px;"><span class="qno">Q2.</span>밑줄 친 부분이 가리키는 바로 가장 적절한 것은?</p>
  <span class="choice">① online platforms</span>
  <span class="choice">② cross-cultural exchanges</span>
  <span class="choice">③ digital tools for translation</span>
  <span class="choice">④ traditional classrooms</span>
  <span class="choice">⑤ peer mentoring programs</span>
</div>
` : '';
  const p3 = mode === 'full' ? `
<div class="page">
  <div class="doc-head">
    <h1>페이지 3 — 정답·해설</h1>
    <span class="sub">V2 · 분석 그룹 근거 링크</span>
  </div>
  <p><b>Q1 · 정답 ②</b> — 의미 그룹 g2 ("authentic ways", "intercultural competence")에 직접 근거.</p>
  <p><b>Q2 · 정답 ②</b> — 문장 후반부 "guided exchange with peers abroad" 문맥 일치.</p>
</div>
` : '';
  return shell(`${title} — V2`, p1 + p2 + p3);
}

function buildV3(title: string, text: string): string {
  const body = `
<style>
  body { background: linear-gradient(135deg,#fdebf2 0%,#ffffff 60%); }
  .page { border-top: 5px solid #e8a5c2; position: relative; }
  .page::after {
    content: 'Turtle\\'s English Lab';
    position: absolute; right: 6px; top: 8px;
    font-size: 9px; color: #c54078; opacity: 0.45;
    writing-mode: vertical-rl; letter-spacing: 2px;
  }
  h1, h2 { color: #c54078; border-color: #c54078 !important; }
  .tag { background: #c54078; color: #fff; padding: 2px 8px; border-radius: 3px; font-size: 10px; margin-right: 6px; }
  .tag.h { background: #f2a3c0; }
  .tag.p { background: #f8d3e1; color: #5a2a3e; }
</style>
<div class="page">
  <div class="doc-head">
    <h1>${escapeHtml(title)}</h1>
    <span class="sub">V3 · Turtle's English 학원 PDF · 10페이지</span>
  </div>
  <div class="meta"><span>지문분석3_claude/mvp_지문분석3/</span><span>표지·디바이더·심층분석·요약·구조</span></div>

  <h2>구조 사이드 라벨</h2>
  <p><span class="tag">h1</span>주제 명사구: <b>The Value of Online Collaboration in Cross-Cultural Learning</b></p>
  <p><span class="tag h">h'</span>핵심 명제: Online collaboration develops intercultural competence and empathy through guided exchange.</p>
  <p><span class="tag p">para</span>${escapeHtml(text.slice(0, 200))}…</p>

  <h2>문장별 심층 분석</h2>
  <p style="color:#666;font-size:12px;">(표지 / 디바이더 / 본문 / 심층분석 / 요약 / 구조 10페이지 풀세트로 자동 생성)</p>
</div>
`;
  return shell(`${title} — V3`, body);
}

/* ─────────────────────────── 워크북 / 주간지 ─────────────────────────── */

type WorkbookFormat = 'simple' | 'sections' | 'weekly';

interface WorkbookHtmlInput {
  format: WorkbookFormat;
  grade: string;
  /** 선택된 유형의 한국어 label 배열 (wizard 측에서 id→label 변환 후 전달) */
  selectedLabels: string[];
  /** 4섹션 워크북용: { 섹션명: [유형label, …] } */
  grouped?: { label: string; items: string[] }[];
}

const SAMPLE_BODY =
  'Many students lack the life experiences to imagine that people in other cultures live, behave, and believe differently. Online collaborations create authentic ways for students to learn about places they have never experienced.';

export function buildWorkbookHtml({ format, grade, selectedLabels, grouped }: WorkbookHtmlInput): string {
  if (format === 'weekly')   return buildWorkbookWeekly(grade, selectedLabels);
  if (format === 'sections') return buildWorkbookSections(grade, grouped ?? []);
  return buildWorkbookSimple(grade, selectedLabels);
}

function buildWorkbookSimple(grade: string, labels: string[]): string {
  const items = labels.map((label, i) => `
  <div class="item">
    <p><span class="qno">${i + 1}.</span>${escapeHtml(label)} — 다음 글에 대한 적절한 답을 고르시오.</p>
    <div class="passage">${escapeHtml(SAMPLE_BODY)}</div>
    <span class="choice">① …</span>
    <span class="choice">② …</span>
    <span class="choice">③ …</span>
    <span class="choice">④ …</span>
    <span class="choice">⑤ …</span>
  </div>`).join('');

  const answers = labels.map((_, i) => `
    <li>문항 ${i + 1} · 정답 ${(['①','②','③','④','⑤'][i % 5])}</li>`).join('');

  const body = `
<style>
  .item { margin-top: 18px; padding-bottom: 12px; border-bottom: 1px dashed #ccc; }
  .answers { background: #fbeaea; padding: 12px; border-left: 3px solid #c0392b; }
  .answers ol { margin: 4px 0 0 18px; padding: 0; font-size: 12px; }
</style>
<div class="page">
  <div class="doc-head">
    <h1>${escapeHtml(grade)} 워크북 — 기본형</h1>
    <span class="sub">workbook-simple · A4 단일 컬럼</span>
  </div>
  <div class="meta"><span>${labels.length}문항</span><span>유형: ${escapeHtml(labels.join(' · '))}</span></div>
  ${items}
</div>
<div class="page">
  <div class="doc-head"><h1>정답 · 해설</h1><span class="sub">마지막 페이지</span></div>
  <div class="answers"><b>정답</b><ol>${answers}</ol></div>
</div>
`;
  return shell(`${grade} 워크북 — 기본형`, body);
}

function buildWorkbookSections(grade: string, grouped: { label: string; items: string[] }[]): string {
  const sections = grouped.map((g, i) => `
  <h2 class="sect">§${i + 1} ${escapeHtml(g.label)}</h2>
  ${g.items.map((label, j) => `
  <div class="item">
    <p><span class="qno">${i + 1}-${j + 1}.</span>${escapeHtml(label)} — 다음 글…</p>
    <div class="passage">${escapeHtml(SAMPLE_BODY.slice(0, 120))}…</div>
  </div>`).join('')}
`).join('');

  const body = `
<style>
  .sect { background: #fdebd0; padding: 5px 10px; border-left: 4px solid #c0392b; font-size: 13px; }
  .item { margin: 6px 0 12px 8px; }
</style>
<div class="page">
  <div class="doc-head">
    <h1>${escapeHtml(grade)} 워크북 — 4섹션 통합</h1>
    <span class="sub">workbook-4section · 개념→어법→서술→연습</span>
  </div>
  <div class="meta"><span>${grouped.reduce((n, g) => n + g.items.length, 0)}문항</span><span>${grouped.length}섹션</span></div>
  ${sections}
</div>
`;
  return shell(`${grade} 워크북 — 4섹션 통합`, body);
}

function buildWorkbookWeekly(grade: string, labels: string[]): string {
  const items = labels.slice(0, 8).map((label, i) => `
    <p class="qitem"><span class="qno">${i + 1}.</span>${escapeHtml(label)} …</p>`).join('');
  const body = `
<style>
  .news-head { border-bottom: 3px double #333; padding-bottom: 6px; margin-bottom: 12px; }
  .news-head h1 { border: none; margin: 0; font-size: 22px; letter-spacing: 1px; }
  .news-head .row { display: flex; justify-content: space-between; font-size: 10px; color: #777; margin-top: 4px; }
  .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; border-top: 1px solid #ccc; padding-top: 8px; }
  .left h2  { border-color: #c0392b; font-size: 13px; }
  .right h2 { border-color: #2980b9; font-size: 13px; }
  .qitem { font-size: 11px; margin: 4px 0; }
  .answers-box { margin-top: 14px; padding: 8px; background: #f3f3f3; border: 1px dashed #999; font-size: 10px; color: #555; }
</style>
<div class="page">
  <div class="news-head">
    <h1>${escapeHtml(grade)} 주간지 — Issue #12</h1>
    <div class="row">
      <span>2026-05-26 발행</span>
      <span>${labels.length}문항</span>
      <span>A4 2단 신문형</span>
    </div>
  </div>
  <div class="two-col">
    <div class="left">
      <h2>이번 주 핵심 이슈</h2>
      <p>${escapeHtml(SAMPLE_BODY)}</p>
    </div>
    <div class="right">
      <h2>이번 주 문항</h2>
      ${items}
    </div>
  </div>
  <div class="answers-box">정답: 1.② 2.③ 3.④ 4.① 5.⑤ — 해설은 다음 호 부록</div>
</div>
`;
  return shell(`${grade} 주간지 #12`, body);
}

/* ─────────────────────────── 어휘 컨텐츠 ─────────────────────────── */

type VocabPreset = 'lavender' | 'minimal' | 'classic';

interface VocabHtmlInput {
  meta: string;
  preset: VocabPreset;
  sections: string[];   // 섹션 헤더 텍스트 ('● ' 제거 후)
  includeBook: boolean;
  includeTest: boolean;
}

const SAMPLE_WORDS: { head: string; pos: string; ko: string }[] = [
  { head: 'doubter',     pos: 'n.',   ko: '회의론자' },
  { head: 'collaborate', pos: 'v.',   ko: '협력하다' },
  { head: 'authentic',   pos: 'adj.', ko: '진정한' },
  { head: 'empathy',     pos: 'n.',   ko: '공감' },
  { head: 'imagine',     pos: 'v.',   ko: '상상하다' },
  { head: 'behave',      pos: 'v.',   ko: '행동하다' },
];

export function buildVocabularyHtml({ meta, preset, sections, includeBook, includeTest }: VocabHtmlInput): string {
  const presetCss = vocabPresetCss(preset);
  const bookPages = includeBook ? sections.slice(0, 3).map((head) => `
<div class="page">
  <div class="doc-head"><h1>${escapeHtml(head)}</h1><span class="sub">${escapeHtml(preset)} 단어장</span></div>
  <div class="cards">
    ${SAMPLE_WORDS.map((w) => `
    <div class="card">
      <div class="head"><b>${w.head}</b> <span class="pos">${w.pos}</span></div>
      <div class="ko">${w.ko}</div>
    </div>`).join('')}
  </div>
</div>`).join('') : '';

  const testPage = includeTest ? `
<div class="page">
  <div class="doc-head"><h1>어휘 테스트</h1><span class="sub">3섹션 통합 · 12문항</span></div>
  <table class="test">
    <thead><tr><th>#</th><th>영어</th><th>한국어 (빈칸)</th></tr></thead>
    <tbody>
      ${SAMPLE_WORDS.map((w, i) => `<tr><td>${i + 1}</td><td>${w.head}</td><td>____________</td></tr>`).join('')}
    </tbody>
  </table>
</div>` : '';

  const body = `
${presetCss}
<div class="page meta-page">
  <div class="doc-head"><h1>어휘 컨텐츠</h1><span class="sub">${escapeHtml(meta)}</span></div>
  <div class="meta"><span>섹션 ${sections.length}개</span><span>preset: ${escapeHtml(preset)}</span></div>
</div>
${bookPages}
${testPage}
`;
  return shell(`어휘 — ${meta}`, body);
}

function vocabPresetCss(preset: VocabPreset): string {
  if (preset === 'minimal') return `
<style>
  .cards { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
  .card { padding: 6px 10px; border-bottom: 1px solid #ddd; font-size: 12px; }
  .card .pos { color: #999; font-size: 10px; }
  .card .ko  { color: #444; }
  .test { width: 100%; border-collapse: collapse; font-size: 12px; }
  .test th, .test td { border: 1px solid #ddd; padding: 4px 6px; text-align: left; }
</style>`;
  if (preset === 'classic') return `
<style>
  .cards { display: block; }
  .card { display: grid; grid-template-columns: 120px 40px 1fr; gap: 8px; border-bottom: 1px solid #888; padding: 4px 0; font-size: 12px; }
  .card .pos { color: #c0392b; }
  .test { width: 100%; border-collapse: collapse; font-size: 12px; border: 2px solid #333; }
  .test th, .test td { border: 1px solid #333; padding: 5px 7px; text-align: left; }
  .test thead th { background: #f4ecd8; }
</style>`;
  // lavender (default)
  return `
<style>
  .cards { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .card { background: #f0eaff; border-radius: 6px; padding: 8px 10px; font-size: 12px; }
  .card .head { color: #4a2e7a; }
  .card .pos { color: #7a52b5; font-size: 10px; margin-left: 4px; }
  .card .ko  { color: #333; margin-top: 2px; }
  .test { width: 100%; border-collapse: collapse; font-size: 12px; }
  .test th, .test td { border: 1px solid #d4c5f0; padding: 5px 7px; text-align: left; }
  .test thead th { background: #efe6ff; color: #4a2e7a; }
</style>`;
}

/* ─────────────────────────── 미니북 ─────────────────────────── */

type MiniBookTheme = 'green' | 'blue' | 'pink';

interface MiniBookHtmlInput {
  meta: string;
  date: string;
  theme: MiniBookTheme;
  passages: string[];
  includeCover: boolean;
  includeToc: boolean;
  includeVocab: boolean;
  includeCartoon: boolean;
}

export function buildMiniBookHtml({
  meta, date, theme, passages, includeCover, includeToc, includeVocab, includeCartoon,
}: MiniBookHtmlInput): string {
  const accent = theme === 'green' ? '#4ec9b0' : theme === 'blue' ? '#4ea1ff' : '#e8a5c2';
  const accentDark = theme === 'green' ? '#2a9b85' : theme === 'blue' ? '#1f6dd1' : '#c54078';

  const cover = includeCover ? `
<div class="page cover">
  <div class="cover-band"></div>
  <h1>미니북</h1>
  <div class="cover-meta">
    <div>${escapeHtml(meta)}</div>
    <div class="date">${escapeHtml(date)}</div>
  </div>
  <div class="cover-tag">A5 · 휴대용 핵심 정리</div>
</div>` : '';

  const toc = includeToc ? `
<div class="page">
  <h1>목차</h1>
  <ol class="toc">
    ${passages.map((p, i) => `<li><span class="pn">${String(i + 1).padStart(2, '0')}</span>${escapeHtml(p.split(' ').slice(0, 8).join(' '))}…</li>`).join('')}
  </ol>
</div>` : '';

  const spreads = passages.slice(0, 3).map((p, i) => `
<div class="page spread">
  <div class="spread-head">지문 ${i + 1}</div>
  <div class="spread-body">
    <div class="left">
      <div class="lbl">본문</div>
      <p>${escapeHtml(p.slice(0, 220))}…</p>
    </div>
    <div class="right">
      <div class="lbl">${includeCartoon ? '카툰 + 출제포인트' : '출제포인트'}</div>
      ${includeCartoon ? '<div class="cartoon">🎨 (이미지 자리)</div>' : ''}
      <ul class="pts">
        <li>주제 어휘: collaborate · empathy · authentic</li>
        <li>주요 구문: 가목적어 it / 분사구문</li>
        <li>예상 출제: 주제·제목 / 빈칸추론</li>
      </ul>
    </div>
  </div>
</div>`).join('');

  const vocab = includeVocab ? `
<div class="page">
  <h1>종합 어휘</h1>
  <table class="vocab-table">
    <tbody>
      ${SAMPLE_WORDS.map((w) => `<tr><td><b>${w.head}</b></td><td>${w.pos}</td><td>${w.ko}</td></tr>`).join('')}
    </tbody>
  </table>
</div>` : '';

  const body = `
<style>
  body { background: #ececec; }
  .page {
    max-width: 420px;
    border-top: 4px solid ${accent};
    position: relative;
  }
  .page h1 { color: ${accentDark}; border-color: ${accent}; }
  .cover { text-align: center; padding: 40px 24px; }
  .cover-band { height: 8px; background: ${accent}; margin: -28px -32px 24px; }
  .cover h1 { font-size: 32px; margin: 8px 0 18px; border: none; color: ${accentDark}; }
  .cover-meta { font-size: 14px; color: #333; margin-bottom: 18px; }
  .cover-meta .date { color: #888; font-size: 11px; margin-top: 4px; }
  .cover-tag {
    display: inline-block; padding: 4px 12px;
    border: 1px solid ${accent}; border-radius: 12px;
    color: ${accentDark}; font-size: 11px;
  }
  .toc { padding-left: 0; list-style: none; font-size: 12px; }
  .toc li { padding: 4px 0; border-bottom: 1px dotted ${accent}; }
  .toc .pn {
    display: inline-block; width: 28px; color: ${accentDark}; font-weight: 700;
    font-family: var(--font-mono);
  }
  .spread-head {
    font-size: 11px; color: ${accentDark}; font-weight: 700;
    text-transform: uppercase; letter-spacing: 2px; margin-bottom: 8px;
  }
  .spread-body { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 11px; }
  .lbl { font-size: 10px; color: #888; text-transform: uppercase; margin-bottom: 4px; }
  .cartoon {
    background: #f7f7f7; border: 1px dashed ${accent};
    height: 70px; display: flex; align-items: center; justify-content: center;
    color: ${accentDark}; margin-bottom: 6px;
  }
  .pts { padding-left: 16px; margin: 0; }
  .pts li { margin: 3px 0; }
  .vocab-table { width: 100%; font-size: 11px; border-collapse: collapse; }
  .vocab-table td { padding: 4px 8px; border-bottom: 1px solid ${accent}; }
</style>
${cover}
${toc}
${spreads}
${vocab}
`;
  return shell(`미니북 — ${meta}`, body);
}
