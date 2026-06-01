import { motion } from 'framer-motion';
import { useWorkspace } from '../store';
import type { PanelId } from '../types';

interface ActItem {
  id: PanelId;
  icon: string;            // Material Symbols Rounded ligature
  label: string;
  shortcut: string;
}

const items: ActItem[] = [
  { id: 'explorer', icon: 'folder_open',       label: '탐색기',        shortcut: 'Ctrl+Shift+E' },
  { id: 'search',   icon: 'search',            label: '검색',          shortcut: 'Ctrl+Shift+F' },
  { id: 'generate', icon: 'auto_awesome',      label: '컨텐츠 생성',    shortcut: 'Ctrl+Shift+G' },
  { id: 'presets',  icon: 'palette',           label: '나만의 프리셋',   shortcut: 'Ctrl+Shift+Y' },
  { id: 'market',   icon: 'storefront',        label: '컨텐츠 마켓',    shortcut: 'Ctrl+Shift+M' },
  { id: 'students', icon: 'groups',            label: '학생 관리',      shortcut: 'Ctrl+Shift+L' },
];

export function ActivityBar() {
  const activePanel = useWorkspace((s) => s.activePanel);
  const togglePanel = useWorkspace((s) => s.togglePanel);

  return (
    <motion.div
      className="actbar"
      initial={{ x: -8, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] as const }}
    >
      {items.map((it, i) => {
        const active = activePanel === it.id;
        return (
          <motion.button
            key={it.id}
            className={`act ${active ? 'active' : ''}`}
            onClick={() => togglePanel(it.id)}
            title={`${it.label} (${it.shortcut})`}
            aria-label={it.label}
            aria-pressed={active}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.05 + i * 0.04, duration: 0.28, ease: [0.32, 0.72, 0, 1] as const }}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
          >
            <span className={`mi size-24${active ? ' fill' : ''}`}>{it.icon}</span>
          </motion.button>
        );
      })}
      <div className="spacer" />
      <motion.button
        className="act"
        title="설정 (Ctrl+,)"
        aria-label="설정"
        whileHover={{ scale: 1.06, rotate: 30 }}
        whileTap={{ scale: 0.94 }}
        transition={{ duration: 0.28 }}
      >
        <span className="mi size-24">settings</span>
      </motion.button>
    </motion.div>
  );
}
