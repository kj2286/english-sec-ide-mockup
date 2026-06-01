import { motion } from 'framer-motion';

interface MenuItem {
  id: string;
  icon: string;
  label: string;
  sub: string;
}

const menu: MenuItem[] = [
  { id: 'design',   icon: 'palette',     label: '나만의 디자인 프리셋',  sub: '내지/레이아웃/색상 — 5종 컨텐츠에 재사용' },
  { id: 'analysis', icon: 'description', label: '내가 보유한 기출분석',  sub: 'Phase A·B 분석 캐시 — 같은 학교 재사용 시 Phase C만 실행' },
];

export function Presets() {
  return (
    <>
      <div className="sb-header"><span>나만의 프리셋</span></div>

      <div className="sb-section">
        <div className="sb-section-header"><span className="caret">▼</span>내 자산</div>
        <div className="sb-body menu-list">
          {menu.map((m, i) => (
            <motion.div
              key={m.id}
              className="menu-row"
              title={`${m.label} — ${m.sub}`}
              aria-label={m.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.06 + i * 0.05, duration: 0.28, ease: [0.32, 0.72, 0, 1] as const }}
              whileHover={{ y: -2 }}
            >
              <span className="mi size-24 fill mr-ico">{m.icon}</span>
              <div className="mr-text">
                <span className="mr-label">{m.label}</span>
                <span className="mr-sub">{m.sub}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="stub" style={{ marginTop: 8 }}>
        <p style={{ color: 'var(--text-muted)', fontSize: 12 }}>
          (PoC — 하위 메뉴 자리만 확보, 실제 라이브러리 화면은 Ver 1.0+ 에서)
        </p>
      </div>
    </>
  );
}
