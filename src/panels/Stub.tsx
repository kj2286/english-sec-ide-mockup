interface StubProps {
  title: string;
  hint: string;
}

export function Stub({ title, hint }: StubProps) {
  return (
    <>
      <div className="sb-header"><span>{title}</span></div>
      <div className="stub">
        <h3>{title}</h3>
        <p>{hint}</p>
        <p style={{ marginTop: 12, color: 'var(--text-muted)' }}>
          (PoC 단계 — 화면 자리만 확보)
        </p>
      </div>
    </>
  );
}
