import { motion } from 'framer-motion';
import { useWorkspace } from '../store';
import { mockProjects } from '../data/mockProjects';
import type { ContentKind, Tab } from '../types';

interface QuickItem { icon: string; label: string; sub: string; kind: ContentKind; }

const quickItems: QuickItem[] = [
  { icon: 'edit_note',          label: '① 동형모의고사', sub: '기출문제 기반 변형',     kind: 'mockExam' },
  { icon: 'description',        label: '② 지문분석지',   sub: '본교재 지문 분석',      kind: 'passageAnalysis' },
  { icon: 'menu_book',          label: '③ 워크북/주간지', sub: '과제용 통합 워크북',    kind: 'workbook' },
  { icon: 'abc',                label: '④ 어휘 컨텐츠',  sub: '단어장 + 테스트',      kind: 'vocabulary' },
  { icon: 'auto_stories',       label: '⑤ 미니북',       sub: 'A5 휴대용 핵심정리',   kind: 'miniBook' },
];

const startItems = [
  { icon: 'folder_open',  label: '탐색기 열기',                       meta: 'Ctrl+Shift+E', action: 'explorer' as const },
  { icon: 'auto_awesome', label: '컨텐츠 생성 패널 열기',                meta: 'Ctrl+Shift+G', action: 'generate' as const },
  { icon: 'keyboard_command_key', label: '명령 팔레트 열기',           meta: 'Ctrl+Shift+P', action: 'palette' as const },
  { icon: 'science',      label: 'Inspector 토글 (Validation 패널)',  meta: 'Ctrl+Shift+I', action: 'inspector' as const },
  { icon: 'upload_file',  label: '참고자료 업로드 (PDF/HWPX/TXT)',     meta: 'PoC mock',    action: null },
];

const itemVar = {
  hidden: { opacity: 0, y: 12 },
  show: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: 0.15 + i * 0.04, duration: 0.32, ease: [0.32, 0.72, 0, 1] as const },
  }),
};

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
      icon: 'auto_awesome',
      kind: 'wizard',
      payload: { kind },
    };
    openTab(tab);
  };

  const fireStart = (action: typeof startItems[number]['action']) => {
    if (action === 'explorer')  setActivePanel('explorer');
    if (action === 'generate')  setActivePanel('generate');
    if (action === 'palette')   togglePalette();
    if (action === 'inspector') toggleInspector();
  };

  return (
    <div className="welcome">
      <motion.h1
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] as const }}
      >
        영어비서에 오신 것을 환영합니다
      </motion.h1>

      <motion.p
        className="tagline"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.06, ease: [0.32, 0.72, 0, 1] as const }}
      >
        Trusted Quality, Ready to Hand out — 영어강사 시험 대응 워크플로우 OS
      </motion.p>

      <div className="cols">
        <div>
          <h2>시작하기</h2>
          {startItems.map((s, i) => (
            <motion.div
              key={s.label}
              className="item"
              custom={i}
              initial="hidden"
              animate="show"
              variants={itemVar}
              whileHover={{ x: 4 }}
              onClick={() => fireStart(s.action)}
              style={s.action ? undefined : { cursor: 'default', opacity: 0.65 }}
            >
              <span className="mi size-20" style={{ color: 'var(--accent)' }}>{s.icon}</span>
              <span>{s.label}</span>
              <span className="meta">{s.meta}</span>
            </motion.div>
          ))}

          <div style={{ height: 28 }} />
          <h2>최근 프로젝트</h2>
          {mockProjects.map((p, i) => (
            <motion.div
              key={p.id}
              className="item"
              custom={i + startItems.length}
              initial="hidden"
              animate="show"
              variants={itemVar}
              whileHover={{ x: 4 }}
              onClick={() => { setCurrentProject(p.id); setActivePanel('explorer'); }}
            >
              <span className="mi size-20" style={{ color: 'var(--text-secondary)' }}>folder</span>
              <span>{p.name}</span>
              <span className="meta">{i === 0 ? '2시간 전' : i === 1 ? '어제' : '3일 전'}</span>
            </motion.div>
          ))}
        </div>

        <div>
          <h2>컨텐츠 빠른 생성</h2>
          <div className="quick-grid">
            {quickItems.map((q, i) => (
              <motion.button
                key={q.kind}
                className="quick"
                onClick={() => startWizard(q.kind, q.label)}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.05, duration: 0.4, ease: [0.32, 0.72, 0, 1] as const }}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="qtitle">
                  <span className="mi size-24 fill" style={{ color: 'var(--accent)' }}>{q.icon}</span>
                  {q.label}
                </div>
                <div className="qsub">{q.sub}</div>
              </motion.button>
            ))}
            <motion.div
              className="quick"
              style={{ opacity: 0.5, cursor: 'not-allowed' }}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 0.5, y: 0 }}
              transition={{ delay: 0.5, duration: 0.4 }}
            >
              <div className="qtitle">
                <span className="mi size-24" style={{ color: 'var(--text-muted)' }}>storefront</span>
                컨텐츠 마켓
              </div>
              <div className="qsub">Ver 1.0 출시 후</div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
