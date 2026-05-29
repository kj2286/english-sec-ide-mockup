import { create } from 'zustand';
import { mockClasses, type Student } from './data/mockClasses';

export type TestStatus = 'draft' | 'printed' | 'collected' | 'graded';

export interface TestQuestion {
  no: number;
  type: '객관식' | '서술형';
  answerKey: string;
  point: number;
}

export interface StudentResponse {
  studentId: string;
  answers: Record<number, string>;
  collectedAt: string;
}

export interface PerQuestionResult {
  correct: boolean;
  given: string;
  expected: string;
  aiFeedback?: string;
}

export interface StudentScore {
  studentId: string;
  studentName: string;
  school: string;
  totalScore: number;
  maxScore: number;
  perQuestion: Record<number, PerQuestionResult>;
}

export interface TestSession {
  id: string;
  name: string;
  classId: string;
  className: string;
  sourceLabel: string;
  sourceProjectId: string;
  createdAt: string;
  printedAt?: string;
  collectedAt?: string;
  gradedAt?: string;
  sentToReportAt?: string;
  status: TestStatus;
  questions: TestQuestion[];
  responses: StudentResponse[];
  scores: StudentScore[];
}

function makeQuestions(count = 10): TestQuestion[] {
  const out: TestQuestion[] = [];
  for (let i = 1; i <= count; i++) {
    out.push({
      no: i,
      type: '객관식',
      answerKey: String(((i * 7) % 5) + 1),
      point: 10,
    });
  }
  return out;
}

function classStudents(classId: string): Student[] {
  return mockClasses.find((c) => c.id === classId)?.students ?? [];
}

function makeResponses(classId: string, questions: TestQuestion[], skill = 0.7): StudentResponse[] {
  const students = classStudents(classId);
  const now = new Date().toISOString();
  return students.map((s, idx) => {
    const answers: Record<number, string> = {};
    questions.forEach((q) => {
      const hashed = (s.id.length * 13 + q.no * 31 + idx * 7) % 100;
      const correct = hashed < skill * 100;
      answers[q.no] = correct
        ? q.answerKey
        : String(((Number(q.answerKey) % 5) + 1));
    });
    return { studentId: s.id, answers, collectedAt: now };
  });
}

function makeScores(
  classId: string,
  questions: TestQuestion[],
  responses: StudentResponse[],
): StudentScore[] {
  const students = classStudents(classId);
  return responses.map((r) => {
    const stu = students.find((s) => s.id === r.studentId);
    let total = 0;
    const perQuestion: Record<number, PerQuestionResult> = {};
    questions.forEach((q) => {
      const given = r.answers[q.no] ?? '';
      const correct = given === q.answerKey;
      if (correct) total += q.point;
      perQuestion[q.no] = {
        correct,
        given,
        expected: q.answerKey,
        aiFeedback: correct ? undefined : '오답 — 정답 선지 재학습 필요',
      };
    });
    return {
      studentId: r.studentId,
      studentName: stu?.name ?? '?',
      school: stu?.school ?? '?',
      totalScore: total,
      maxScore: questions.reduce((a, q) => a + q.point, 0),
      perQuestion,
    };
  });
}

