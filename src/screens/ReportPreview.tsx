import { useTests } from '../testsStore';
import { buildFullReport, isoDateOnly, type AchievementGrade } from '../data/reports';
import type { Tab } from '../types';

interface Props {
  tab: Tab;
}

const achStyle: Record<AchievementGrade, { color: string; label: string }> = {
  '우수':       { color: '#2e8b57', label: 'A · 우수' },
  '양호':       { color: '#1f6feb', label: 'B · 양호' },
  '보통':       { color: '#b8860b', label: 'C · 보통' },
  '노력 필요':  { color: '#c0392b', label: 'D · 노력 필요' },
  '데이터 부족': { color: '#777',     label: '— · 데이터 부족' },
};

export function ReportPreview({ tab }: Props) {
  const sessions = useTests((s) => s.sessions);
  const classId = (tab.payload?.classId as string | undefined) ?? '';
  const studentId = (tab.payload?.studentId as string | undefined) ?? '';
  const from = (tab.payload?.from as string | undefined) ?? '';
  const to = (tab.payload?.to as string | undefined) ?? '';
  const presetLabel = (tab.payload?.periodPreset as string | undefined) ?? '';

  const report = buildFullReport(
    sessions,
    classId,
    studentId,
    { preset: 'custom', from, to, label: presetLabel },
  );

  if (!report) {
    return (
      <div className="placeholder">
        <div className="big">⚠️</div>
        <div>레포트를 생성할 수 없습니다.</div>
      </div>
    );
  }

  const achStyleEntry = achStyle[report.achievement];
  const maxChartScore = 100;

  return (
    <div className="report-preview-screen">
      <div className="rpv-toolbar">
        <span className="rpv-meta">발행일 {isoDateOnly(report.issuedAt)}</span>
        <div className="rpv-actions">
          <button className="btn-ghost sm">📨 학부모 발송</button>
          <button className="btn-ghost sm">⬇ PDF 저장</button>
          <button className="btn-primary" style={{ padding: '6px 14px' }}>🖨 인쇄</button>
        </div>
      </div>

      <div className="rpv-paper">
        <header className="rpv-header">
          <div className="rpv-brand">
            <span className="rpv-brand-mark" />
            <div>
              <div className="rpv-brand-name">영어비서</div>
              <div className="rpv-brand-sub">English Secretary · 기간별 학습 레포트</div>
            </div>
          </div>
          <div className="rpv-issue">
            <div>레포트 번호 <b>RP-{report.classId.toUpperCase()}-{report.studentId.toUpperCase()}-{isoDateOnly(report.issuedAt).replace(/-/g, '')}</b></div>
            <div>발행일 <b>{isoDateOnly(report.issuedAt)}</b></div>
          </div>
        </header>

        <h1 className="rpv-h1">기간별 학습 레포트</h1>

        <section className="rpv-info-grid">
          <div className="rpv-kv">
            <span>반 이름</span>
            <b>{report.className}</b>
            <em>{report.classLevel}</em>
          </div>
          <div className="rpv-kv">
            <span>학생 이름</span>
            <b>{report.studentName}</b>
            <em>{report.studentSchool}</em>
          </div>
          <div className="rpv-kv">
            <span>기간</span>
            <b>{isoDateOnly(report.period.from)} ~ {isoDateOnly(report.period.to)}</b>
            <em>총 {report.testCount}회 응시</em>
          </div>
          <div className="rpv-kv">
            <span>학습 성취도</span>
            <b style={{ color: achStyleEntry.color }}>{achStyleEntry.label}</b>
            <em>{report.achievement === '데이터 부족' ? '추가 응시 필요' : '기간 평균 기반'}</em>
          </div>
        </section>

        <section className="rpv-scores">
          <div className="rpv-score-card primary">
            <div className="rpv-score-label">평균 점수</div>
            <div className="rpv-score-num">{report.avgScore}<small>점</small></div>
            <div className="rpv-score-foot">{report.studentName} 학생의 기간 평균</div>
          </div>
          <div className="rpv-score-card">
            <div className="rpv-score-label">반 평균</div>
            <div className="rpv-score-num">{report.classAvg}<small>점</small></div>
            <div className="rpv-score-foot">{report.className} 동일 기간 평균</div>
          </div>
          <div className={`rpv-score-card diff ${report.diffFromClass >= 0 ? 'pos' : 'neg'}`}>
            <div className="rpv-score-label">반평균 대비</div>
            <div className="rpv-score-num">
              {report.diffFromClass >= 0 ? '+' : ''}{report.diffFromClass}
              <small>점</small>
            </div>
            <div className="rpv-score-foot">
              {report.diffFromClass >= 0 ? '평균 상회' : '평균 미달'}
            </div>
          </div>
        </section>

        <section className="rpv-section">
          <h2 className="rpv-h2">📈 기간 내 테스트 추이</h2>
          <div className="rpv-chart">
            {report.perTest.map((t) => {
              const sh = (t.studentScore / maxChartScore) * 100;
              const ch = (t.classAvg / maxChartScore) * 100;
              return (
                <div key={t.sessionId} className="rpv-bar-col">
                  <div className="rpv-bar-stack">
                    <div className="rpv-bar mine" style={{ height: `${sh}%` }} title={`내 점수 ${t.studentScore}`}>
                      <span>{t.studentScore}</span>
                    </div>
                    <div className="rpv-bar avg" style={{ height: `${ch}%` }} title={`반평균 ${t.classAvg}`}>
                      <span>{t.classAvg}</span>
                    </div>
                  </div>
                  <div className="rpv-bar-label">{isoDateOnly(t.date).slice(5)}</div>
                  <div className="rpv-bar-name">{t.sessionName}</div>
                </div>
              );
            })}
          </div>
          <div className="rpv-legend">
            <span><i className="lg mine" /> {report.studentName} 점수</span>
            <span><i className="lg avg" /> {report.className} 반평균</span>
          </div>
        </section>

        <section className="rpv-section">
          <h2 className="rpv-h2">📋 테스트별 상세</h2>
          <table className="rpv-table">
            <thead>
              <tr>
                <th>일자</th>
                <th>테스트</th>
                <th style={{ width: 90 }}>내 점수</th>
                <th style={{ width: 90 }}>반평균</th>
                <th style={{ width: 90 }}>편차</th>
              </tr>
            </thead>
            <tbody>
              {report.perTest.map((t) => {
                const diff = Math.round((t.studentScore - t.classAvg) * 10) / 10;
                return (
                  <tr key={t.sessionId}>
                    <td className="rpv-td-date">{isoDateOnly(t.date)}</td>
                    <td>{t.sessionName}</td>
                    <td className="rpv-td-num"><b>{t.studentScore}</b>/{t.maxScore}</td>
                    <td className="rpv-td-num">{t.classAvg}</td>
                    <td className={`rpv-td-num ${diff >= 0 ? 'pos' : 'neg'}`}>
                      {diff >= 0 ? '+' : ''}{diff}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        <section className="rpv-twocol">
          <div className="rpv-feedback strengths">
            <h2 className="rpv-h2">✅ 강점</h2>
            <ul>{report.strengths.map((s, i) => <li key={i}>{s}</li>)}</ul>
          </div>
          <div className="rpv-feedback weaknesses">
            <h2 className="rpv-h2">⚠ 보완 영역</h2>
            <ul>{report.weaknesses.map((s, i) => <li key={i}>{s}</li>)}</ul>
          </div>
        </section>

        <section className="rpv-section rpv-teacher">
          <h2 className="rpv-h2">💬 담당 강사 의견</h2>
          <div className="rpv-teacher-box">
            <p>{report.teacherComment}</p>
            <div className="rpv-signature">
              <div>담당 강사 <b>김영어</b> 원장</div>
              <div>영어비서 학원 · {isoDateOnly(report.issuedAt)}</div>
            </div>
          </div>
        </section>

        <footer className="rpv-footer">
          이 레포트는 영어비서 IDE에서 자동 생성되었습니다.
          본 데이터는 {report.period.label} 기간({isoDateOnly(report.period.from)} ~ {isoDateOnly(report.period.to)})
          내 채점 완료된 {report.testCount}건의 테스트를 기반으로 합니다.
        </footer>
      </div>
    </div>
  );
}
