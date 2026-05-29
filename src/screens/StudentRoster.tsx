import { findClass } from '../data/mockClasses';
import type { Tab } from '../types';

interface Props {
  tab: Tab;
}

export function StudentRoster({ tab }: Props) {
  const classId = (tab.payload?.classId as string | undefined) ?? '';
  const klass = findClass(classId);

  if (!klass) {
    return (
      <div className="placeholder">
        <div className="big">⚠️</div>
        <div>존재하지 않는 강좌입니다.</div>
      </div>
    );
  }

  return (
    <div className="roster-screen">
      <div className="rs-header">
        <div>
          <div className="rs-title">{klass.name}</div>
          <div className="rs-sub">
            {klass.level} · {klass.schedule} · 총 {klass.studentCount}명
          </div>
        </div>
        <div className="rs-actions">
          <button className="btn-ghost sm">＋ 학생 추가</button>
          <button className="btn-ghost sm">⇩ 명단 내보내기</button>
        </div>
      </div>

      <div className="rs-table-wrap">
        <table className="rs-table">
          <thead>
            <tr>
              <th style={{ width: 48 }}>#</th>
              <th style={{ width: 200 }}>학교</th>
              <th>학생 이름</th>
              <th style={{ width: 180 }}>연락처</th>
              <th style={{ width: 100 }}></th>
            </tr>
          </thead>
          <tbody>
            {klass.students.map((s, i) => (
              <tr key={s.id}>
                <td className="rs-num">{i + 1}</td>
                <td>
                  <span className="rs-school-chip">{s.school}</span>
                </td>
                <td className="rs-name">{s.name}</td>
                <td className="rs-contact">{s.contact}</td>
                <td className="rs-row-actions">
                  <button className="btn-ghost sm">상세</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
