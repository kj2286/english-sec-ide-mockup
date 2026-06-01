import { AnimatePresence, motion } from 'framer-motion';
import { useWorkspace } from '../store';
import { Welcome } from '../screens/Welcome';
import { ContentPlaceholder } from '../screens/ContentPlaceholder';
import { ClassList } from '../screens/ClassList';
import { StudentRoster } from '../screens/StudentRoster';
import { TestManagement } from '../screens/TestManagement';
import { TestCreate } from '../screens/TestCreate';
import { TestDetail } from '../screens/TestDetail';
import { ReportGeneration } from '../screens/ReportGeneration';
import { ReportPreview } from '../screens/ReportPreview';
import { ReportSend } from '../screens/ReportSend';
import { MockExamWizard }         from '../panels/generate/MockExam/Wizard';
import { PassageAnalysisWizard }  from '../panels/generate/PassageAnalysis/Wizard';
import { WorkbookWizard }         from '../panels/generate/Workbook/Wizard';
import { VocabularyWizard }       from '../panels/generate/Vocabulary/Wizard';
import { MiniBookWizard }         from '../panels/generate/MiniBook/Wizard';
import type { ContentKind, Tab } from '../types';

// Material icon name guesser — if icon looks like a known emoji, swap to material name.
// New tabs are created with material names already; legacy emoji tabs fall back to "tab" icon.
const EMOJI_TO_MI: Record<string, string> = {
  '✨': 'auto_awesome', '📝': 'edit_note', '📑': 'description', '📚': 'menu_book',
  '🔤': 'abc', '📕': 'auto_stories', '📂': 'folder_open', '📁': 'folder',
  '👥': 'groups', '📊': 'analytics', '✉️': 'mail', '🧾': 'receipt_long',
  '🤖': 'smart_toy', '🎨': 'palette', '🔍': 'search', '🛒': 'storefront',
  '⚙️': 'settings', '👨‍🎓': 'school', '🎯': 'target',
};

function iconFor(raw: string | undefined): string {
  if (!raw) return 'description';
  if (EMOJI_TO_MI[raw]) return EMOJI_TO_MI[raw];
  // already a ligature name (lowercase + underscore)
  if (/^[a-z_]+$/.test(raw)) return raw;
  return 'description';
}

function WizardForTab({ tab }: { tab: Tab }) {
  const kind = (tab.payload?.kind as ContentKind | undefined) ?? 'mockExam';
  switch (kind) {
    case 'mockExam':        return <MockExamWizard />;
    case 'passageAnalysis': return <PassageAnalysisWizard />;
    case 'workbook':        return <WorkbookWizard />;
    case 'vocabulary':      return <VocabularyWizard />;
    case 'miniBook':        return <MiniBookWizard />;
    default:                return <ContentPlaceholder tab={tab} />;
  }
}

export function EditorArea() {
  const tabs = useWorkspace((s) => s.tabs);
  const activeTabId = useWorkspace((s) => s.activeTabId);
  const setActiveTab = useWorkspace((s) => s.setActiveTab);
  const closeTab = useWorkspace((s) => s.closeTab);

  const active = tabs.find((t) => t.id === activeTabId);

  return (
    <div className="work-area">
      <div className="tabs" role="tablist">
        <AnimatePresence initial={false}>
          {tabs.map((t) => (
            <motion.div
              key={t.id}
              role="tab"
              aria-selected={t.id === activeTabId}
              className={`tab ${t.id === activeTabId ? 'active' : ''}`}
              onClick={() => setActiveTab(t.id)}
              layout
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
            >
              <span className="mi size-18 tab-ico">{iconFor(t.icon)}</span>
              <span>{t.title}</span>
              {t.dirty && <span className="dot" />}
              <button
                className="tab-close"
                aria-label={`${t.title} 탭 닫기`}
                onClick={(e) => { e.stopPropagation(); closeTab(t.id); }}
              >
                <span className="mi size-16">close</span>
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="editor">
        {active?.kind === 'wizard' ? (
          <WizardForTab tab={active} />
        ) : (
          <motion.div
            key={active?.id ?? 'empty'}
            className="editor-content"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] as const }}
          >
            {!active && <EmptyState />}
            {active?.kind === 'welcome' && <Welcome />}
            {active?.kind === 'content' && <ContentPlaceholder tab={active} />}
            {active?.kind === 'classList' && <ClassList />}
            {active?.kind === 'roster' && <StudentRoster tab={active} />}
            {active?.kind === 'testList' && <TestManagement />}
            {active?.kind === 'testCreate' && <TestCreate />}
            {active?.kind === 'testDetail' && <TestDetail tab={active} />}
            {active?.kind === 'reportList' && <ReportGeneration />}
            {active?.kind === 'reportPreview' && <ReportPreview tab={active} />}
            {active?.kind === 'sendList' && <ReportSend />}
          </motion.div>
        )}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="placeholder">
      <span className="mi size-32 big" style={{ fontSize: 64 }}>folder_open</span>
      <div style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)' }}>
        열린 편집기가 없습니다.
      </div>
      <div style={{ fontSize: 14, color: 'var(--text-secondary)', maxWidth: 460, textAlign: 'center' }}>
        Activity Bar에서 <code>탐색기</code> 또는 <code>컨텐츠 생성</code>을 열어 시작하세요.
      </div>
      <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
        명령 팔레트: <span className="kbd">Ctrl/Cmd + Shift + P</span>
      </div>
    </div>
  );
}
