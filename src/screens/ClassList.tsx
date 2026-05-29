import { mockClasses } from '../data/mockClasses';
import { useWorkspace } from '../store';

export function ClassList() {
  const openTab = useWorkspace((s) => s.openTab);

  return (
    <div className="class-list-screen">
      <div className="cls-header">
        <div className="cls-title">나의 강좌</div>
        <div className="cls-sub">강좌를 선택하면 학생 명단을 확인할 수 있습니다.</div>
      </div>

      <div className="cls-grid">
        {mockClasses.map((c) => (
          <button
            key={c.id}
            className="cls-card"
            onClick={() =>
              openTab({
                id: `roster-${c.id}`,
                title: `${c.name} · 학생명단`,
                icon: '🧑‍🎓',
                kind: 'roster',
                payload: { classId: c.id },
              })
            }
          >
            <div className="cls-card-top">
              <span className="cls-ico">📚</span>
              <span className="cls-count">{c.studentCount}명</span>
            </div>
            <div className="cls-card-name">{c.name}</div>
            <div className="cls-card-level">{c.level}</div>
            <div className="cls-card-schedule">🕒 {c.schedule}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
