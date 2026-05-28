import { useWorkspace } from '../store';
import { mockProjects } from '../data/mockProjects';

export function TitleBar() {
  const currentProjectId = useWorkspace((s) => s.currentProjectId);
  const project = mockProjects.find((p) => p.id === currentProjectId);

  return (
    <div className="titlebar">
      <div className="brand">
        <span className="brand-mark" />
        <span>영어비서{project ? ` — ${project.name}` : ''}</span>
      </div>
      <nav className="menu" aria-label="메뉴">
        <button>파일</button>
        <button>편집</button>
        <button>보기</button>
        <button>컨텐츠</button>
        <button>실행</button>
        <button>도움말</button>
      </nav>
      <div className="right">
        <span>🇰🇷 한국어</span>
        <span className="point-chip">PT 12,400</span>
        <span>황성진 ⌄</span>
      </div>
    </div>
  );
}
