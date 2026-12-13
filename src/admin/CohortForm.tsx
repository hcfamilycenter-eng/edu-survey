// 새 회차 만들기
import { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';

function errCode(err: unknown): string {
  return (err as { code?: string })?.code || '오류';
}

export default function CohortForm({ onSaved, onCancel }: { onSaved: (id: string) => void; onCancel: () => void }) {
  const [org, setOrg] = useState('');
  const [course, setCourse] = useState('정리수납 교육');
  const [round, setRound] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [capacity, setCapacity] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!course.trim() || !round.trim() || !start || !end) {
      setError('별표(*) 칸을 모두 채워 주세요.');
      return;
    }
    setSaving(true);
    try {
      const ref = await addDoc(collection(db, 'cohorts'), {
        org: org.trim(),
        course: course.trim(),
        round: round.trim(),
        start,
        end,
        capacity: capacity ? Number(capacity) : 0,
        createdAt: serverTimestamp(),
      });
      onSaved(ref.id);
    } catch (err) {
      setError('저장하지 못했어요. (' + errCode(err) + ')');
      setSaving(false);
    }
  }

  return (
    <div className="card form-card">
      <h2>새 회차 만들기</h2>
      <div className="form-grid">
        <div>
          <label>기관 이름</label>
          <input placeholder="예: 행복나눔복지관" value={org} onChange={(e) => setOrg(e.target.value)} />
        </div>
        <div>
          <label>과정명 <span className="req">*</span></label>
          <input value={course} onChange={(e) => setCourse(e.target.value)} />
        </div>
        <div>
          <label>회차 이름 <span className="req">*</span></label>
          <input placeholder="예: 2026년 3기" value={round} onChange={(e) => setRound(e.target.value)} />
        </div>
        <div>
          <label>시작일 <span className="req">*</span></label>
          <input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
        </div>
        <div>
          <label>종료일 <span className="req">*</span></label>
          <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
        </div>
        <div>
          <label>정원(명)</label>
          <input type="number" min="0" value={capacity} onChange={(e) => setCapacity(e.target.value)} />
          <div className="hint">응답률 계산에 써요</div>
        </div>
      </div>
      {error && <div className="error-msg">{error}</div>}
      <div className="btn-row">
        <button className="btn primary" onClick={handleSave} disabled={saving}>저장</button>
        <button className="btn" onClick={onCancel}>취소</button>
      </div>
    </div>
  );
}
