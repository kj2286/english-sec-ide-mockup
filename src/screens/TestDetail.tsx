import { useState } from 'react';
import { useTests, statusLabel, type TestStatus } from '../testsStore';
import { mockClasses } from '../data/mockClasses';
import type { Tab } from '../types';

interface Props {
  tab: Tab;
}

const stepOrder: TestStatus[] = ['draft', 'printed', 'collected', 'graded'];

function statusIndex(s: TestStatus): number {
  return stepOrder.indexOf(s);
}

function fmt(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function TestDetail({ tab }: Props) {
  const testId = (tab.payload?.testId as string | undefined) ?? '';
  const session = useTests((s) => s.sessions.find((x) => x.id === testId));
  const markPrinted = useTests((s) => s.markPrinted);
  const importResponses = useTests((s) => s.importResponses);
  const gradeWithAi = useTests((s) => s.gradeWithAi);
  const sendToReport = useTests((s) => s.sendToReport);

  if (!session) {
    return (
      <div className="placeholder">
        <div className="big">⚠️</div>
        <div>존재하지 않는 테스트입니다.</div>
      </div>
    );
  }

  const klass = mockClasses.find((c) => c.id === session.classId);
  const students = klass?.students ?? [];
  const sIdx = statusIndex(session.status);

  return (
    <div className="test-detail-screen">
      <TestHeader session={session} klass={klass?.name ?? session.className} />
      <StepsBar current={sIdx} />

      <SectionOverview session={session} students={students.length} />

      <SectionPrint
        session={session}
        disabled={sIdx >= 1}
        onPrint={() => markPrinted(session.id)}
      />

      <SectionNeoPen
        session={session}
        students={students.length}
        disabled={sIdx < 1 || sIdx >= 2}
        onImport={() => importResponses(session.id)}
      />

      <SectionGrading
        session={session}
        disabled={sIdx < 2 || sIdx >= 3}
        onGrade={() => gradeWithAi(session.id)}
      />

      {session.status === 'graded' && (
        <SectionResult
          session={session}
          onSend={() => sendToReport(session.id)}
        />
      )}
    </div>
  );
}

function TestHeader({ session, klass }: { session: ReturnType<typeof useTests.getState>['sessions'][number]; klass: string }) {
  return (
    <div className="td-header">
      <div>
        <div className="td-title">{session.name}</div>
        <div className="td-sub">
          {klass} · 출제소스 <code>{session.sourceLabel}</code> · {session.questions.length}문항
        </div>
      </div>
      <span className={`tm-status st-${session.status}`}>{statusLabel[session.status]}</span>
    </div>
  );
}

function StepsBar({ current }: { current: number }) {
  const labels = ['개요', '인쇄', '네오펜 응답 수집', 'AI 채점'];
  const icons = ['📋', '🖨️', '🖊', '🤖'];
  return (
    <div className="td-steps">
      {labels.map((l, i) => (
        <div key={l} className={`td-step ${i <= current ? 'done' : ''} ${i === current ? 'cur' : ''}`}>
          <span className="td-step-ico">{icons[i]}</span>
          <span className="td-step-num">{i + 1}</span>
          <span className="td-step-label">{l}</span>
        </div>
      ))}
    </div>
  );
}

function SectionOverview({ session, students }: { session: ReturnType<typeof useTests.getState>['sessions'][number]; students: number }) {
  return (
    <section className="td-card">
      <h3 className="td-card-title">📋 개요</h3>
      <div className="td-kv-grid">
        <div className="td-kv"><span>강좌</span><b>{session.className}</b></div>
        <div className="td-kv"><span>출제 소스</span><b>{session.sourceLabel}</b></div>
        <div className="td-kv"><span>학생 수</span><b>{students}명</b></div>
        <div className="td-kv"><span>문항 수</span><b>{session.questions.length}문항</b></div>
        <div className="td-kv"><span>생성일</span><b>{fmt(session.createdAt)}</b></div>
        <div className="td-kv"><span>출력</span><b>{fmt(session.printedAt)}</b></div>
        <div className="td-kv"><span>응답 수집</span><b>{fmt(session.collectedAt)}</b></div>
        <div className="td-kv"><span>채점 완료</span><b>{fmt(session.gradedAt)}</b></div>
      </div>
    </section>
  );
}

function SectionPrint({
  session,
  disabled,
  onPrint,
}: {
  session: ReturnType<typeof useTests.getState>['sessions'][number];
  disabled: boolean;
  onPrint: () => void;
}) {
  return (
    <section className="td-card">
      <div className="td-card-head">
        <h3 className="td-card-title">🖨️ 인쇄</h3>
        <span className="td-pill">
          연결 프린터: <b>HP LaserJet Pro M404dn</b> · 대기
        </span>
      </div>
      <p className="td-desc">
        시험지를 인쇄하면 자동으로 <strong>네오펜 도트지</strong> 레이어가 포함되어 출력됩니다.
        학생별 식별 코드가 페이지 좌측 하단에 인쇄되어 응답 회수 시 자동 매칭됩니다.
      </p>
      <div className="td-print-row">
        <div className="td-print-preview">
          <div className="td-print-paper">
            <div className="pp-head">{session.name}</div>
            <div className="pp-meta">{session.className} · {session.questions.length}문항 · 100점</div>
            <div className="pp-line" />
            <div className="pp-q">1. 다음 글의 주제로 가장 적절한 것은?</div>
            <div className="pp-q">2. 빈칸에 들어갈 말로 옳은 것은?</div>
            <div className="pp-q">3. 글의 흐름상 어색한 문장은?</div>
            <div className="pp-dot">···</div>
            <div className="pp-foot">[NCODE: 3.27.{session.id}]</div>
          </div>
        </div>
        <div className="td-print-actions">
          <button className="btn-primary" disabled={disabled} onClick={onPrint}>
            🖨 프린터로 출력하기
          </button>
          <button className="btn-ghost sm" disabled={disabled}>PDF로 저장</button>
          <button className="btn-ghost sm" disabled={disabled}>인쇄 매수 설정</button>
          <div className="td-meta-line">학생 수 만큼 자동 인쇄 · 부수 15</div>
        </div>
      </div>
    </section>
  );
}

function SectionNeoPen({
  session,
  students,
  disabled,
  onImport,
}: {
  session: ReturnType<typeof useTests.getState>['sessions'][number];
  students: number;
  disabled: boolean;
  onImport: () => void;
}) {
  const [connected, setConnected] = useState(true);
  const collected = session.responses.length;
  const percent = students > 0 ? Math.round((collected / students) * 100) : 0;

  return (
    <section className="td-card">
      <div className="td-card-head">
        <h3 className="td-card-title">🖊 네오펜 응답 수집</h3>
        <span className={`td-pen-pill ${connected ? 'on' : 'off'}`}>
          <span className="pen-dot" />
          {connected ? 'Neo smartpen M1+ 연결됨' : '연결 끊김'}
        </span>
      </div>

      <div className="td-pen-row">
        <div className="td-pen-device">
          <div className="pen-illust">
            <div className="pen-body" />
            <div className="pen-tip" />
            <div className="pen-led" />
          </div>
          <div className="pen-info">
            <div className="pen-name">Neo smartpen <b>M1+</b></div>
            <div className="pen-meta">SN. NSP-2024-0317</div>
            <div className="pen-meta">배터리 <b>84%</b> · 저장 응답 <b>{students}건</b></div>
            <div className="pen-actions">
              <button className="btn-ghost sm" onClick={() => setConnected((v) => !v)}>
                {connected ? '연결 해제' : '페어링'}
              </button>
              <button className="btn-ghost sm">디바이스 정보</button>
            </div>
          </div>
        </div>

        <div className="td-pen-import">
          <div className="td-pen-progress">
            <div className="pen-prog-head">
              <span>응답 회수 진행률</span>
              <span><b>{collected}</b> / {students}명</span>
            </div>
            <div className="pen-prog-bar">
              <div className="pen-prog-fill" style={{ width: `${percent}%` }} />
            </div>
            <div className="pen-prog-foot">{percent}%</div>
          </div>

          <button className="btn-primary" disabled={disabled} onClick={onImport}>
            🖊 네오펜에서 응답 데이터 가져오기
          </button>
          <div className="td-meta-line">
            펜에 저장된 필기 데이터를 자동으로 학생별 답안지에 매칭합니다.
          </div>
        </div>
      </div>

      {collected > 0 && (
        <div className="td-pen-strokes">
          <div className="strokes-label">최근 회수된 응답 (샘플 필기 미리보기)</div>
          <div className="strokes-grid">
            {session.responses.slice(0, 6).map((r) => (
              <div key={r.studentId} className="stroke-card">
                <div className="stroke-head">{r.studentId}</div>
                <svg viewBox="0 0 80 30" className="stroke-svg">
                  <path d={`M 4 ${10 + (r.studentId.length % 8)} q 10 -8 18 0 t 18 0 t 18 0 t 18 0`} />
                </svg>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function SectionGrading({
  session,
  disabled,
  onGrade,
}: {
  session: ReturnType<typeof useTests.getState>['sessions'][number];
  disabled: boolean;
  onGrade: () => void;
}) {
  return (
    <section className="td-card">
      <div className="td-card-head">
        <h3 className="td-card-title">🤖 AI 채점</h3>
        <span className="td-pill">엔진: Claude · 한국어 영어 시험 채점 모드</span>
      </div>
      <p className="td-desc">
        객관식은 자동 채점 + 서술형은 AI가 문맥·표현·문법을 종합해 부분점수와 피드백을 생성합니다.
      </p>
      <div className="td-grade-row">
        <ul className="td-grade-checklist">
          <li>✔ 정답키 자동 검증 (객관식)</li>
          <li>✔ 서술형 핵심 표현 추출 + 부분점수</li>
          <li>✔ 학생별 오개념·약점 코멘트</li>
          <li>✔ 학급 평균 / 분포 자동 산출</li>
        </ul>
        <div className="td-grade-actions">
          <button className="btn-primary" disabled={disabled} onClick={onGrade}>
            🤖 AI 채점 시작
          </button>
          <div className="td-meta-line">
            대상 응답 {session.responses.length}건 · {session.questions.length}문항 · 평균 소요 1~2분
          </div>
        </div>
      </div>
    </section>
  );
}

function SectionResult({
  session,
  onSend,
}: {
  session: ReturnType<typeof useTests.getState>['sessions'][number];
  onSend: () => void;
}) {
  const scores = session.scores;
  const max = session.questions.reduce((a, q) => a + q.point, 0);
  const avg = scores.length
    ? Math.round((scores.reduce((a, s) => a + s.totalScore, 0) / scores.length) * 10) / 10
    : 0;
  const top = scores.reduce((a, s) => Math.max(a, s.totalScore), 0);
  const low = scores.reduce((a, s) => Math.min(a, s.totalScore), max);
  const bands = [0, 60, 70, 80, 90, 100];
  const dist = bands.slice(0, -1).map((b, i) => ({
    label: `${b}~${bands[i + 1] - 1}`,
    count: scores.filter((s) => s.totalScore >= b && s.totalScore < bands[i + 1]).length,
  }));
  const distMax = Math.max(1, ...dist.map((d) => d.count));

  return (
    <section className="td-card">
      <div className="td-card-head">
        <h3 className="td-card-title">📊 채점 결과</h3>
        <button
          className="btn-primary"
          onClick={onSend}
          disabled={!!session.sentToReportAt}
        >
          {session.sentToReportAt ? '✓ 레포트로 전달됨' : '→ 기간별 레포트로 보내기'}
        </button>
      </div>

      <div className="td-stats-grid">
        <div className="td-stat-card"><span>평균</span><b>{avg}점</b></div>
        <div className="td-stat-card"><span>최고</span><b>{top}점</b></div>
        <div className="td-stat-card"><span>최저</span><b>{low}점</b></div>
        <div className="td-stat-card"><span>응시 인원</span><b>{scores.length}명</b></div>
      </div>

      <div className="td-dist">
        <div className="dist-title">점수 분포</div>
        <div className="dist-bars">
          {dist.map((d) => (
            <div key={d.label} className="dist-col">
              <div className="dist-bar" style={{ height: `${(d.count / distMax) * 100}%` }}>
                <span className="dist-num">{d.count}</span>
              </div>
              <div className="dist-label">{d.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="td-scores-wrap">
        <table className="td-scores">
          <thead>
            <tr>
              <th style={{ width: 48 }}>#</th>
              <th style={{ width: 100 }}>학교</th>
              <th>이름</th>
              <th style={{ width: 90 }}>점수</th>
              <th>오답</th>
            </tr>
          </thead>
          <tbody>
            {scores.map((s, i) => {
              const wrong = Object.entries(s.perQuestion)
                .filter(([, v]) => !v.correct)
                .map(([k]) => k)
                .join(', ');
              return (
                <tr key={s.studentId}>
                  <td className="rs-num">{i + 1}</td>
                  <td><span className="rs-school-chip">{s.school}</span></td>
                  <td className="rs-name">{s.studentName}</td>
                  <td className={`td-score ${s.totalScore >= 80 ? 'high' : s.totalScore >= 60 ? 'mid' : 'low'}`}>
                    {s.totalScore} / {s.maxScore}
                  </td>
                  <td className="td-wrong">{wrong || '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
