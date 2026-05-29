import { useMemo, useState } from 'react';
import { useTests } from '../testsStore';
import {
  useSend,
  targetLabel,
  targetIcon,
  type SendTarget,
  type MessagePreset,
  type SendRecord,
} from '../sendStore';
import { mockClasses, type Student } from '../data/mockClasses';
import { buildFullReport, isoDateOnly, presetPeriod } from '../data/reports';

interface SelectedKey { classId: string; studentId: string; }

function isoToHm(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

interface SubstituteCtx {
  className: string;
  studentName: string;
  period: string;
  avgScore: number | string;
  classAvg: number | string;
  diff: string;
  achievement: string;
  link: string;
}

function substitute(body: string, ctx: SubstituteCtx): string {
  const map: Record<string, string> = {
    '{반이름}': ctx.className,
    '{학생이름}': ctx.studentName,
    '{기간}': ctx.period,
    '{평균점수}': String(ctx.avgScore),
    '{반평균}': String(ctx.classAvg),
    '{편차}': ctx.diff,
    '{성취도}': ctx.achievement,
    '{리포트링크}': ctx.link,
  };
  return body.replace(/\{[^}]+\}/g, (m) => (m in map ? map[m] : m));
}

function sendableStudentsFor(
  classId: string,
  sessions: ReturnType<typeof useTests.getState>['sessions'],
): Student[] {
  const klass = mockClasses.find((c) => c.id === classId);
  if (!klass) return [];
  const ids = new Set<string>();
  for (const s of sessions) {
    if (s.classId !== classId || s.status !== 'graded') continue;
    for (const sc of s.scores) ids.add(sc.studentId);
  }
  return klass.students.filter((s) => ids.has(s.id));
}

