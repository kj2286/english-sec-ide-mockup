import { useWorkspace } from '../store';
import { countContents, mockProjects } from '../data/mockProjects';

const PRESET_COUNT = 24;
const POINTS = 12400;

export function StatusBar() {
  const currentProjectId = useWorkspace((s) => s.currentProjectId);
  const tabs = useWorkspace((s) => s.tabs);
  const activeTabId = useWorkspace((s) => s.activeTabId);

  const project = mockProjects.find((p) => p.id === currentProjectId);
  const activeTab = tabs.find((t) => t.id === activeTabId);

  const projectCount = mockProjects.length;
  const contentCount = countContents(mockProjects);

  return (
    <div className="statusbar">
      <span className="sb-item">🗂️ {project?.name ?? '프로젝트 없음'}</span>
      {activeTab && activeTab.id !== 'welcome' && (
        <span className="sb-item">
          {activeTab.icon} {activeTab.title}
        </span>
      )}
      <span className="sb-counter" title="이 워크스페이스에 누적된 자산">
        <span className="sb-item">📂 {projectCount} 프로젝트</span>
        <span className="sb-sep">·</span>
        <span className="sb-item">🎨 {PRESET_COUNT} Preset</span>
        <span className="sb-sep">·</span>
        <span className="sb-item">📝 {contentCount} 컨텐츠</span>
        <span className="sb-sep">·</span>
        <span className="sb-item">💎 {POINTS.toLocaleString()} PT</span>
      </span>
      <span className="right">
        <span className="sb-item">🤖 Claude Sonnet 4.6</span>
        <span className="sb-item">자동저장 ✓</span>
        <span className="sb-item">출력: hwpx</span>
        <span className="sb-item">UTF-8</span>
      </span>
    </div>
  );
}
