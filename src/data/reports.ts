import type { TestSession } from '../testsStore';
import { mockClasses, type Student } from './mockClasses';

export type PeriodPreset = 'week' | 'month' | 'quarter' | 'semester' | 'custom';

export interface Period {
  preset: PeriodPreset;
  from: string;
  to: string;
  label: string;
}

export interface StudentReportRow {
  studentId: string;
  name: string;
  school: string;
  testCount: number;
  avgScore: number;
  classAvg: number;
  diffFromClass: number;
  achievement: AchievementGrade;
}

export type AchievementGrade = '우수' | '양호' | '보통' | '노력 필요' | '데이터 부족';

export function todayIso(): string {
  return new Date('2026-05-29').toISOString();
}

export function isoDateOnly(iso: string): string {
  return iso.slice(0, 10);
}

export function shiftIsoDays(iso: string, days: number): string {
  const d = new Date(iso);
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

export function presetPeriod(preset: PeriodPreset): Period {
  const to = todayIso();
  switch (preset) {
    case 'week':
      return { preset, from: shiftIsoDays(to, -7),  to, label: '최근 1주' };
    case 'month':
      return { preset, from: shiftIsoDays(to, -30), to, label: '최근 1개월' };
    case 'quarter':
      return { preset, from: shiftIsoDays(to, -90), to, label: '최근 3개월' };
    case 'semester':
      return { preset, from: '2026-03-01T00:00:00Z', to, label: '2026 1학기' };
    case 'custom':
      return { preset, from: shiftIsoDays(to, -14), to, label: '사용자 지정' };
  }
}

export function fmtPeriod(p: Period): string {
  return `${isoDateOnly(p.from)} ~ ${isoDateOnly(p.to)}`;
}

export function sessionsInPeriod(
  sessions: TestSession[],
  classId: string,
  period: Period,
): TestSession[] {
  return sessions.filter(
    (s) =>
      s.classId === classId &&
      s.status === 'graded' &&
      s.gradedAt &&
      s.gradedAt >= period.from &&
      s.gradedAt <= period.to,
  );
}

function classAverageForSession(s: TestSession): number {
  if (s.scores.length === 0) return 0;
  return s.scores.reduce((a, sc) => a + sc.totalScore, 0) / s.scores.length;
}

function achievementOf(diff: number, avg: number, hasData: boolean): AchievementGrade {
  if (!hasData) return '데이터 부족';
  if (avg >= 85 && diff >= 0)  return '우수';
  if (avg >= 70)               return '양호';
  if (avg >= 55)               return '보통';
  return '노력 필요';
}

export function studentRowsFor(
  sessions: TestSession[],
  classId: string,
  period: Period,
): StudentReportRow[] {
  const klass = mockClasses.find((c) => c.id === classId);
  const students: Student[] = klass?.students ?? [];
  const inRange = sessionsInPeriod(sessions, classId, period);

  return students.map((stu) => {
    const studentSessionScores: number[] = [];
    const classAvgPerSession: number[] = [];

    for (const sess of inRange) {
      const mine = sess.scores.find((sc) => sc.studentId === stu.id);
      if (mine) {
        studentSessionScores.push(mine.totalScore);
        classAvgPerSession.push(classAverageForSession(sess));
      }
    }

    const testCount = studentSessionScores.length;
    const avgScore = testCount
      ? Math.round((studentSessionScores.reduce((a, b) => a + b, 0) / testCount) * 10) / 10
      : 0;
    const classAvg = classAvgPerSession.length
      ? Math.round((classAvgPerSession.reduce((a, b) => a + b, 0) / classAvgPerSession.length) * 10) / 10
      : 0;
    const diff = Math.round((avgScore - classAvg) * 10) / 10;

    return {
      studentId: stu.id,
      name: stu.name,
      school: stu.school,
      testCount,
      avgScore,
      classAvg,
      diffFromClass: diff,
      achievement: achievementOf(diff, avgScore, testCount > 0),
    };
  });
}

export interface PerTestEntry {
  sessionId: string;
  sessionName: string;
  date: string;
  studentScore: number;
  classAvg: number;
  maxScore: number;
}

export interface FullReport {
  classId: string;
  className: string;
  classLevel: string;
  period: Period;
  studentId: string;
  studentName: string;
  studentSchool: string;
  testCount: number;
  avgScore: number;
  classAvg: number;
  diffFromClass: number;
  achievement: AchievementGrade;
  perTest: PerTestEntry[];
  strengths: string[];
  weaknesses: string[];
  teacherComment: string;
  issuedAt: string;
}

function pickStrengths(perTest: PerTestEntry[]): string[] {
  const items: string[] = [];
  if (perTest.length === 0) return items;
  const best = [...perTest].sort((a, b) => b.studentScore - a.studentScore)[0];
  if (best && best.studentScore >= 80) items.push(`"${best.sessionName}" 등 객관식 정확도 우수`);
  const trend = perTest[perTest.length - 1].studentScore - perTest[0].studentScore;
  if (trend > 0) items.push(`기간 내 점수 ${trend.toFixed(0)}점 상승 — 꾸준한 학습 태도`);
  if (items.length === 0) items.push('출제된 모든 테스트에 빠짐없이 응시');
  return items;
}

function pickWeaknesses(perTest: PerTestEntry[], diff: number): string[] {
  const items: string[] = [];
  if (perTest.length === 0) return items;
  if (diff < -5) items.push(`반평균 대비 ${Math.abs(diff).toFixed(0)}점 낮음 — 추가 보완 필요`);
  const worst = [...perTest].sort((a, b) => a.studentScore - b.studentScore)[0];
  if (worst && worst.studentScore < 70) {
    items.push(`"${worst.sessionName}" 오답 비중 높음 (점수 ${worst.studentScore})`);
  }
  if (items.length === 0) items.push('현재 약점으로 분류되는 영역 없음');
  return items;
}

function teacherCommentFor(grade: AchievementGrade, name: string, diff: number): string {
  switch (grade) {
    case '우수':
      return `${name} 학생은 기간 내 안정적으로 높은 성취를 보이고 있습니다. 반평균 대비 ${diff.toFixed(0)}점 우위를 유지하고 있으며, 다음 단계로 서술형 심화 학습을 권장합니다.`;
    case '양호':
      return `${name} 학생은 전반적으로 무난한 성취를 보이고 있습니다. 오답 유형이 특정 단원에 몰려 있으므로 해당 부분 복습 시 한 단계 상향이 가능합니다.`;
    case '보통':
      return `${name} 학생은 기본기는 갖추고 있으나 응용 문항에서 점수 손실이 발생합니다. 주 1회 추가 풀이 + 오답 노트 운영을 제안드립니다.`;
    case '노력 필요':
      return `${name} 학생은 최근 점수 흐름이 하향세입니다. 학습 동기 점검 + 주간 1:1 코칭 세션을 통해 학습 루틴 재정비가 필요합니다.`;
    case '데이터 부족':
      return `${name} 학생의 응시 데이터가 부족합니다. 다음 회차 테스트부터 정상 응시 후 레포트를 다시 생성해 주세요.`;
  }
}

export function buildFullReport(
  sessions: TestSession[],
  classId: string,
  studentId: string,
  period: Period,
): FullReport | null {
  const klass = mockClasses.find((c) => c.id === classId);
  const stu = klass?.students.find((s) => s.id === studentId);
  if (!klass || !stu) return null;

  const inRange = sessionsInPeriod(sessions, classId, period);
  const perTest: PerTestEntry[] = [];

  for (const sess of inRange) {
    const mine = sess.scores.find((sc) => sc.studentId === stu.id);
    if (!mine) continue;
    perTest.push({
      sessionId: sess.id,
      sessionName: sess.name,
      date: sess.gradedAt ?? sess.createdAt,
      studentScore: mine.totalScore,
      classAvg: Math.round(classAverageForSession(sess) * 10) / 10,
      maxScore: mine.maxScore,
    });
  }
  perTest.sort((a, b) => a.date.localeCompare(b.date));

  const avgScore = perTest.length
    ? Math.round((perTest.reduce((a, b) => a + b.studentScore, 0) / perTest.length) * 10) / 10
    : 0;
  const classAvg = perTest.length
    ? Math.round((perTest.reduce((a, b) => a + b.classAvg, 0) / perTest.length) * 10) / 10
    : 0;
  const diff = Math.round((avgScore - classAvg) * 10) / 10;
  const ach = achievementOf(diff, avgScore, perTest.length > 0);

  return {
    classId,
    className: klass.name,
    classLevel: klass.level,
    period,
    studentId,
    studentName: stu.name,
    studentSchool: stu.school,
    testCount: perTest.length,
    avgScore,
    classAvg,
    diffFromClass: diff,
    achievement: ach,
    perTest,
    strengths: pickStrengths(perTest),
    weaknesses: pickWeaknesses(perTest, diff),
    teacherComment: teacherCommentFor(ach, stu.name, diff),
    issuedAt: todayIso(),
  };
}
