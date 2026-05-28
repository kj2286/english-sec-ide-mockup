import { useWorkspace } from '../store';
import { mockProjects } from '../data/mockProjects';
import type { ContentKind, Tab } from '../types';

const quickItems: { icon: string; label: string; sub: string; kind: ContentKind }[] = [
  { icon: '📝', label: '① 동형모의고사', sub: '기출문제 기반 변형',       kind: 'mockExam' },
  { icon: '📑', label: '② 지문분석지',   sub: '본교재 지문 분석',        kind: 'passageAnalysis' },
  { icon: '📚', label: '③ 워크북/주간지', sub: '과제용 통합 워크북',      kind: 'workbook' },
  { icon: '🔤', label: '④ 어휘 컨텐츠',  sub: '단어장 + 테스트',        kind: 'vocabulary' },
  { icon: '📕', label: '⑤ 미니북',       sub: 'A5 휴대용 핵심정리',     kind: 'miniBook' },
];

export function Welcome() {
  const openTab = useWorkspace((s) => s.openTab);
  const setActivePanel = useWorkspace((s) => s.setActivePanel);
  const togglePalette = useWorkspace((s) => s.toggleCommandPalette);
  const setCurrentProject = useWorkspace((s) => s.setCurrentProject);
  const toggleInspector = useWorkspace((s) => s.toggleInspector);

  const startWizard = (kind: ContentKind, label: string) => {
    const tab: Tab = {
      id: `wiz:${kind}:${Date.now()}`,
      title: `새 ${label.replace(/^[①②③④⑤]\s/, '')} — 마법사`,
      icon: '✨',
      kind: 'wizard',
      payload: { kind },
    };
    openTab(tab);
  };

  return (
    <div className="welcome">
      <h1>영어비서에 오신 것을 환영합니다</h1>
      <p className="tagline">Trusted Quality, Ready to Hand out — 영어강사 시험 대응 워크플로우 OS</p>

      <div className="cols">
        <div>
          <h2>시작하기</h2>
          <div className="item" onClick={() => setActivePanel('explorer')}>
            📂 <span>탐색기 열기</span>
            <span className="meta">Ctrl+Shift+E</span>
          </div>
          <div className="item" onClick={() => setActivePanel('generate')}>
            ✨ <span>컨텐츠 생성 패널 열기</span>
            <span className="meta">Ctrl+Shift+G</span>
          </div>
          <div className="item" onClick={togglePalette}>
            ⌘ <span>명령 팔레트 열기</span>
            <span className="meta">Ctrl+Shift+P</span>
          </div>
          <div className="item" onClick={toggleInspector}>
            🔬 <span>Inspector 토글 (Validation 패널)</span>
            <span className="meta">Ctrl+Shift+I</span>
          </div>
          <div className="item">
            📥 <span>참고자료 업로드 (PDF/HWPX/TXT)</span>
            <span className="meta">PoC mock</span>
          </div>

          <div style={{ height: 16 }} />
          <h2>최근 프로젝트</h2>
          {mockProjects.map((p, i) => (
            <div key={p.id} className="item" onClick={() => { setCurrentProject(p.id); setActivePanel('explorer'); }}>
              📂 <span>{p.name}</span>
              <span className="meta">{i === 0 ? '2시간 전' : i === 1 ? '어제' : '3일 전'}</span>
            </div>
          ))}
        </div>

        <div>
          <h2>컨텐츠 빠른 생성</h2>
          <div className="quick-grid">
            {quickItems.map((q) => (
              <button key={q.kind} className="quick" onClick={() => startWizard(q.kind, q.label)}>
                <div className="qtitle">{q.icon} {q.label}</div>
                <div className="qsub">{q.sub}</div>
              </button>
            ))}
            <div className="quick" style={{ opacity: 0.5, cursor: 'not-allowed' }}>
              <div className="qtitle">🛒 컨텐츠 마켓</div>
              <div className="qsub">Ver 1.0 출시 후</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
