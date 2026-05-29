import { useState } from 'react';
import { useWorkspace } from '../store';
import { useTests } from '../testsStore';
import { mockClasses } from '../data/mockClasses';
import { mockProjects } from '../data/mockProjects';
import type { ContentNode } from '../types';

interface SourceItem {
  projectId: string;
  projectName: string;
  nodeId: string;
  nodeName: string;
  nodeKind: string;
  nodeIcon: string;
}

function flattenSources(): SourceItem[] {
  const out: SourceItem[] = [];
  const allowed = new Set(['mockExam', 'passageAnalysis', 'workbook', 'vocabulary', 'miniBook']);
  const walk = (projectId: string, projectName: string, nodes: ContentNode[]) => {
    for (const n of nodes) {
      if (allowed.has(n.kind)) {
        out.push({
          projectId,
          projectName,
          nodeId: n.id,
          nodeName: n.name,
          nodeKind: n.kind,
          nodeIcon: n.icon,
        });
      }
      if (n.children) walk(projectId, projectName, n.children);
    }
  };
  for (const p of mockProjects) walk(p.id, p.name, p.tree);
  return out;
}

export function TestCreate() {
  const sources = flattenSources();
  const createSession = useTests((s) => s.createSession);
  const openTab = useWorkspace((s) => s.openTab);
  const closeTab = useWorkspace((s) => s.closeTab);

  const [name, setName] = useState('');
  const [classId, setClassId] = useState(mockClasses[0]?.id ?? '');
  const [sourceId, setSourceId] = useState(sources[0]?.nodeId ?? '');
  const [questionCount, setQuestionCount] = useState(10);

  const klass = mockClasses.find((c) => c.id === classId);
  const source = sources.find((s) => s.nodeId === sourceId);

  const canCreate = name.trim().length > 0 && klass && source && questionCount > 0;

  const submit = () => {
    if (!canCreate || !source) return;
    const id = createSession({
      name: name.trim(),
      classId,
      sourceLabel: source.nodeName,
      sourceProjectId: source.nodeId,
      questionCount,
    });
    closeTab('test-create');
    openTab({
      id: `test-${id}`,
      title: name.trim(),
      icon: '📝',
      kind: 'testDetail',
      payload: { testId: id },
    });
  };

  return (
    <div className="test-create-screen">
      <div className="tc-header">
        <div className="tc-title">새 테스트 만들기</div>
        <div className="tc-sub">3단계로 시험을 등록하고 학생을 상속받습니다.</div>
      </div>

      <div className="tc-grid">
        <section className="td-card">
          <h3 className="td-card-title">1. 강좌 선택</h3>
          <p className="td-desc">선택한 강좌의 학생 명단을 시험 응시자로 상속합니다.</p>
          <div className="tc-class-list">
            {mockClasses.map((c) => (
              <label
                key={c.id}
                className={`tc-class-card ${classId === c.id ? 'active' : ''}`}
              >
                <input
                  type="radio"
                  name="class"
                  checked={classId === c.id}
                  onChange={() => setClassId(c.id)}
                />
                <div className="tc-class-body">
                  <div className="tc-class-name">{c.name}</div>
                  <div className="tc-class-meta">{c.level} · {c.schedule}</div>
                  <div className="tc-class-count">{c.studentCount}명 상속</div>
                </div>
              </label>
            ))}
          </div>
        </section>

        <section className="td-card">
          <h3 className="td-card-title">2. 출제 소스 선택</h3>
          <p className="td-desc">탐색기에 등록된 컨텐츠 중 시험으로 출제할 자료를 선택하세요.</p>
          <div className="tc-source-list">
            {sources.map((s) => (
              <label
                key={s.nodeId}
                className={`tc-source-row ${sourceId === s.nodeId ? 'active' : ''}`}
              >
                <input
                  type="radio"
                  name="source"
                  checked={sourceId === s.nodeId}
                  onChange={() => setSourceId(s.nodeId)}
                />
                <span className="tc-src-ico">{s.nodeIcon}</span>
                <div className="tc-src-text">
                  <div className="tc-src-name">{s.nodeName}</div>
                  <div className="tc-src-meta">{s.projectName}</div>
                </div>
              </label>
            ))}
            {sources.length === 0 && (
              <div className="ins-empty">탐색기에 등록된 출제 가능한 컨텐츠가 없습니다.</div>
            )}
          </div>
        </section>

        <section className="td-card">
          <h3 className="td-card-title">3. 테스트 정보</h3>
          <div className="field">
            <label>테스트 이름</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="예) 워크북 W1 단어 테스트"
            />
          </div>
          <div className="field">
            <label>문항 수</label>
            <input
              type="number"
              min={1}
              max={100}
              value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value) || 1)}
            />
          </div>
          <div className="field">
            <label>요약</label>
            <div className="tc-summary">
              <div>강좌: <b>{klass?.name ?? '—'}</b> ({klass?.studentCount ?? 0}명)</div>
              <div>출제 소스: <b>{source?.nodeName ?? '—'}</b></div>
              <div>문항: <b>{questionCount}문항</b> · 배점 10점</div>
            </div>
          </div>
          <div className="wizard-actions">
            <button className="btn-primary" disabled={!canCreate} onClick={submit}>
              테스트 생성
            </button>
            <button className="btn-ghost sm" onClick={() => closeTab('test-create')}>
              취소
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
