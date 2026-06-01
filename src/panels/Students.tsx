import { motion } from 'framer-motion';
import { useWorkspace } from '../store';

interface MenuItem {
  id: string;
  icon: string;
  label: string;
  sub: string;
  badge?: string;
  enabled?: boolean;
}

const menu: MenuItem[] = [
  { id: 'classes', icon: 'groups',       label: '학생반별 관리',     sub: '학생 명단 · 반 편성 · 그룹 메모',          enabled: true },
  { id: 'tests',   icon: 'edit_note',    label: '테스트 관리',       sub: '생성한 시험·워크북의 배포 · 채점 큐',       enabled: true },
  { id: 'reports', icon: 'analytics',    label: '기간별 레포트 생성', sub: '주간 · 월간 · 시험단위 학습 리포트',        enabled: true },
  { id: 'send',    icon: 'send',         label: '레포트 발송',       sub: '학부모 카톡 · 문자 · 이메일 채널',          enabled: true },
];

export function Students() {
  const openTab = useWorkspace((s) => s.openTab);

  const handleClick = (item: MenuItem) => {
    if (item.id === 'classes') {
      openTab({ id: 'class-list', title: '나의 강좌', icon: 'menu_book', kind: 'classList' });
    } else if (item.id === 'tests') {
      openTab({ id: 'test-list', title: '테스트 관리', icon: 'edit_note', kind: 'testList' });
    } else if (item.id === 'reports') {
      openTab({ id: 'report-list', title: '기간별 레포트 생성', icon: 'receipt_long', kind: 'reportList' });
    } else if (item.id === 'send') {
      openTab({ id: 'report-send', title: '레포트 발송', icon: 'send', kind: 'sendList' });
    }
  };

  return (
    <>
      <div className="sb-header"><span>학생 관리</span></div>

      <div className="sb-section">
        <div className="sb-section-header"><span className="caret">▼</span>운영</div>
        <div className="sb-body menu-list">
          {menu.map((m, i) => (
            <motion.div
              key={m.id}
              className={`menu-row ${m.enabled ? 'is-enabled' : ''}`}
              title={`${m.label} — ${m.sub}`}
              aria-label={m.label}
              role={m.enabled ? 'button' : undefined}
              tabIndex={m.enabled ? 0 : undefined}
              onClick={() => handleClick(m)}
              onKeyDown={(e) => {
                if (m.enabled && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  handleClick(m);
                }
              }}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.06 + i * 0.05, duration: 0.28, ease: [0.32, 0.72, 0, 1] as const }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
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
          (PoC — 4개 메뉴 모두 더미데이터 기반으로 동작합니다. 프리셋은 브라우저 localStorage에 저장됩니다.)
        </p>
      </div>
    </>
  );
}
