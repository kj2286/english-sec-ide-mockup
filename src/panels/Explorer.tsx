import { useState } from 'react';
import { useWorkspace } from '../store';
import { mockProjects } from '../data/mockProjects';
import type { ContentNode } from '../types';

// Material icon mapping for content kinds
const KIND_ICON: Record<string, string> = {
  folder: 'folder',
  folderOpen: 'folder_open',
  mockExam: 'edit_note',
  passageAnalysis: 'description',
  workbook: 'menu_book',
  vocabulary: 'abc',
  miniBook: 'auto_stories',
};

function nodeIcon(n: ContentNode, open: boolean): string {
  if (n.kind === 'folder') return open ? KIND_ICON.folderOpen : KIND_ICON.folder;
  return KIND_ICON[n.kind] ?? 'description';
}

export function Explorer() {
  const openTab = useWorkspace((s) => s.openTab);
  const setCurrentProject = useWorkspace((s) => s.setCurrentProject);
  const currentProjectId = useWorkspace((s) => s.currentProjectId);
  const [expanded, setExpanded] = useState<Set<string>>(
    () => new Set(mockProjects.map((p) => p.id))
  );

  const toggle = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleOpen = (n: ContentNode) => {
    if (n.kind === 'folder') {
      toggle(n.id);
      return;
    }
    openTab({
      id: `c:${n.id}`,
      title: n.name,
      icon: KIND_ICON[n.kind] ?? 'description',
      kind: 'content',
      payload: { contentId: n.id, kind: n.kind },
    });
  };

  return (
    <>
      <div className="sb-header">
        <span>탐색기</span>
        <button
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-secondary)',
            padding: '4px 8px',
            borderRadius: 999,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
          }}
          title="새 프로젝트"
          aria-label="새 프로젝트"
        >
          <span className="mi size-18">add</span>
        </button>
      </div>

      <div className="sb-section">
        <div className="sb-section-header">
          <span className="caret">▼</span>워크스페이스 — 황성진
        </div>
        <div className="sb-body">
          {mockProjects.map((p) => {
            const open = expanded.has(p.id);
            return (
              <div key={p.id}>
                <div
                  className={`tree-row l1 ${currentProjectId === p.id ? 'selected' : ''}`}
                  onClick={() => { toggle(p.id); setCurrentProject(p.id); }}
                >
                  <span className="mi size-18 ico">{open ? 'folder_open' : 'folder'}</span>
                  <span>{p.name}</span>
                </div>

                {open &&
                  p.tree.map((n) => (
                    <TreeNode key={n.id} node={n} depth={2} expanded={expanded}
                      onToggle={toggle} onOpen={handleOpen} />
                  ))}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

function TreeNode({
  node, depth, expanded, onToggle, onOpen,
}: {
  node: ContentNode;
  depth: number;
  expanded: Set<string>;
  onToggle: (id: string) => void;
  onOpen: (n: ContentNode) => void;
}) {
  const isOpen = expanded.has(node.id);
  return (
    <>
      <div
        className={`tree-row l${depth}`}
        onClick={() => onOpen(node)}
        onDoubleClick={(e) => { e.stopPropagation(); onOpen(node); }}
        title={node.name}
      >
        <span className="mi size-18 ico">{nodeIcon(node, isOpen)}</span>
        <span>{node.name}</span>
      </div>
      {node.kind === 'folder' && isOpen && node.children?.map((c) => (
        <TreeNode key={c.id} node={c} depth={depth + 1}
          expanded={expanded} onToggle={onToggle} onOpen={onOpen} />
      ))}
    </>
  );
}
