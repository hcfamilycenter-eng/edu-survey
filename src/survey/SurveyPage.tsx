// 설문 화면 (이용자) — 주소: /?c=회차번호
import { useEffect, useState } from 'react';
import { doc, getDoc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { QUESTIONS, SCALE, AGES, ATTENDS } from '../config/questions';
import type { Cohort } from '../lib/types';
import { isOpen } from '../lib/closing';
import { surveyError, surveyLoadError, type FriendlyError } from '../lib/errors';
import ErrorBox from '../components/ErrorBox';

type Status = 'loading' | 'notfound' | 'loaderror' | 'closed' | 'form' | 'done';

function MessageCard({ icon, title, body }: { icon?: string; title: string; body: string }) {
  return (
    <div className="survey-wrap">
      <div className="card message-card">
        {icon && <div className="thanks-icon">{icon}</div>}
        <h2>{title}</h2>
        <p>{body}</p>
      </div>
    </div>
  );
}

export default function SurveyPage() {
  const cohortId = new URLSearchParams(window.location.search).get('c');
  const [status, setStatus] = useState<Status>('loading');
  const [cohort, setCohort] = useState<Cohort | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [age, setAge] = useState('');
  const [attend, setAttend] = useState('');
  const [good, setGood] = useState('');
  const [wish, setWish] = useState('');
  const [error, setError] = useState<FriendlyError | string | null>(null);
  const [sending, setSending] = useState(false);
  const [loadErr, setLoadErr] = useState<FriendlyError | null>(null);

  useEffect(() => {
    if (!cohortId) {
      setStatus('notfound');
      return;
    }
    // 회차 하나만 읽어요 (회차 목록은 읽지 않음)
    getDoc(doc(db, 'cohorts', cohortId))
      .then((snap) => {
        if (!snap.exists()) {
          setStatus('notfound');
          return;
        }
        const c = { id: snap.id, ...(snap.data() as Omit<Cohort, 'id'>) };
        setCohort(c);
        // 같은 브라우저에서는 한 번만 응답
        if (localStorage.getItem('done_' + cohortId)) setStatus('done');
        else if (!isOpen(c)) setStatus('closed');
        else setStatus('form');
      })
      .catch((err) => {
        // 회차가 없는 게 아니라 불러오지 못한 경우 (연결·권한 오류)
        setLoadErr(surveyLoadError(err));
        setStatus('loaderror');
      });
  }, [cohortId]);

  async function handleSubmit() {
    const allScored = QUESTIONS.every((q) => answers[q.id]);
    if (!allScored || !age || !attend) {
      setError('별표(*) 문항에 모두 답해 주세요.');
      return;
    }
    setError(null);
    setSending(true);
    // 제출 직전에 회차를 다시 읽어, 그 사이 마감됐는지 확인 (팀장 결정 12/13)
    try {
      const snap = await getDoc(doc(db, 'cohorts', cohortId!));
      if (!snap.exists()) {
        setStatus('notfound');
        setSending(false);
        return;
      }
      const fresh = { id: snap.id, ...(snap.data() as Omit<Cohort, 'id'>) };
      setCohort(fresh);
      if (!isOpen(fresh)) {
        setStatus('closed');
        setSending(false);
        window.scrollTo(0, 0);
        return;
      }
    } catch (e) {
      setError(surveyError(e, cohort?.org ?? ''));
      setSending(false);
      return;
    }
    try {
      const data: Record<string, unknown> = { cohortId };
      QUESTIONS.forEach((q) => {
        data[q.id] = answers[q.id];
      });
      data.age = age;
      data.attend = attend;
      data.good = good.slice(0, 200);
      data.wish = wish.slice(0, 200);
      data.createdAt = serverTimestamp();
      await addDoc(collection(db, 'responses'), data);
      localStorage.setItem('done_' + cohortId, '1');
      setStatus('done');
      window.scrollTo(0, 0);
    } catch (e) {
      setError(surveyError(e, cohort?.org ?? ''));
    } finally {
      setSending(false);
    }
  }

  if (status === 'loading') {
    return <div className="survey-wrap"><p className="center-msg">불러오는 중…</p></div>;
  }
  if (status === 'loaderror') {
    return (
      <div className="survey-wrap">
        <div className="card message-card">
          <h2>설문을 불러오지 못했어요</h2>
          <ErrorBox error={loadErr} />
          <button type="button" className="btn primary" onClick={() => window.location.reload()}>새로고침</button>
        </div>
      </div>
    );
  }
  if (status === 'notfound' || !cohort) {
    return <MessageCard title="설문을 찾을 수 없어요" body="받으신 링크가 맞는지 담당자에게 확인해 주세요." />;
  }
  if (status === 'closed') {
    return (
      <MessageCard
        icon="🔒"
        title="마감된 설문이에요"
        body={`${cohort.org ? cohort.org + ' ' : ''}${cohort.course} ${cohort.round} 설문은 ${cohort.closeDate && !cohort.closed ? cohort.closeDate + '에 ' : ''}마감됐어요. 참여해 주셔서 감사합니다.`}
      />
    );
  }
  if (status === 'done') {
    return (
      <MessageCard
        icon="🙏"
        title="응답해 주셔서 감사합니다"
        body="보내 주신 의견은 더 좋은 교육을 만드는 데 소중히 쓰겠습니다."
      />
    );
  }

  return (
    <div className="survey-wrap">
      <header className="survey-head">
        <div className="survey-org">{cohort.org || '우리 기관'}</div>
        <h1>{cohort.course} 만족도 조사</h1>
        <div className="survey-period">
          {cohort.round} · {cohort.start} ~ {cohort.end}
        </div>
      </header>

      <div className="notice">
        이름·전화번호는 묻지 않아요(익명). 응답은 교육을 좋게 만드는 데만 쓰고, 사업이 끝나면 1년 뒤
        지워요. 1분이면 끝나요.
      </div>

      {QUESTIONS.map((q, i) => (
        <div className="card q-card" key={q.id}>
          <div className="q-title">
            {i + 1}. {q.text} <span className="req">*</span>
          </div>
          <div className="scale-row">
            {SCALE.map((label, idx) => {
              const value = idx + 1;
              return (
                <button
                  type="button"
                  key={value}
                  className={'scale-btn' + (answers[q.id] === value ? ' selected' : '')}
                  onClick={() => setAnswers({ ...answers, [q.id]: value })}
                >
                  <span className="scale-num">{value}</span>
                  <span className="scale-label">{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}

      <div className="card q-card">
        <div className="q-title">
          7. 연령대를 골라 주세요. <span className="req">*</span>
        </div>
        <div className="pill-row">
          {AGES.map((a) => (
            <button type="button" key={a} className={'pill' + (age === a ? ' selected' : '')} onClick={() => setAge(a)}>
              {a}
            </button>
          ))}
        </div>
      </div>

      <div className="card q-card">
        <div className="q-title">
          8. 교육에 얼마나 참여하셨나요? <span className="req">*</span>
        </div>
        <div className="pill-row">
          {ATTENDS.map((a) => (
            <button type="button" key={a} className={'pill' + (attend === a ? ' selected' : '')} onClick={() => setAttend(a)}>
              {a}
            </button>
          ))}
        </div>
      </div>

      <div className="card q-card">
        <div className="q-title">9. 좋았던 점을 자유롭게 써 주세요.</div>
        <textarea maxLength={200} placeholder="200자까지" value={good} onChange={(e) => setGood(e.target.value)} />
      </div>

      <div className="card q-card">
        <div className="q-title">10. 바라는 점이나 아쉬웠던 점을 써 주세요.</div>
        <textarea maxLength={200} placeholder="200자까지" value={wish} onChange={(e) => setWish(e.target.value)} />
      </div>

      <ErrorBox error={error} />

      <button type="button" className="submit-btn" onClick={handleSubmit} disabled={sending}>
        {sending ? '보내는 중…' : '제출하기'}
      </button>
    </div>
  );
}