function seedSessions(): TestSession[] {
  const q1 = makeQuestions();
  const q2 = makeQuestions();
  const q3 = makeQuestions();
  const q4 = makeQuestions();
  const q5 = makeQuestions();
  const q6 = makeQuestions();

  const resp3 = makeResponses('c1', q3, 0.65);
  const resp4 = makeResponses('c2', q4, 0.78);
  const scores4 = makeScores('c2', q4, resp4);
  const resp5 = makeResponses('c2', q5, 0.74);
  const scores5 = makeScores('c2', q5, resp5);
  const resp6 = makeResponses('c2', q6, 0.81);
  const scores6 = makeScores('c2', q6, resp6);

  return [
    {
      id: 't1',
      name: '워크북 W1 단어 테스트',
      classId: 'c1',
      className: '고1 정규반 A',
      sourceLabel: '워크북_W1.hwpx',
      sourceProjectId: 'p1-wb',
      createdAt: '2026-05-22T10:00:00Z',
      status: 'draft',
      questions: q1,
      responses: [],
      scores: [],
    },
    {
      id: 't2',
      name: '동형모의 1차 — 출력 완료',
      classId: 'c2',
      className: '고2 심화반',
      sourceLabel: '동형모의고사_1차.hwpx',
      sourceProjectId: 'p1-mock-1',
      createdAt: '2026-05-20T10:00:00Z',
      printedAt: '2026-05-21T09:30:00Z',
      status: 'printed',
      questions: q2,
      responses: [],
      scores: [],
    },
    {
      id: 't3',
      name: '지문분석 Lesson3 응답 수집',
      classId: 'c1',
      className: '고1 정규반 A',
      sourceLabel: '지문분석지_Lesson3.hwpx',
      sourceProjectId: 'p1-pa',
      createdAt: '2026-05-18T10:00:00Z',
      printedAt: '2026-05-19T09:30:00Z',
      collectedAt: '2026-05-23T18:00:00Z',
      status: 'collected',
      questions: q3,
      responses: resp3,
      scores: [],
    },
    {
      id: 't4',
      name: '동형모의 1차 — 채점 완료',
      classId: 'c2',
      className: '고2 심화반',
      sourceLabel: '동형모의고사_1차.hwpx',
      sourceProjectId: 'p1-mock-1',
      createdAt: '2026-05-10T10:00:00Z',
      printedAt: '2026-05-11T09:30:00Z',
      collectedAt: '2026-05-16T18:00:00Z',
      gradedAt: '2026-05-17T11:00:00Z',
      status: 'graded',
      questions: q4,
      responses: resp4,
      scores: scores4,
    },
    {
      id: 't5',
      name: '어휘 Day1 단어 테스트',
      classId: 'c2',
      className: '고2 심화반',
      sourceLabel: '어휘_Day1.hwpx',
      sourceProjectId: 'p1-vocab',
      createdAt: '2026-05-04T10:00:00Z',
      printedAt: '2026-05-05T09:30:00Z',
      collectedAt: '2026-05-08T18:00:00Z',
      gradedAt: '2026-05-09T11:00:00Z',
      status: 'graded',
      questions: q5,
      responses: resp5,
      scores: scores5,
    },
    {
      id: 't6',
      name: '지문분석 Lesson3 형성평가',
      classId: 'c2',
      className: '고2 심화반',
      sourceLabel: '지문분석지_Lesson3.hwpx',
      sourceProjectId: 'p1-pa',
      createdAt: '2026-05-23T10:00:00Z',
      printedAt: '2026-05-24T09:30:00Z',
      collectedAt: '2026-05-27T18:00:00Z',
      gradedAt: '2026-05-28T11:00:00Z',
      status: 'graded',
      questions: q6,
      responses: resp6,
      scores: scores6,
    },
  ];
}

interface TestsState {
  sessions: TestSession[];
  reportInbox: string[];
  createSession: (input: {
    name: string;
    classId: string;
    sourceLabel: string;
    sourceProjectId: string;
    questionCount: number;
  }) => string;
  markPrinted: (id: string) => void;
  importResponses: (id: string) => void;
  gradeWithAi: (id: string) => void;
  sendToReport: (id: string) => void;
  deleteSession: (id: string) => void;
}

function nowIso(): string {
  return new Date().toISOString();
}

export const useTests = create<TestsState>((set, get) => ({
  sessions: seedSessions(),
  reportInbox: [],

  createSession: ({ name, classId, sourceLabel, sourceProjectId, questionCount }) => {
    const klass = mockClasses.find((c) => c.id === classId);
    const id = `t${Date.now()}`;
    const session: TestSession = {
      id,
      name,
      classId,
      className: klass?.name ?? classId,
      sourceLabel,
      sourceProjectId,
      createdAt: nowIso(),
      status: 'draft',
      questions: makeQuestions(questionCount),
      responses: [],
      scores: [],
    };
    set({ sessions: [session, ...get().sessions] });
    return id;
  },

  markPrinted: (id) =>
    set({
      sessions: get().sessions.map((s) =>
        s.id === id && s.status === 'draft'
          ? { ...s, status: 'printed', printedAt: nowIso() }
          : s,
      ),
    }),

  importResponses: (id) =>
    set({
      sessions: get().sessions.map((s) => {
        if (s.id !== id || s.status !== 'printed') return s;
        const responses = makeResponses(s.classId, s.questions, 0.7);
        return { ...s, status: 'collected', collectedAt: nowIso(), responses };
      }),
    }),

  gradeWithAi: (id) =>
    set({
      sessions: get().sessions.map((s) => {
        if (s.id !== id || s.status !== 'collected') return s;
        const scores = makeScores(s.classId, s.questions, s.responses);
        return { ...s, status: 'graded', gradedAt: nowIso(), scores };
      }),
    }),

  sendToReport: (id) => {
    const inbox = get().reportInbox;
    if (inbox.includes(id)) return;
    set({
      reportInbox: [...inbox, id],
      sessions: get().sessions.map((s) =>
        s.id === id ? { ...s, sentToReportAt: nowIso() } : s,
      ),
    });
  },

  deleteSession: (id) =>
    set({
      sessions: get().sessions.filter((s) => s.id !== id),
      reportInbox: get().reportInbox.filter((x) => x !== id),
    }),
}));

export const statusLabel: Record<TestStatus, string> = {
  draft: '작성중',
  printed: '출력 완료 · 응답 대기',
  collected: '응답 수집 · 채점 대기',
  graded: '채점 완료',
};
