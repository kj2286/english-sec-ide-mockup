import { useState, type ReactNode } from 'react';

export interface WizardStep {
  id: string;
  title: string;
  sub?: string;
  render: () => ReactNode;
}

interface WizardProps {
  title: string;
  steps: WizardStep[];
  preview?: (stepId: string, stepIndex: number) => ReactNode;
  /** 마지막 단계에서 "생성하기" 클릭 시 — PoC에서는 mock alert */
  onFinish?: () => void;
  /** 토큰 견적 (예: "680 PT") */
  estimate?: string;
}

/**
 * 공통 마법사 셸 — 5종 컨텐츠 생성 마법사가 공유한다.
 * 좌측: 단계 인디케이터 (steps[])
 * 가운데: 활성 단계의 폼 (render())
 * 우측: 라이브 프리뷰 (preview())
 */
export function Wizard({ title, steps, preview, onFinish, estimate }: WizardProps) {
  const [active, setActive] = useState(0);
  const current = steps[active];
  const isLast = active === steps.length - 1;

  const goNext = () => {
    if (isLast) onFinish?.();
    else setActive((i) => Math.min(i + 1, steps.length - 1));
  };
  const goPrev = () => setActive((i) => Math.max(i - 1, 0));

  return (
    <div className="wizard">
      <div className="wizard-steps">
        {steps.map((s, i) => (
          <button
            key={s.id}
            className={`wizard-step ${
              i === active ? 'active' : i < active ? 'done' : ''
            }`}
            onClick={() => setActive(i)}
          >
            <span className="num">{i < active ? '✓' : i + 1}</span>
            <div>
              <div className="step-title">{s.title}</div>
              {s.sub && <div className="step-sub">{s.sub}</div>}
            </div>
          </button>
        ))}
      </div>

      <div className="wizard-body">
        <div className="wizard-form">
          <h2>
            {String.fromCharCode(9312 + active)} {current.title}
          </h2>
          <p className="sub">{title}</p>

          {current.render()}

          <div className="wizard-actions">
            <button className="btn-ghost" onClick={goPrev} disabled={active === 0}>
              <span className="mi size-18">arrow_back</span> 이전
            </button>
            <button className="btn-primary" onClick={goNext}>
              {isLast ? (
                <>
                  <span className="mi size-18 fill">auto_awesome</span> 생성하기
                </>
              ) : (
                <>
                  다음: {steps[active + 1]?.title}
                  <span className="mi size-18">arrow_forward</span>
                </>
              )}
            </button>
          </div>

          {estimate && (
            <div className="wizard-meta">
              <span className="mi size-16 fill" style={{ color: 'var(--accent)' }}>diamond</span>
              {' '}생성 예상 포인트: <b style={{ color: 'var(--accent)' }}>{estimate}</b> · 모델: Claude Sonnet 4.6
            </div>
          )}
        </div>

        <div className="wizard-preview">
          <div className="pv-label">
            <span className="mi size-16" style={{ verticalAlign: 'text-bottom' }}>description</span>
            {' '}실시간 프리뷰 — {current.title}
          </div>
          {preview ? preview(current.id, active) : <DefaultPreview />}
        </div>
      </div>
    </div>
  );
}

function DefaultPreview() {
  return (
    <div className="preview-paper">
      <h1>실시간 프리뷰</h1>
      <p style={{ color: '#555', fontSize: 12 }}>
        단계를 진행하면 결과물이 여기에 표시됩니다.
      </p>
    </div>
  );
}

/** 공용 helper — Field 래퍼 */
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="field">
      <label>{label}</label>
      {children}
    </div>
  );
}
