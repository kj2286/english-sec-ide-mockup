import { create } from 'zustand';
import type { PanelId, Tab } from './types';
import { mockProjects } from './data/mockProjects';

export type InspectorTab = 'props' | 'ai' | 'validation' | 'preset' | 'outline';

interface WorkspaceState {
  activePanel: PanelId | null;
  tabs: Tab[];
  activeTabId: string | null;
  commandPaletteOpen: boolean;
  currentProjectId: string | null;
  inspectorOpen: boolean;
  inspectorTab: InspectorTab;

  setActivePanel: (id: PanelId | null) => void;
  togglePanel: (id: PanelId) => void;
  openTab: (tab: Tab) => void;
  closeTab: (id: string) => void;
  setActiveTab: (id: string) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  toggleCommandPalette: () => void;
  setCurrentProject: (id: string) => void;
  toggleInspector: () => void;
  setInspectorTab: (tab: InspectorTab) => void;
}

const welcomeTab: Tab = {
  id: 'welcome',
  title: '시작',
  icon: '✨',
  kind: 'welcome',
};

export const useWorkspace = create<WorkspaceState>((set, get) => ({
  activePanel: null,
  tabs: [welcomeTab],
  activeTabId: 'welcome',
  commandPaletteOpen: false,
  currentProjectId: mockProjects[0]?.id ?? null,
  inspectorOpen: false,
  inspectorTab: 'validation',

  setActivePanel: (id) => set({ activePanel: id }),

  togglePanel: (id) =>
    set((s) => ({ activePanel: s.activePanel === id ? null : id })),

  openTab: (tab) => {
    const { tabs } = get();
    if (tabs.some((t) => t.id === tab.id)) {
      set({ activeTabId: tab.id });
    } else {
      set({ tabs: [...tabs, tab], activeTabId: tab.id });
    }
  },

  closeTab: (id) => {
    const { tabs, activeTabId } = get();
    const next = tabs.filter((t) => t.id !== id);
    set({
      tabs: next,
      activeTabId:
        activeTabId === id ? (next[next.length - 1]?.id ?? null) : activeTabId,
    });
  },

  setActiveTab: (id) => set({ activeTabId: id }),

  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
  toggleCommandPalette: () =>
    set((s) => ({ commandPaletteOpen: !s.commandPaletteOpen })),

  setCurrentProject: (id) => set({ currentProjectId: id }),

  toggleInspector: () => set((s) => ({ inspectorOpen: !s.inspectorOpen })),
  setInspectorTab: (tab) => set({ inspectorTab: tab, inspectorOpen: true }),
}));
