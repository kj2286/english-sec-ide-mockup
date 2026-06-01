import { AnimatePresence, MotionConfig } from 'framer-motion';
import { useHotkeys } from 'react-hotkeys-hook';
import { useWorkspace } from '../store';
import { TitleBar } from './TitleBar';
import { ActivityBar } from './ActivityBar';
import { SideBar } from './SideBar';
import { EditorArea } from './EditorArea';
import { StatusBar } from './StatusBar';
import { CommandPalette } from './CommandPalette';
import { Inspector } from './Inspector';

export function AppShell() {
  const togglePalette = useWorkspace((s) => s.toggleCommandPalette);
  const togglePanel = useWorkspace((s) => s.togglePanel);
  const toggleInspector = useWorkspace((s) => s.toggleInspector);
  const activePanel = useWorkspace((s) => s.activePanel);
  const inspectorOpen = useWorkspace((s) => s.inspectorOpen);

  useHotkeys('mod+shift+p', (e) => { e.preventDefault(); togglePalette(); }, []);
  useHotkeys('mod+shift+e', (e) => { e.preventDefault(); togglePanel('explorer'); }, []);
  useHotkeys('mod+shift+f', (e) => { e.preventDefault(); togglePanel('search'); }, []);
  useHotkeys('mod+shift+g', (e) => { e.preventDefault(); togglePanel('generate'); }, []);
  useHotkeys('mod+shift+y', (e) => { e.preventDefault(); togglePanel('presets'); }, []);
  useHotkeys('mod+shift+m', (e) => { e.preventDefault(); togglePanel('market'); }, []);
  useHotkeys('mod+shift+l', (e) => { e.preventDefault(); togglePanel('students'); }, []);
  useHotkeys('mod+shift+i', (e) => { e.preventDefault(); toggleInspector(); }, []);

  return (
    <MotionConfig
      transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] as const }}
      reducedMotion="user"
    >
      <div className="app">
        <TitleBar />
        <div className="body">
          <ActivityBar />
          <AnimatePresence initial={false}>
            {activePanel && <SideBar key="sidebar" />}
          </AnimatePresence>
          <EditorArea />
          <AnimatePresence initial={false}>
            {inspectorOpen && <Inspector key="inspector" />}
          </AnimatePresence>
        </div>
        <StatusBar />
        <CommandPalette />
      </div>
    </MotionConfig>
  );
}