export function ReportSend() {
  const sessions = useTests((s) => s.sessions);
  const sent = useSend((s) => s.sent);
  const presets = useSend((s) => s.presets);
  const send = useSend((s) => s.send);
  const addPreset = useSend((s) => s.addPreset);
  const updatePreset = useSend((s) => s.updatePreset);
  const deletePreset = useSend((s) => s.deletePreset);
  const resetPresets = useSend((s) => s.resetPresetsToDefault);

  const [selected, setSelected] = useState<SelectedKey | null>(null);
  const [target, setTarget] = useState<SendTarget | null>(null);
  const [currentPresetId, setCurrentPresetId] = useState<string | null>(null);
  const [body, setBody] = useState('');
  const [newPresetName, setNewPresetName] = useState('');
  const [savedFlash, setSavedFlash] = useState<string | null>(null);

  const period = useMemo(() => presetPeriod('month'), []);

  const report = useMemo(() => {
    if (!selected) return null;
    return buildFullReport(sessions, selected.classId, selected.studentId, period);
  }, [selected, sessions, period]);

  const ctx: SubstituteCtx | null = report
    ? {
        className: report.className,
        studentName: report.studentName,
        period: `${isoDateOnly(report.period.from)} ~ ${isoDateOnly(report.period.to)}`,
        avgScore: report.avgScore,
        classAvg: report.classAvg,
        diff: `${report.diffFromClass >= 0 ? '+' : ''}${report.diffFromClass}점`,
        achievement: report.achievement,
        link: `https://eng-sec.app/r/${report.classId}-${report.studentId}-${period.preset}`,
      }
    : null;

  const flash = (msg: string) => {
    setSavedFlash(msg);
    setTimeout(() => setSavedFlash(null), 1800);
  };

  const isSent = (classId: string, studentId: string): boolean =>
    sent.some((r) => r.classId === classId && r.studentId === studentId);

  const lastSendFor = (classId: string, studentId: string): SendRecord | undefined =>
    [...sent].reverse().find((r) => r.classId === classId && r.studentId === studentId);

  const pickTarget = (t: SendTarget) => {
    setTarget(t);
    const def = presets.find((p) => p.target === t && p.isDefault) ?? presets.find((p) => p.target === t);
    if (def) {
      setCurrentPresetId(def.id);
      setBody(def.body);
    } else {
      setCurrentPresetId(null);
      setBody('');
    }
  };

  const pickPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setCurrentPresetId(p.id);
    setTarget(p.target);
    setBody(p.body);
  };

  const handleSaveAsNew = () => {
    if (!target) return;
    const name = newPresetName.trim();
    if (!name) {
      flash('프리셋 이름을 입력하세요.');
      return;
    }
    const id = addPreset({ name, target, body });
    setCurrentPresetId(id);
    setNewPresetName('');
    flash(`'${name}' 프리셋이 저장되었습니다.`);
  };

  const handleUpdateCurrent = () => {
    if (!currentPresetId) return;
    updatePreset(currentPresetId, { body });
    const name = presets.find((p) => p.id === currentPresetId)?.name ?? '';
    flash(`'${name}' 프리셋이 업데이트되었습니다.`);
  };

  const handleDeleteCurrent = () => {
    if (!currentPresetId) return;
    const name = presets.find((p) => p.id === currentPresetId)?.name ?? '';
    if (!confirm(`'${name}' 프리셋을 삭제할까요?`)) return;
    deletePreset(currentPresetId);
    setCurrentPresetId(null);
    flash(`'${name}' 프리셋이 삭제되었습니다.`);
  };

  const handleSend = () => {
    if (!selected || !target) return;
    send({ classId: selected.classId, studentId: selected.studentId, target, body });
    flash(`${targetLabel[target]}에게 문자가 발송되었습니다.`);
    setTarget(null);
    setCurrentPresetId(null);
    setBody('');
  };

  return (
    <div className="report-send-screen">
      <div className="snd-header">
        <div>
          <div className="snd-title">레포트 발송</div>
          <div className="snd-sub">
            생성된 학습 레포트를 학부모/학생에게 문자로 발송합니다. 프리셋으로 자주 쓰는 안내문구를 관리하세요.
          </div>
        </div>
        <button className="btn-ghost sm" onClick={() => { if (confirm('프리셋을 기본 3종으로 초기화할까요?')) resetPresets(); }}>
          ↺ 프리셋 기본값으로
        </button>
      </div>

      <div className="snd-split">
        {/* ───── LEFT: class-grouped sendable students ───── */}
        <aside className="snd-left">
          {mockClasses.map((c) => {
            const list = sendableStudentsFor(c.id, sessions);
            const unsent = list.filter((s) => !isSent(c.id, s.id));
            const done = list.filter((s) => isSent(c.id, s.id));
            return (
              <div key={c.id} className="snd-class-block">
                <div className="snd-class-head">
                  <span className="snd-class-name">{c.name}</span>
                  <span className="snd-class-meta">{c.level}</span>
                </div>
                {list.length === 0 ? (
                  <div className="snd-empty-row">채점 완료된 테스트가 없어 발송 가능한 레포트가 없습니다.</div>
                ) : (
                  <>
                    <div className="snd-group">
                      <div className="snd-group-head unsent">
                        <span className="dot" /> 미발송 <b>{unsent.length}</b>건
                      </div>
                      <div className="snd-row-list">
                        {unsent.map((s) => {
                          const active = selected?.classId === c.id && selected?.studentId === s.id;
                          return (
                            <button
                              key={s.id}
                              className={`snd-stu-row ${active ? 'active' : ''}`}
                              onClick={() => { setSelected({ classId: c.id, studentId: s.id }); setTarget(null); }}
                            >
                              <span className="snd-stu-name">{s.name}</span>
                              <span className="snd-stu-meta">{s.school}</span>
                              <span className="snd-stu-tail">→ 발송</span>
                            </button>
                          );
                        })}
                        {unsent.length === 0 && <div className="snd-empty-row sm">모두 발송 완료</div>}
                      </div>
                    </div>

                    <div className="snd-group">
                      <div className="snd-group-head done">
                        <span className="dot" /> 이미 발송 <b>{done.length}</b>건
                      </div>
                      <div className="snd-row-list">
                        {done.map((s) => {
                          const rec = lastSendFor(c.id, s.id);
                          const active = selected?.classId === c.id && selected?.studentId === s.id;
                          return (
                            <button
                              key={s.id}
                              className={`snd-stu-row done ${active ? 'active' : ''}`}
                              onClick={() => { setSelected({ classId: c.id, studentId: s.id }); setTarget(null); }}
                            >
                              <span className="snd-stu-name">{s.name}</span>
                              <span className="snd-stu-meta">
                                {rec ? `${targetLabel[rec.target]} · ${isoDateOnly(rec.sentAt)}` : ''}
                              </span>
                              <span className="snd-stu-tail done">✓</span>
                            </button>
                          );
                        })}
                        {done.length === 0 && <div className="snd-empty-row sm">아직 없음</div>}
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </aside>

        {/* ───── RIGHT: workflow ───── */}
        <main className="snd-right">
          {!selected && <EmptyRight />}

          {selected && !target && report && (
            <TargetPicker
              report={report}
              onPick={pickTarget}
              lastSend={lastSendFor(selected.classId, selected.studentId)}
            />
          )}

          {selected && target && report && ctx && (
            <Composer
              report={report}
              target={target}
              body={body}
              rendered={substitute(body, ctx)}
              presets={presets}
              currentPresetId={currentPresetId}
              newPresetName={newPresetName}
              flash={savedFlash}
              onPickTarget={pickTarget}
              onPickPreset={pickPreset}
              onChangeBody={setBody}
              onChangeNewPresetName={setNewPresetName}
              onSaveAsNew={handleSaveAsNew}
              onUpdateCurrent={handleUpdateCurrent}
              onDeleteCurrent={handleDeleteCurrent}
              onSend={handleSend}
              onCancel={() => setTarget(null)}
            />
          )}
        </main>
      </div>
    </div>
  );
}

function EmptyRight() {
  return (
    <div className="snd-empty">
      <div className="big">📩</div>
      <div className="snd-empty-title">발송할 학생을 좌측에서 선택하세요</div>
      <div className="snd-empty-sub">
        '미발송' 학생을 클릭하면 학부모/학생/동시 발송 옵션이 나타납니다.<br />
        '이미 발송' 학생을 클릭하면 발송 이력과 재발송이 가능합니다.
      </div>
    </div>
  );
}

function TargetPicker({
  report,
  onPick,
  lastSend,
}: {
  report: NonNullable<ReturnType<typeof buildFullReport>>;
  onPick: (t: SendTarget) => void;
  lastSend?: SendRecord;
}) {
  return (
    <div>
      <StudentBanner report={report} />

      {lastSend && (
        <div className="snd-prev-send">
          <strong>최근 발송:</strong> {targetLabel[lastSend.target]} ·{' '}
          {isoDateOnly(lastSend.sentAt)} {isoToHm(lastSend.sentAt)}
          <span className="snd-prev-hint"> · 아래에서 재발송할 채널을 선택하세요</span>
        </div>
      )}

      <div className="snd-target-grid">
        <button className="snd-target-card" onClick={() => onPick('parent')}>
          <div className="t-ico">👨‍👩‍👧</div>
          <div className="t-name">학부모에게 발송</div>
          <div className="t-sub">학부모 연락처로 정중한 안내문</div>
        </button>
        <button className="snd-target-card" onClick={() => onPick('student')}>
          <div className="t-ico">🧑‍🎓</div>
          <div className="t-name">학생에게 발송</div>
          <div className="t-sub">학생 본인에게 친근한 안내</div>
        </button>
        <button className="snd-target-card highlight" onClick={() => onPick('both')}>
          <div className="t-ico">👨‍👩‍👧 + 🧑‍🎓</div>
          <div className="t-name">학부모/학생 동시 발송</div>
          <div className="t-sub">양쪽 연락처에 동일 안내문 전송</div>
        </button>
      </div>
    </div>
  );
}

function StudentBanner({ report }: { report: NonNullable<ReturnType<typeof buildFullReport>> }) {
  return (
    <div className="snd-stu-banner">
      <div className="b-name">{report.studentName} <span className="b-school">({report.studentSchool})</span></div>
      <div className="b-class">{report.className} · {report.classLevel}</div>
      <div className="b-row">
        <span>기간 <b>{isoDateOnly(report.period.from)} ~ {isoDateOnly(report.period.to)}</b></span>
        <span>평균 <b>{report.avgScore}점</b></span>
        <span>반평균 <b>{report.classAvg}점</b></span>
        <span>성취도 <b>{report.achievement}</b></span>
      </div>
    </div>
  );
}

interface ComposerProps {
  report: NonNullable<ReturnType<typeof buildFullReport>>;
  target: SendTarget;
  body: string;
  rendered: string;
  presets: MessagePreset[];
  currentPresetId: string | null;
  newPresetName: string;
  flash: string | null;
  onPickTarget: (t: SendTarget) => void;
  onPickPreset: (id: string) => void;
  onChangeBody: (b: string) => void;
  onChangeNewPresetName: (n: string) => void;
  onSaveAsNew: () => void;
  onUpdateCurrent: () => void;
  onDeleteCurrent: () => void;
  onSend: () => void;
  onCancel: () => void;
}

function Composer(p: ComposerProps) {
  const variables = [
    '{반이름}', '{학생이름}', '{기간}',
    '{평균점수}', '{반평균}', '{편차}', '{성취도}', '{리포트링크}',
  ];

  const filteredPresets = p.presets.filter((x) => x.target === p.target);
  const otherPresets = p.presets.filter((x) => x.target !== p.target);

  return (
    <div>
      <StudentBanner report={p.report} />

      <div className="snd-target-bar">
        <span className="lbl">발송 채널</span>
        {(['parent', 'student', 'both'] as SendTarget[]).map((t) => (
          <button
            key={t}
            className={`snd-target-chip ${p.target === t ? 'active' : ''}`}
            onClick={() => p.onPickTarget(t)}
          >
            <span>{targetIcon[t]}</span> {targetLabel[t]}
          </button>
        ))}
      </div>

      <section className="td-card">
        <div className="td-card-head">
          <h3 className="td-card-title">📝 메시지 프리셋</h3>
          {p.flash && <span className="snd-flash">{p.flash}</span>}
        </div>

        <div className="snd-preset-row">
          <select
            className="snd-preset-select"
            value={p.currentPresetId ?? ''}
            onChange={(e) => e.target.value && p.onPickPreset(e.target.value)}
          >
            <option value="" disabled>프리셋 선택</option>
            <optgroup label={`${targetLabel[p.target]} 프리셋`}>
              {filteredPresets.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.isDefault ? '★ ' : ''}{x.name}
                </option>
              ))}
              {filteredPresets.length === 0 && <option disabled>저장된 프리셋 없음</option>}
            </optgroup>
            {otherPresets.length > 0 && (
              <optgroup label="다른 채널 프리셋 (불러오면 채널 변경)">
                {otherPresets.map((x) => (
                  <option key={x.id} value={x.id}>
                    [{targetLabel[x.target]}] {x.isDefault ? '★ ' : ''}{x.name}
                  </option>
                ))}
              </optgroup>
            )}
          </select>
          <button
            className="btn-ghost sm"
            onClick={p.onUpdateCurrent}
            disabled={!p.currentPresetId}
          >
            💾 현재 프리셋 업데이트
          </button>
          <button
            className="btn-ghost sm danger"
            onClick={p.onDeleteCurrent}
            disabled={!p.currentPresetId}
          >
            🗑 삭제
          </button>
        </div>

        <div className="snd-preset-row">
          <input
            type="text"
            className="snd-preset-name"
            placeholder="새 프리셋 이름 (예: 학부모용 — 시험기간)"
            value={p.newPresetName}
            onChange={(e) => p.onChangeNewPresetName(e.target.value)}
          />
          <button className="btn-primary" style={{ padding: '6px 14px' }} onClick={p.onSaveAsNew}>
            ＋ 새 프리셋으로 저장
          </button>
        </div>
      </section>

      <div className="snd-compose-grid">
        {/* Phone preview */}
        <section className="td-card snd-phone-card">
          <h3 className="td-card-title">📱 발송 미리보기</h3>
          <div className="phone">
            <div className="phone-notch" />
            <div className="phone-status">
              <span>11:24</span>
              <span>●●●●● 5G</span>
            </div>
            <div className="phone-app-bar">
              <span className="back">‹</span>
              <span className="title">영어비서 학원</span>
              <span className="more">⋯</span>
            </div>
            <div className="phone-thread">
              <div className="bubble in">
                <div className="bubble-body">{p.rendered || '메시지 본문이 비어 있습니다.'}</div>
                <div className="bubble-time">{isoToHm(new Date().toISOString())} · MMS</div>
              </div>
              <div className="bubble in tiny">
                <div className="bubble-body">
                  📎 첨부: 학습 레포트 미리보기 카드 (1MB)
                </div>
              </div>
            </div>
          </div>
          <div className="snd-channel-info">
            대상 채널: <b>{targetLabel[p.target]}</b> · 예상 발송 통신비{' '}
            <b>{p.target === 'both' ? 60 : 30}원</b>
          </div>
        </section>

        {/* Editor */}
        <section className="td-card snd-editor-card">
          <h3 className="td-card-title">✏️ 메시지 본문 편집</h3>
          <textarea
            className="snd-textarea"
            value={p.body}
            onChange={(e) => p.onChangeBody(e.target.value)}
            spellCheck={false}
            rows={12}
          />
          <div className="snd-vars">
            <span className="snd-vars-label">변수 (클릭해 삽입):</span>
            {variables.map((v) => (
              <button
                key={v}
                className="snd-var-chip"
                onClick={() => p.onChangeBody(p.body + v)}
              >
                {v}
              </button>
            ))}
          </div>
        </section>
      </div>

      <div className="snd-send-row">
        <button className="btn-ghost sm" onClick={p.onCancel}>취소</button>
        <button className="btn-primary snd-send-btn" onClick={p.onSend}>
          📨 {targetLabel[p.target]}에게 발송하기
        </button>
      </div>
    </div>
  );
}
