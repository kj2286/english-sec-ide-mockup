export interface Student {
  id: string;
  name: string;
  school: string;
  contact: string;
}

export interface ClassRoom {
  id: string;
  name: string;
  schedule: string;
  level: string;
  studentCount: number;
  students: Student[];
}

const schoolsByClass: Record<string, string[]> = {
  c1: ['세화고', '서울고', '중동고', '경기고', '휘문고'],
  c2: ['세화고', '서울고', '현대고', '경복고', '단대부고'],
  c3: ['서울고', '경기고', '중동고', '진선여고', '숙명여고'],
};

const surnames = ['김', '이', '박', '최', '정', '강', '조', '윤', '장', '임', '한', '오', '서', '신', '권'];
const givenNames = [
  '서연', '민준', '도윤', '예준', '시우', '주원', '하준', '지호', '준서', '건우',
  '지윤', '서윤', '하은', '지우', '수아', '서아', '윤서', '은우', '지안', '시윤',
  '채원', '나윤', '유진', '소은', '예린',
];

function makeContact(seed: number): string {
  const a = (1234 + seed * 137) % 10000;
  const b = (5678 + seed * 911) % 10000;
  return `010-${String(a).padStart(4, '0')}-${String(b).padStart(4, '0')}`;
}

function makeStudents(classId: string, count = 15): Student[] {
  const schools = schoolsByClass[classId] ?? ['세화고'];
  const used = new Set<string>();
  const list: Student[] = [];
  let seed = classId.charCodeAt(1) * 17;

  while (list.length < count) {
    const sur = surnames[(seed * 3) % surnames.length];
    const giv = givenNames[(seed * 7) % givenNames.length];
    const name = `${sur}${giv}`;
    seed++;
    if (used.has(name)) continue;
    used.add(name);
    const school = schools[list.length % schools.length];
    list.push({
      id: `${classId}-s${list.length + 1}`,
      name,
      school,
      contact: makeContact(seed + classId.charCodeAt(1)),
    });
  }
  return list;
}

export const mockClasses: ClassRoom[] = [
  {
    id: 'c1',
    name: '고1 정규반 A',
    schedule: '수 · 금 19:00 ~ 21:00',
    level: '내신 대비',
    studentCount: 15,
    students: makeStudents('c1'),
  },
  {
    id: 'c2',
    name: '고2 심화반',
    schedule: '월 · 목 20:00 ~ 22:00',
    level: '모의고사 · 심화 독해',
    studentCount: 15,
    students: makeStudents('c2'),
  },
  {
    id: 'c3',
    name: '고2 내신대비반',
    schedule: '화 · 토 19:00 ~ 21:00',
    level: '내신 + 서술형 집중',
    studentCount: 15,
    students: makeStudents('c3'),
  },
];

export function findClass(id: string): ClassRoom | undefined {
  return mockClasses.find((c) => c.id === id);
}
