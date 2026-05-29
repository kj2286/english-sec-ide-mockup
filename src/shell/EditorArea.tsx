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
        {tabs.map((t) => (
          <div
            key={t.id}
            role="tab"
            aria-selected={t.id === activeTabId}
            className={`tab ${t.id === activeTabId ? 'active' : ''}`}
            onClick={() => setActiveTab(t.id)}
          >
            <span className="tab-ico">{t.icon}</span>
            <span>{t.title}</span>
            {t.dirty && <span className="dot" />}
            <button
              className="tab-close"
              aria-label={`${t.title} 탭 닫기`}
              onClick={(e) => { e.stopPropagation(); closeTab(t.id); }}
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <div className="editor">
        {active?.kind === 'wizard' ? (
          <WizardForTab tab={active} />
        ) : (
          <div className="editor-content">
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
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="placeholder">
      <div className="big">📂</div>
      <div>열린 편집기가 없습니다.</div>
      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
        Activity Bar에서 <code>탐색기</code> 또는 <code>컨텐츠 생성</code>을 열어 시작하세요.
      </div>
      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
        명령 팔레트: <span className="kbd">Ctrl/Cmd + Shift + P</span>
      </div>
    </div>
  );
}
