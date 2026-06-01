import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useWorkspace, type InspectorTab } from '../store';

const tabs: { id: InspectorTab; label: string }[] = [
  { id: 'props',      label: 'Props' },
  { id: 'ai',         label: 'AI' },
  { id: 'validation', label: 'Validation' },
  { id: 'preset',     label: 'Preset' },
  { id: 'outline',    label: 'Outline' },
];

export function Inspector() {
  const activeTab = useWorkspace((s) => s.inspectorTab);
  const setTab = useWorkspace((s) => s.setInspectorTab);
  const toggle = useWorkspace((s) => s.toggleInspector);

  return (
    <motion.aside
      className="inspector"
      aria-label="Inspector"
      initial={{ width: 0, opacity: 0 }}
      animate={{ width: 'var(--w-inspector)', opacity: 1 }}
      exit={{ width: 0, opacity: 0 }}
      transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] as const }}
    >
      <div className="ins-tabs" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={activeTab === t.id}
            className={`ins-tab ${activeTab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
        <button className="ins-close" onClick={toggle} aria-label="Inspector 닫기" title="Inspector 닫기 (Ctrl+Shift+I)">
          <span className="mi size-18">close</span>
        </button>
      </div>

      <motion.div
        key={activeTab}
        className="ins-body"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
      >
        {activeTab === 'props'      && <PropsPanel />}
        {activeTab === 'ai'         && <AIPanel />}
        {activeTab === 'validation' && <ValidationPanel />}
        {activeTab === 'preset'     && <PresetPanel />}
        {activeTab === 'outline'    && <OutlinePanel />}
      </motion.div>
    </motion.aside>
  );
}

function PropsPanel() {
  return (
    <>
      <Section title="선택된 블록">
        <KV k="타입"      v="문항 (객관식 5지선다)" />
        <KV k="문항 번호" v="Q2" />
        <KV k="지문 길이" v="142 단어" />
        <KV k="난이도"    v="중상" />
      </Section>
      <Section title="스타일">
        <KV k="본문 폰트" v="Inter / Pretendard 15px" />
        <KV k="선택지"    v="원문자 ①–⑤" />
        <KV k="줄간격"    v="1.7" />
      </Section>
      <div className="ins-empty">
        본문에서 블록을 선택하면 속성이 채워집니다. (PoC mock)
      </div>
    </>
  );
}

function AIPanel() {
  return (
    <>
      <Section title="AI Chat (PoC mock)">
        <div className="chat-mock">
          <div className="chat-bubble assistant">
            현재 프로젝트 컨텍스트(세화고1 26-1중간)로 고정되어 있어요. 무엇을 도와드릴까요?
          </div>
          <div className="chat-bubble user">Q2 선택지를 더 자연스럽게 paraphrase 해줘</div>
          <div className="chat-bubble assistant" style={{ opacity: 0.55 }}>
            … 백엔드 MCP 어댑터 연결 시 실제 응답 (§8.2 트랙)
          </div>
        </div>
        <textarea placeholder="메시지를 입력하세요…" rows={3} />
      </Section>
    </>
  );
}

function ValidationPanel() {
  return (
    <>
      <Section title="요약">
        <KV k="전체 문항"     v="30" />
        <KV k="검증 완료"     v="27" tone="ok" />
        <KV k="오류"          v="1"  tone="error" />
        <KV k="경고"          v="1"  tone="warn" />
        <KV k="검토 권장"     v="1"  tone="info" />
        <KV k="교차검증 모델" v="Claude · GPT-4o" />
      </Section>

      <Section title="이슈 목록">
        <LintItem level="error" label="ERROR · 오타"        msg={'"lakc" → "lack" 으로 추정됩니다.'}                              ref="Q2 / 본문 1행 · 자동수정 가능" />
        <LintItem level="warn"  label="WARN · 정답 검토"     msg={'"authentic ways"의 의미가 선택지 ②와 100% 일치하지 않습니다.'} ref="Q2 / 본문 2행 → 선택지 ②" />
        <LintItem level="info"  label="INFO · 변형률"        msg="원본 모의고사와 90% 유사. Paraphrase 강도 상향 권장."             ref="Q3 / 본문 전체 · 1-click 재생성" />
      </Section>

      <Section title="Quick Actions">
        <div className="ins-actions">
          <button className="btn-primary"><span className="mi size-18 fill">bolt</span> 모든 자동수정 일괄 적용</button>
          <button className="btn-ghost"><span className="mi size-18">refresh</span> Validation 다시 실행</button>
          <button className="btn-ghost"><span className="mi size-18">psychology</span> GPT-4o로 교차검증 추가</button>
          <button className="btn-ghost"><span className="mi size-18">flag</span> 오류 신고 (보상)</button>
        </div>
      </Section>
    </>
  );
}

function PresetPanel() {
  const presets = [
    { id: 'p1', icon: 'palette',           name: '세화고 동형 디자인 A',   kind: 'design' },
    { id: 'p2', icon: 'palette',           name: '서울고 지문정리 디자인', kind: 'design' },
    { id: 'p3', icon: 'list_alt',          name: '기본 해설지 (간단)',     kind: 'option' },
    { id: 'p4', icon: 'description',       name: '전체해설 + 박스',        kind: 'option' },
  ];
  return (
    <>
      <Section title="적용 가능한 Preset">
        {presets.map((p) => (
          <div key={p.id} className="preset-row">
            <span className="mi size-20 ico">{p.icon}</span>
            <span className="name">{p.name}</span>
            <span className="kind">{p.kind}</span>
            <button className="btn-ghost sm">적용</button>
          </div>
        ))}
      </Section>
      <Section title="저장">
        <button className="btn-primary" style={{ width: '100%' }}>
          <span className="mi size-18">add</span> 이 결과를 Preset으로 저장
        </button>
      </Section>
    </>
  );
}

function OutlinePanel() {
  const titles = ['글의 목적','글의 주제','빈칸 추론','함축 의미','글의 요지','글의 제목','문법성 판단','어휘','문맥 적합성','글의 순서'];
  return (
    <>
      <Section title="Outline (문항 점프)">
        {titles.map((title, i) => (
          <div key={i} className="outline-row">
            <span className="qno">Q{i + 1}.</span>
            <span className="title">{title}</span>
            <span className="pg">p.{Math.floor(i / 2) + 1}</span>
          </div>
        ))}
      </Section>
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="ins-section">
      <h3>{title}</h3>
      {children}
    </div>
  );
}

function KV({ k, v, tone }: { k: string; v: string; tone?: 'ok' | 'warn' | 'error' | 'info' }) {
  const color =
    tone === 'ok'    ? 'var(--ok)'    :
    tone === 'warn'  ? 'var(--warn)'  :
    tone === 'error' ? 'var(--error)' :
    tone === 'info'  ? 'var(--info)'  : undefined;
  return (
    <div className="kv">
      <span className="k">{k}</span>
      <span className="v" style={color ? { color } : undefined}>{v}</span>
    </div>
  );
}

function LintItem({ level, label, msg, ref }: { level: 'error' | 'warn' | 'info'; label: string; msg: string; ref: string; }) {
  return (
    <div className={`lint-item ${level}`}>
      <div className="lvl">{label}</div>
      <div className="msg">{msg}</div>
      <div className="ref">{ref}</div>
    </div>
  );
}
