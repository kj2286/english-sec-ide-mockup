import type { Tab } from '../types';

interface Props {
  tab: Tab;
}

export function ContentPlaceholder({ tab }: Props) {
  const isWizard = tab.kind === 'wizard';
  return (
    <div className="placeholder">
      <div className="big">{tab.icon}</div>
      <div style={{ color: 'var(--text-bright)', fontSize: 16 }}>{tab.title}</div>
      <div style={{ fontSize: 12, color: 'var(--text-muted)', maxWidth: 460, textAlign: 'center', lineHeight: 1.6 }}>
        {isWizard ? (
          <>
            마법사 단계 UI는 PoC 범위 밖입니다. <br />
            개발계획서 §8.1 <strong>W4</strong> 트랙에서
            <code>WizardSteps + LivePreview</code> 컴포넌트로 구현 예정.
          </>
        ) : (
          <>
            컨텐츠 에디터(WYSIWYG / Source 토글)는 PoC 범위 밖입니다. <br />
            §8.1 <strong>W5</strong> 트랙에서 TipTap 기반으로 구현 예정.
          </>
        )}
      </div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
        탭 ID: <code>{tab.id}</code>
      </div>
    </div>
  );
}
