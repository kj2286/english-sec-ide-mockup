import { useEffect, useRef, useState } from 'react';

interface BrowserPreviewProps {
  filename: string;
  html: string;
}

export function BrowserPreview({ filename, html }: BrowserPreviewProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [nonce, setNonce] = useState(0);
  const [edited, setEdited] = useState(false);

  useEffect(() => {
    setEdited(false);
  }, [html, nonce]);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    const onLoad = () => {
      const doc = iframe.contentDocument;
      if (!doc) return;
      const onInput = () => setEdited(true);
      doc.body.addEventListener('input', onInput);
      doc.body.addEventListener('keydown', (e) => {
        if ((e as KeyboardEvent).key === 'Tab') {
          e.preventDefault();
          doc.execCommand('insertText', false, '    ');
        }
      });
      return () => doc.body.removeEventListener('input', onInput);
    };
    iframe.addEventListener('load', onLoad);
    return () => iframe.removeEventListener('load', onLoad);
  }, [nonce]);

  return (
    <div className="browser-window">
      <div className="browser-chrome">
        <div className="browser-dots">
          <span className="bd red" />
          <span className="bd yellow" />
          <span className="bd green" />
        </div>
        <button
          className="browser-btn"
          title="새로고침 (원본 HTML로 되돌리기)"
          onClick={() => setNonce((n) => n + 1)}
        >
          ⟳
        </button>
        <div className="browser-url">
          <span className="bu-lock">🔒</span>
          <span className="bu-path">file://{filename}</span>
          {edited && <span className="bu-dirty">● 편집됨</span>}
        </div>
        <div className="browser-meta">실시간 프리뷰</div>
      </div>
      <iframe
        ref={iframeRef}
        key={nonce}
        className="browser-frame"
        srcDoc={html}
        title={filename}
      />
      <div className="browser-status">
        ✏️ 본문 클릭 → 직접 텍스트 편집 가능 · ⟳ 클릭 시 원본으로 복원
      </div>
    </div>
  );
}
