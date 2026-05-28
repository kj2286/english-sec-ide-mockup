import { useWorkspace } from '../store';
import type { PanelId } from '../types';

interface ActItem {
  id: PanelId;
  icon: string;
  label: string;
  shortcut: string;
}

const items: ActItem[] = [
  { id: 'explorer', icon: '📁', label: '탐색기',      shortcut: 'Ctrl+Shift+E' },
  { id: 'search',   icon: '🔍', label: '검색',        shortcut: 'Ctrl+Shift+F' },
  { id: 'generate', icon: '✨', label: '컨텐츠 생성',  shortcut: 'Ctrl+Shift+G' },
  { id: 'presets',  icon: '🎨', label: '나만의 프리셋', shortcut: 'Ctrl+Shift+Y' },
  { id: 'market',   icon: '🛒', label: '컨텐츠 마켓',  shortcut: 'Ctrl+Shift+M' },
  { id: 'students', icon: '👨‍🎓', label: '학생 관리',  shortcut: 'Ctrl+Shift+L' },
];

export function ActivityBar() {
  const activePanel = useWorkspace((s) => s.activePanel);
  const togglePanel = useWorkspace((s) => s.togglePanel);

  return (
    <div className="actbar">
      {items.map((it) => (
        <button
          key={it.id}
          className={`act ${activePanel === it.id ? 'active' : ''}`}
          onClick={() => togglePanel(it.id)}
          title={`${it.label} (${it.shortcut})`}
          aria-label={it.label}
          aria-pressed={activePanel === it.id}
        >
          {it.icon}
        </button>
      ))}
      <div className="spacer" />
      <button className="act" title="설정 (Ctrl+,)" aria-label="설정">⚙️</button>
    </div>
  );
}
