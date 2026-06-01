import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Command } from 'cmdk';
import { useWorkspace } from '../store';
import type { PanelId, Tab } from '../types';
import type { InspectorTab } from '../store';

interface Cmd {
  id: string;
  group: string;
  label: string;
  shortcut?: string;
  run: (api: WorkspaceApi) => void;
}

interface WorkspaceApi {
  setActivePanel: (id: PanelId | null) => void;
  openTab: (tab: Tab) => void;
  toggleInspector: () => void;
  setInspectorTab: (tab: InspectorTab) => void;
}

const commands: Cmd[] = [
  { id: 'open-explorer', group: '이동', label: '탐색기 열기',           shortcut: 'Ctrl+Shift+E',
    run: (a) => a.setActivePanel('explorer') },
  { id: 'open-search',   group: '이동', label: '검색 열기',             shortcut: 'Ctrl+Shift+F',
    run: (a) => a.setActivePanel('search') },
  { id: 'open-generate', group: '이동', label: '컨텐츠 생성 패널 열기',   shortcut: 'Ctrl+Shift+G',
    run: (a) => a.setActivePanel('generate') },
  { id: 'toggle-inspector', group: '이동', label: 'Inspector 토글',         shortcut: 'Ctrl+Shift+I',
    run: (a) => a.toggleInspector() },
  { id: 'open-validation', group: '이동', label: 'Inspector → Validation',
    run: (a) => a.setInspectorTab('validation') },
  { id: 'open-ai-chat',    group: '이동', label: 'Inspector → AI Chat',
    run: (a) => a.setInspectorTab('ai') },

  { id: 'gen-mock',  group: '컨텐츠 생성', label: '① 동형모의고사 생성하기',
    run: (a) => a.openTab({ id: 'wiz-mock',  title: '새 동형모의고사 — 마법사', icon: 'auto_awesome', kind: 'wizard' }) },
  { id: 'gen-pa',    group: '컨텐츠 생성', label: '② 지문분석지 생성하기',
    run: (a) => a.openTab({ id: 'wiz-pa',    title: '새 지문분석지 — 마법사',  icon: 'auto_awesome', kind: 'wizard' }) },
  { id: 'gen-wb',    group: '컨텐츠 생성', label: '③ 워크북 / 주간지 생성하기',
    run: (a) => a.openTab({ id: 'wiz-wb',    title: '새 워크북 — 마법사',      icon: 'auto_awesome', kind: 'wizard' }) },
  { id: 'gen-vocab', group: '컨텐츠 생성', label: '④ 어휘 컨텐츠 생성하기',
    run: (a) => a.openTab({ id: 'wiz-vocab', title: '새 어휘 컨텐츠 — 마법사', icon: 'auto_awesome', kind: 'wizard' }) },
  { id: 'gen-mini',  group: '컨텐츠 생성', label: '⑤ 미니북 생성하기',
    run: (a) => a.openTab({ id: 'wiz-mini',  title: '새 미니북 — 마법사',      icon: 'auto_awesome', kind: 'wizard' }) },

  { id: 'validate', group: '실행', label: 'Validation 다시 실행 (현재 탭)',
    run: () => alert('mock: Validation 재실행 (PoC)') },
  { id: 'export-hwpx', group: '내보내기', label: 'HWPX로 내보내기',
    run: () => alert('mock: hwpx export 큐 진입 (PoC)') },
  { id: 'export-pdf',  group: '내보내기', label: 'PDF로 내보내기',
    run: () => alert('mock: pdf export 큐 진입 (PoC)') },
];

export function CommandPalette() {
  const open = useWorkspace((s) => s.commandPaletteOpen);
  const setOpen = useWorkspace((s) => s.setCommandPaletteOpen);
  const setActivePanel = useWorkspace((s) => s.setActivePanel);
  const openTab = useWorkspace((s) => s.openTab);
  const toggleInspector = useWorkspace((s) => s.toggleInspector);
  const setInspectorTab = useWorkspace((s) => s.setInspectorTab);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  const api: WorkspaceApi = { setActivePanel, openTab, toggleInspector, setInspectorTab };
  const grouped = commands.reduce<Record<string, Cmd[]>>((acc, c) => {
    (acc[c.group] ??= []).push(c);
    return acc;
  }, {});

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="cmdk-backdrop"
          onClick={() => setOpen(false)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <motion.div
            className="cmdk-shell"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.94, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -6 }}
            transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] as const }}
          >
            <Command label="명령 팔레트">
              <Command.Input placeholder="명령을 입력하거나 검색하세요…" autoFocus />
              <Command.List>
                <Command.Empty>일치하는 명령이 없습니다.</Command.Empty>
                {Object.entries(grouped).map(([group, list]) => (
                  <Command.Group key={group} heading={group}>
                    {list.map((c) => (
                      <Command.Item
                        key={c.id}
                        value={`${c.group} ${c.label}`}
                        onSelect={() => { c.run(api); setOpen(false); }}
                      >
                        <span>{c.label}</span>
                        {c.shortcut && <span className="cmdk-shortcut">{c.shortcut}</span>}
                      </Command.Item>
                    ))}
                  </Command.Group>
                ))}
              </Command.List>
            </Command>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
