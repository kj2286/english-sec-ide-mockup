import { motion } from 'framer-motion';
import { useWorkspace } from '../store';
import { mockProjects } from '../data/mockProjects';

export function TitleBar() {
  const currentProjectId = useWorkspace((s) => s.currentProjectId);
  const project = mockProjects.find((p) => p.id === currentProjectId);

  return (
    <motion.div
      className="titlebar"
      initial={{ y: -8, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] as const }}
    >
      <div className="brand">
        <span className="brand-mark" />
        <span>영어비서{project ? ` — ${project.name}` : ''}</span>
      </div>
      <nav className="menu" aria-label="메뉴">
        {['파일', '편집', '보기', '컨텐츠', '실행', '도움말'].map((label) => (
          <button key={label}>{label}</button>
        ))}
      </nav>
      <div className="right">
        <span>
          <span className="mi size-18">language</span>
          한국어
        </span>
        <span className="point-chip">
          <span className="mi size-16 fill" style={{ color: 'var(--accent)' }}>diamond</span>
          PT 12,400
        </span>
        <span>
          <span className="mi size-20 fill">account_circle</span>
          황성진
          <span className="mi size-18">expand_more</span>
        </span>
      </div>
    </motion.div>
  );
}
