import { useMemo, useState } from 'react';
import { useWorkspace } from '../store';
import { useTests } from '../testsStore';
import { mockClasses } from '../data/mockClasses';
import {
  fmtPeriod,
  isoDateOnly,
  presetPeriod,
  sessionsInPeriod,
  studentRowsFor,
  type PeriodPreset,
  type Period,
  type AchievementGrade,
} from '../data/reports';

const presetOptions: { key: PeriodPreset; label: string }[] = [
  { key: 'week', label: '최근 1주' },
  { key: 'month', label: '최근 1개월' },
  { key: 'quarter', label: '최근 3개월' },
  { key: 'semester', label: '2026 1학기' },
  { key: 'custom', label: '직접 지정' },
];

const achClass: Record<AchievementGrade, string> = {
  '우수': 'ach-high',
  '양호': 'ach-mid',
  '보통': 'ach-base',
  '노력 필요': 'ach-low',
  '데이터 부족': 'ach-none',
};

export function ReportGeneration() {
  const sessions = useTests((s) => s.sessions);
  const openTab = useWorkspace((s) => s.openTab);

  const [classId, setClassId] = useState('c2');
  const [preset, setPreset] = useState<PeriodPreset>('month');
  const [customFrom, setCustomFrom] = useState('2026-05-01');
  const [customTo, setCustomTo] = useState('2026-05-29');
  const [generated, setGenerated] = useState(false);

  const period: Period = useMemo(() => {
    if (preset === 'custom') {
      return {
        preset,
        from: `${customFrom}T00:00:00Z`,
        to: `${customTo}T23:59:59Z`,
        label: '직접 지정',
      };
    }
    return presetPeriod(preset);
  }, [preset, customFrom, customTo]);

  const klass = mockClasses.find((c) => c.id === classId);
  const inRange = useMemo(
    () => sessionsInPeriod(sessions, classId, period),
    [sessions, classId, period],
  );
  const rows = useMemo(
    () => studentRowsFor(sessions, classId, period),
    [sessions, classId, period],
  );

  const openPreview = (studentId: string) => {
    openTab({
      id: `report-${classId}-${studentId}-${preset}`,
      title: `${klass?.name ?? ''} · ${rows.find((r) => r.studentId === studentId)?.name ?? ''} 레포트`,
      icon: '🧾',
      kind: 'reportPreview',
      payload: {
        classId,
        studentId,
        periodPreset: preset,
        from: period.from,
        to: period.to,
      },
    });
  };

  return (
    <div className="report-gen-screen">
      <div className="rg-header">
        <div>
          <div className="rg-title">기간별 레포트 생성</div>
          <div className="rg-sub">
            반과 기간을 선택하면 채점된 테스트를 모아 학생별 학습 레포트를 생성합니다.
          </div>
        </div>
      </div>

      <section className="td-card">
        <h3 className="td-card-title">1. 반 선택</h3>
        <div className="rg-class-row">
          {mockClasses.map((c) => (
            <label key={c.id} className={`rg-chip ${classId === c.id ? 'active' : ''}`}>
              <input
                type="radio"
                name="rg-class"
                checked={classId === c.id}
                onChange={() => {
                  setClassId(c.id);
                  setGenerated(false);
                }}
              />
              <span className="rg-chip-name">{c.name}</span>
              <span className="rg-chip-meta">{c.studentCount}명</span>
            </label>
          ))}
        </div>
      </section>

      <section className="td-card">
        <h3 className="td-card-title">2. 기간 선택</h3>
        <div className="rg-period-row">
          {presetOptions.map((p) => (
            <label key={p.key} className={`rg-chip ${preset === p.key ? 'active' : ''}`}>
              <input
                type="radio"
                name="rg-preset"
                checked={preset === p.key}
                onChange={() => {
                  setPreset(p.key);
                  setGenerated(false);
                }}
              />
              <span className="rg-chip-name">{p.label}</span>
            </label>
          ))}
        </div>
        {preset === 'custom' && (
          <div className="rg-custom-row">
            <div className="field">
              <label>시작일</label>
              <input
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
              />
            </div>
            <div className="rg-arrow">→</div>
            <div className="field">
              <label>종료일</label>
              <input
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
              />
            </div>
          </div>
        )}
        <div className="rg-period-summary">
          📅 {fmtPeriod(period)} ({period.label}) · 대상 테스트{' '}
          <b>{inRange.length}건 · 채점 완료</b>
        </div>
      </section>

      <div className="rg-generate-row">
        <button
          className="btn-primary"
          onClick={() => setGenerated(true)}
          disabled={inRange.length === 0}
        >
          🧾 레포트 생성
        </button>
        {inRange.length === 0 && (
          <span className="rg-warn">
            이 기간에 채점 완료된 테스트가 없어 레포트를 만들 수 없습니다.
          </span>
        )}
      </div>

      {generated && inRange.length > 0 && (
        <section className="td-card">
          <div className="td-card-head">
            <h3 className="td-card-title">3. {klass?.name} · 학생별 레포트</h3>
            <span className="td-pill">기간 {fmtPeriod(period)} · {inRange.length}개 테스트 집계</span>
          </div>

          <div className="rg-table-wrap">
            <table className="rg-table">
              <thead>
                <tr>
                  <th style={{ width: 44 }}>#</th>
                  <th style={{ width: 100 }}>학교</th>
                  <th>학생</th>
                  <th style={{ width: 80 }}>응시</th>
                  <th style={{ width: 90 }}>평균</th>
                  <th style={{ width: 90 }}>반평균</th>
                  <th style={{ width: 110 }}>편차</th>
                  <th style={{ width: 110 }}>학습 성취도</th>
                  <th style={{ width: 90 }}></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={r.studentId}>
                    <td className="rs-num">{i + 1}</td>
                    <td><span className="rs-school-chip">{r.school}</span></td>
                    <td className="rs-name">{r.name}</td>
                    <td>{r.testCount}회</td>
                    <td className="td-score">{r.testCount ? `${r.avgScore}점` : '—'}</td>
                    <td className="td-score" style={{ color: 'var(--text-secondary)' }}>
                      {r.testCount ? `${r.classAvg}점` : '—'}
                    </td>
                    <td className={`rg-diff ${r.diffFromClass >= 0 ? 'pos' : 'neg'}`}>
                      {r.testCount ? `${r.diffFromClass >= 0 ? '+' : ''}${r.diffFromClass}` : '—'}
                    </td>
                    <td>
                      <span className={`ach-pill ${achClass[r.achievement]}`}>
                        {r.achievement}
                      </span>
                    </td>
                    <td className="rs-row-actions">
                      <button
                        className="btn-ghost sm"
                        disabled={r.testCount === 0}
                        onClick={() => openPreview(r.studentId)}
                      >
                        레포트
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="rg-help">
            샘플 데모: <b>{klass?.name}</b>의 학생을 클릭하면 영어비서 학습 레포트 미리보기가 열립니다.
            (예: <code>{rows[0]?.name ?? '학생'}</code> · 기간 {isoDateOnly(period.from)} ~ {isoDateOnly(period.to)})
          </div>
        </section>
      )}
    </div>
  );
}
