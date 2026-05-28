interface MenuItem {
  id: string;
  icon: string;
  label: string;
  sub: string;
  badge?: string;
}

const menu: MenuItem[] = [
  {
    id: 'classes',
    icon: '👥',
    label: '학생반별 관리',
    sub: '학생 명단 · 반 편성 · 그룹 메모',
  },
  {
    id: 'tests',
    icon: '📝',
    label: '테스트 관리',
    sub: '생성한 시험·워크북의 배포 · 채점 큐',
  },
  {
    id: 'reports',
    icon: '📊',
    label: '기간별 레포트 생성',
    sub: '주간 · 월간 · 시험단위 학습 리포트',
  },
  {
    id: 'send',
    icon: '✉️',
    label: '레포트 발송',
    sub: '학부모 카톡 · 문자 · 이메일 채널',
  },
];

export function Students() {
  return (
    <>
      <div className="sb-header">
        <span>학생 관리</span>
      </div>

      <div className="sb-section">
        <div className="sb-section-header">
          <span className="caret">▼</span>운영
        </div>
        <div className="sb-body menu-list">
          {menu.map((m) => (
            <div
              key={m.id}
              className="menu-row"
              title={`${m.label} — ${m.sub}`}
              aria-label={m.label}
            >
              <span className="mr-ico">{m.icon}</span>
              <div className="mr-text">
                <span className="mr-label">{m.label}</span>
                <span className="mr-sub">{m.sub}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="stub" style={{ marginTop: 8 }}>
        <p style={{ color: 'var(--text-muted)', fontSize: 11 }}>
          (PoC — 메뉴 자리만 확보, 실제 기능은 Ver 1.0+ 에서 구현)
        </p>
      </div>
    </>
  );
}
