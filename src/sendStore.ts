import { create } from 'zustand';

export type SendTarget = 'parent' | 'student' | 'both';

export const targetLabel: Record<SendTarget, string> = {
  parent: '학부모',
  student: '학생',
  both: '학부모+학생',
};

export const targetIcon: Record<SendTarget, string> = {
  parent: '👨‍👩‍👧',
  student: '🧑‍🎓',
  both: '👨‍👩‍👧+🧑‍🎓',
};

export interface SendRecord {
  id: string;
  classId: string;
  studentId: string;
  target: SendTarget;
  body: string;
  sentAt: string;
}

export interface MessagePreset {
  id: string;
  name: string;
  target: SendTarget;
  body: string;
  isDefault?: boolean;
}

const DEFAULT_PRESETS: MessagePreset[] = [
  {
    id: 'preset-parent-default',
    name: '학부모용 — 기본 안내',
    target: 'parent',
    body:
      '[영어비서 학원]\n안녕하세요, {반이름} {학생이름} 학생 학부모님.\n\n{기간} 학습 레포트가 발행되어 안내드립니다.\n· 평균 {평균점수}점 (반평균 {반평균}점, {편차})\n· 학습 성취도: {성취도}\n\n상세 내역과 담당 강사 의견은 아래 링크에서 확인하실 수 있습니다.\n{리포트링크}\n\n— 영어비서 학원',
    isDefault: true,
  },
  {
    id: 'preset-student-default',
    name: '학생용 — 친근한 안내',
    target: 'student',
    body:
      '{학생이름}아 안녕! {반이름} 담임이야 :)\n{기간} 학습 레포트가 나왔어.\n평균 {평균점수}점 / 반평균 {반평균}점 / 성취도 {성취도}\n\n링크 들어가서 꼭 한 번 보고, 다음 시간에 같이 얘기하자.\n{리포트링크}',
    isDefault: true,
  },
  {
    id: 'preset-both-default',
    name: '학부모+학생 동시 — 기본',
    target: 'both',
    body:
      '[영어비서 학원] {반이름} {학생이름} 학생의 {기간} 학습 레포트가 도착했습니다.\n\n· 평균 {평균점수}점 / 반평균 {반평균}점 ({편차})\n· 학습 성취도: {성취도}\n\n학부모님과 학생 모두 확인하실 수 있도록 동시 발송드립니다.\n{리포트링크}\n\n— 영어비서 학원',
    isDefault: true,
  },
];

const PRESET_KEY = 'engsec.send.presets.v1';

function loadPresets(): MessagePreset[] {
  if (typeof localStorage === 'undefined') return DEFAULT_PRESETS;
  try {
    const raw = localStorage.getItem(PRESET_KEY);
    if (!raw) return DEFAULT_PRESETS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_PRESETS;
    return parsed as MessagePreset[];
  } catch {
    return DEFAULT_PRESETS;
  }
}

function persist(presets: MessagePreset[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(PRESET_KEY, JSON.stringify(presets));
  } catch {
    /* ignore */
  }
}

interface SendState {
  sent: SendRecord[];
  presets: MessagePreset[];
  send: (input: Omit<SendRecord, 'id' | 'sentAt'>) => void;
  addPreset: (input: Omit<MessagePreset, 'id' | 'isDefault'>) => string;
  updatePreset: (id: string, patch: Partial<Pick<MessagePreset, 'name' | 'body' | 'target'>>) => void;
  deletePreset: (id: string) => void;
  resetPresetsToDefault: () => void;
}

export const useSend = create<SendState>((set, get) => ({
  sent: [],
  presets: loadPresets(),

  send: (input) =>
    set({
      sent: [
        ...get().sent,
        {
          ...input,
          id: `send-${Date.now()}`,
          sentAt: new Date().toISOString(),
        },
      ],
    }),

  addPreset: (input) => {
    const id = `preset-${Date.now()}`;
    const next = [...get().presets, { ...input, id }];
    persist(next);
    set({ presets: next });
    return id;
  },

  updatePreset: (id, patch) => {
    const next = get().presets.map((p) =>
      p.id === id ? { ...p, ...patch, isDefault: false } : p,
    );
    persist(next);
    set({ presets: next });
  },

  deletePreset: (id) => {
    const next = get().presets.filter((p) => p.id !== id);
    persist(next);
    set({ presets: next });
  },

  resetPresetsToDefault: () => {
    persist(DEFAULT_PRESETS);
    set({ presets: DEFAULT_PRESETS });
  },
}));
