import { motion } from 'framer-motion';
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
    <motion.div
      className="statusbar"
      initial={{ y: 8, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.32, delay: 0.12, ease: [0.32, 0.72, 0, 1] as const }}
    >
      <span className="sb-item">
        <span className="mi size-16">workspaces</span>
        {project?.name ?? '프로젝트 없음'}
      </span>
      {activeTab && activeTab.id !== 'welcome' && (
        <span className="sb-item">
          <span className="mi size-16">edit</span>
          {activeTab.title}
        </span>
      )}
      <span className="sb-counter" title="이 워크스페이스에 누적된 자산">
        <span className="sb-item">
          <span className="mi size-16">folder</span>
          {projectCount} 프로젝트
        </span>
        <span className="sb-sep">·</span>
        <span className="sb-item">
          <span className="mi size-16">palette</span>
          {PRESET_COUNT} Preset
        </span>
        <span className="sb-sep">·</span>
        <span className="sb-item">
          <span className="mi size-16">description</span>
          {contentCount} 컨텐츠
        </span>
        <span className="sb-sep">·</span>
        <span className="sb-item">
          <span className="mi size-16 fill" style={{ color: 'var(--accent)' }}>diamond</span>
          {POINTS.toLocaleString()} PT
        </span>
      </span>
      <span className="right">
        <span className="sb-item">
          <span className="mi size-16">smart_toy</span>
          Claude Sonnet 4.6
        </span>
        <span className="sb-item">
          <span className="mi size-16" style={{ color: 'var(--ok)' }}>check_circle</span>
          자동저장
        </span>
        <span className="sb-item">출력: hwpx</span>
        <span className="sb-item">UTF-8</span>
      </span>
    </motion.div>
  );
}
