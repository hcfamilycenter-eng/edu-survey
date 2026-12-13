// 회차 만들기 · 수정 · 복제
import { useState } from 'react';
import { collection, addDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { addDays, closeAtFrom, DEFAULT_CLOSE_DAYS, todayKST } from '../lib/closing';
import { adminError, type FriendlyError } from '../lib/errors';
import ErrorBox from '../components/ErrorBox';
import type { Cohort } from '../lib/types';

export type FormMode =
  | { kind: 'new' }
  | { kind: 'edit'; cohort: Cohort; notice?: string }
  | { kind: 'copy'; cohort: Cohort };

export default function CohortForm({
  mode, onSaved, onCancel,
}: { mode: FormMode; onSaved: (id: string) => void; onCancel: () => void }) {
  const src = mode.kind === 'new' ? null : mode.cohort;
  const isEdit = mode.kind === 'edit';
  const [org, setOrg] = useState(src?.org ?? '');
  const [course, setCourse] = useState(src?.course ?? '');
  const [round, setRound] = useState(isEdit ? src!.round : '');
  const [start, setStart] = useState(isEdit ? src!.start : '');
  const [end, setEnd] = useState(isEdit ? src!.end : '');
  const [closeDate, setCloseDate] = useState(
    isEdit ? src!.closeDate || (src!.end ? addDays(src!.end, DEFAULT_CLOSE_DAYS) : '') : ''
  );
  // 담당자가 마감일을 직접 고치기 전에는 종료일 + 7일로 따라감
  const [closeTouched, setCloseTouched] = useState(isEdit && Boolean(src!.closeDate));
  const [capacity, setCapacity] = useState(src?.capacity ? String(src.capacity) : '');
  const [error, setError] = useState<FriendlyError | string | null>(null);
  const [saving, setSaving] = useState(false);

  function changeEnd(v: string) {
    setEnd(v);
    if (!closeTouched && v) setCloseDate(addDays(v, DEFAULT_CLOSE_DAYS));
  }

  async function handleSave() {
    if (!course.trim() || !round.trim() || !start || !end || !closeDate) {
      setError('별표(*) 칸을 모두 채워 주세요.');
      return;
    }
    if (end < start) {
      setError('종료일이 시작일보다 앞이에요. 날짜를 확인해 주세요.');
      return;
    }
    if (closeDate < end) {
      setError('설문 마감일은 종료일과 같거나 뒤여야 해요.');
      return;
    }
    // 「다시 열기」로 들어왔는데 마감일이 오늘보다 앞이면 저장하지 않음 (팀장 결정 12/13)
    if (mode.kind === 'edit' && mode.notice && closeDate < todayKST()) {
      setError('마감일이 이미 지나 계속 마감돼요. 다시 열려면 설문 마감일을 오늘이나 그 뒤 날짜로 바꿔 주세요.');
      return;
    }
    setSaving(true);
    setError(null);
    const data = {
      org: org.trim(),
      course: course.trim(),
      round: round.trim(),
      start,
      end,
      closeDate,
      closeAt: closeAtFrom(closeDate),
      capacity: capacity ? Number(capacity) : 0,
    };
    try {
      if (isEdit) {
        await updateDoc(doc(db, 'cohorts', src!.id), data);
        onSaved(src!.id);
      } else {
        const ref = await addDoc(collection(db, 'cohorts'), { ...data, closed: false, createdAt: serverTimestamp() });
        onSaved(ref.id);
      }
    } catch (err) {
      setError(adminError(err, '회차를 저장'));
      setSaving(false);
    }
  }

  const title = isEdit ? '회차 수정' : mode.kind === 'copy' ? '회차 복제 — 새 회차 만들기' : '새 회차 만들기';

  return (
    <div className="card form-card">
      <h2>{title}</h2>
      {mode.kind === 'edit' && mode.notice && <div className="info-msg">{mode.notice}</div>}
      {mode.kind === 'copy' && (
        <div className="info-msg">「{src!.round}」의 기관·과정명·정원을 가져왔어요. 회차 이름과 날짜를 새로 넣어 주세요.</div>
      )}
      <div className="form-grid">
        <div>
          <label>기관 이름</label>
          <input placeholder="예: 행복나눔복지관" value={org} onChange={(e) => setOrg(e.target.value)} />
        </div>
        <div>
          <label>과정명 <span className="req">*</span></label>
          <input placeholder="예: 정리수납 교육" value={course} onChange={(e) => setCourse(e.target.value)} />
        </div>
        <div>
          <label>회차 이름 <span className="req">*</span></label>
          <input placeholder="예: 2026년 3기" value={round} onChange={(e) => setRound(e.target.value)} />
        </div>
        <div>
          <label>정원(명)</label>
          <input type="number" min="0" value={capacity} onChange={(e) => setCapacity(e.target.value)} />
          <div className="hint">응답률 계산에 써요</div>
        </div>
        <div>
          <label>시작일 <span className="req">*</span></label>
          <input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
        </div>
        <div>
          <label>종료일 <span className="req">*</span></label>
          <input type="date" value={end} onChange={(e) => changeEnd(e.target.value)} />
        </div>
        <div>
          <label>설문 마감일 <span className="req">*</span></label>
          <input
            type="date"
            value={closeDate}
            onChange={(e) => { setCloseDate(e.target.value); setCloseTouched(true); }}
          />
          <div className="hint">이 날 밤 12시까지 응답을 받아요 (처음엔 종료일 + {DEFAULT_CLOSE_DAYS}일로 채워져요)</div>
        </div>
      </div>
      <ErrorBox error={error} />
      <div className="btn-row">
        <button className="btn primary" onClick={handleSave} disabled={saving}>{saving ? '저장 중…' : '저장'}</button>
        <button className="btn" onClick={onCancel} disabled={saving}>취소</button>
      </div>
    </div>
  );
}
