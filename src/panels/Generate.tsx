import { motion } from 'framer-motion';
import { useWorkspace } from '../store';
import type { ContentKind, Tab } from '../types';

interface GenCard {
  num: string;
  icon: string;
  kind: ContentKind;
  title: string;
  sub: string;
}

const cards: GenCard[] = [
  { num: '01', icon: 'edit_note',     kind: 'mockExam',        title: '동형모의고사',   sub: '기출문제 분석 → 변형 모의고사. 직전 보충용 핵심.' },
  { num: '02', icon: 'description',   kind: 'passageAnalysis', title: '지문분석지',     sub: '진도 수업용 본교재 지문 분석.' },
  { num: '03', icon: 'menu_book',     kind: 'workbook',        title: '워크북 / 주간지', sub: '과제용. 개념·어법·서술·연습 통합.' },
  { num: '04', icon: 'abc',           kind: 'vocabulary',      title: '어휘 컨텐츠',     sub: '단어장 + 간단 테스트.' },
  { num: '05', icon: 'auto_stories',  kind: 'miniBook',        title: '미니북',         sub: 'A5 휴대용 핵심정리. 학생 반응 최고.' },
];

export function Generate() {
  const openTab = useWorkspace((s) => s.openTab);

  const onStart = (c: GenCard) => {
    const tab: Tab = {
      id: `wiz:${c.kind}:${Date.now()}`,
      title: `새 ${c.title} — 마법사`,
      icon: 'auto_awesome',
      kind: 'wizard',
      payload: { kind: c.kind },
    };
    openTab(tab);
  };

  return (
    <>
      <div className="sb-header"><span>컨텐츠 생성</span></div>
      <div className="sb-section">
        <div className="sb-section-header"><span className="caret">▼</span>새 컨텐츠</div>
        <div className="sb-body">
          <div className="gen-list">
            {cards.map((c, i) => (
              <motion.button
                key={c.kind}
                className="gen-card"
                onClick={() => onStart(c)}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.06 + i * 0.04, duration: 0.28, ease: [0.32, 0.72, 0, 1] as const }}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="gc-title">
                  <span className="num">{c.num}</span>
                  <span className="mi size-20 fill" style={{ color: 'var(--accent)' }}>{c.icon}</span>
                  {c.title}
                </div>
                <div className="gc-sub">{c.sub}</div>
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
