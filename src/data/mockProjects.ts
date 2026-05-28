import type { ContentKind, ContentNode, Project } from '../types';

export const mockProjects: Project[] = [
  {
    id: 'p1',
    name: '세화고1학년 2026-1중간',
    school: '세화고',
    grade: 1,
    exam: '2026 1학기 중간',
    tree: [
      {
        id: 'p1-ref',
        name: '참고자료',
        kind: 'folder',
        icon: '📁',
        children: [
          { id: 'p1-ref-1', name: '교과서_원문.pdf', kind: 'reference', icon: '📑' },
          { id: 'p1-ref-2', name: '부교재_원문.pdf', kind: 'reference', icon: '📑' },
          { id: 'p1-ref-3', name: '모의고사_2024-3월.pdf', kind: 'reference', icon: '📑' },
          { id: 'p1-ref-4', name: '기출_2024-1중간.pdf', kind: 'reference', icon: '📑' },
        ],
      },
      { id: 'p1-mock-1',  name: '동형모의고사_1차.hwpx', kind: 'mockExam',        icon: '📝' },
      { id: 'p1-mock-2',  name: '동형모의고사_2차.hwpx', kind: 'mockExam',        icon: '📝' },
      { id: 'p1-pa',      name: '지문분석지_Lesson3.hwpx', kind: 'passageAnalysis', icon: '📑' },
      { id: 'p1-wb',      name: '워크북_W1.hwpx',        kind: 'workbook',        icon: '📚' },
      { id: 'p1-vocab',   name: '어휘_Day1.hwpx',        kind: 'vocabulary',      icon: '🔤' },
      { id: 'p1-mini',    name: '미니북.hwpx',           kind: 'miniBook',        icon: '📕' },
    ],
  },
  {
    id: 'p2',
    name: '세화고2학년 2026-1중간',
    school: '세화고',
    grade: 2,
    exam: '2026 1학기 중간',
    tree: [],
  },
  {
    id: 'p3',
    name: '서울고2학년 2026-1중간',
    school: '서울고',
    grade: 2,
    exam: '2026 1학기 중간',
    tree: [],
  },
];

export const contentTypeLabel: Record<string, string> = {
  mockExam: '동형모의고사',
  passageAnalysis: '지문분석지',
  workbook: '워크북/주간지',
  vocabulary: '어휘 컨텐츠',
  miniBook: '미니북',
  reference: '참고자료',
  folder: '폴더',
};

const CONTENT_KINDS: ReadonlySet<ContentKind> = new Set([
  'mockExam',
  'passageAnalysis',
  'workbook',
  'vocabulary',
  'miniBook',
]);

function walk(nodes: ContentNode[], visit: (n: ContentNode) => void): void {
  for (const n of nodes) {
    visit(n);
    if (n.children) walk(n.children, visit);
  }
}

export function countContents(projects: Project[]): number {
  let n = 0;
  for (const p of projects) {
    walk(p.tree, (node) => {
      if (CONTENT_KINDS.has(node.kind as ContentKind)) n++;
    });
  }
  return n;
}
