import { useWorkspace } from '../store';
import { useTests, statusLabel, type TestStatus } from '../testsStore';

const statusClass: Record<TestStatus, string> = {
  draft: 'st-draft',
  printed: 'st-printed',
  collected: 'st-collected',
  graded: 'st-graded',
};

function fmtDate(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function TestManagement() {
  const sessions = useTests((s) => s.sessions);
  const openTab = useWorkspace((s) => s.openTab);

  const counts = sessions.reduce(
    (acc, s) => ({ ...acc, [s.status]: (acc[s.status] ?? 0) + 1 }),
    {} as Record<TestStatus, number>,
  );

  return (
    <div className="test-mgmt-screen">
      <div className="tm-header">
        <div>
          <div className="tm-title">테스트 관리</div>
          <div className="tm-sub">출제 · 인쇄 · 네오펜 응답 수집 · AI 채점 · 레포트 전달까지</div>
        </div>
        <button
          className="btn-primary"
          onClick={() =>
            openTab({
              id: 'test-create',
              title: '새 테스트 만들기',
              icon: '➕',
              kind: 'testCreate',
            })
          }
        >
          ＋ 새 테스트 만들기
        </button>
      </div>

      <div className="tm-stats">
        {(['draft', 'printed', 'collected', 'graded'] as TestStatus[]).map((s) => (
          <div key={s} className={`tm-stat ${statusClass[s]}`}>
            <div className="tm-stat-num">{counts[s] ?? 0}</div>
            <div className="tm-stat-label">{statusLabel[s]}</div>
          </div>
        ))}
      </div>

      <div className="tm-table-wrap">
        <table className="tm-table">
          <thead>
            <tr>
              <th>테스트명</th>
              <th style={{ width: 140 }}>강좌</th>
              <th style={{ width: 200 }}>출제 소스</th>
              <th style={{ width: 80 }}>문항</th>
              <th style={{ width: 110 }}>생성일</th>
              <th style={{ width: 160 }}>상태</th>
              <th style={{ width: 80 }}></th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((s) => (
              <tr key={s.id}>
                <td className="tm-name">{s.name}</td>
                <td>{s.className}</td>
                <td className="tm-source">{s.sourceLabel}</td>
                <td>{s.questions.length}문항</td>
                <td className="tm-date">{fmtDate(s.createdAt)}</td>
                <td>
                  <span className={`tm-status ${statusClass[s.status]}`}>
                    {statusLabel[s.status]}
                  </span>
                </td>
                <td className="tm-row-actions">
                  <button
                    className="btn-ghost sm"
                    onClick={() =>
                      openTab({
                        id: `test-${s.id}`,
                        title: s.name,
                        icon: '📝',
                        kind: 'testDetail',
                        payload: { testId: s.id },
                      })
                    }
                  >
                    열기
                  </button>
                </td>
              </tr>
            ))}
            {sessions.length === 0 && (
              <tr>
                <td colSpan={7} className="tm-empty">
                  아직 생성된 테스트가 없습니다. 우측 상단에서 새로 만들어 보세요.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
