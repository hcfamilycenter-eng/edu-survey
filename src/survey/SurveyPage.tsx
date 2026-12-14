// 설문 화면 (이용자) — 주소: /?c=회차번호
// 맨 위에서 모국어를 고르면 한국어 아래에 그 언어가 작게 함께 보여요. (응답에는 언어를 기록하지 않아요)
import { useEffect, useState, type ReactNode } from 'react';
import { doc, getDoc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { QUESTIONS, SCALE, AGES, ATTENDS, CHANNELS } from '../config/questions';
import { TRANSLATIONS, LANG_ORDER, detectLang, type LangCode } from '../config/i18n';
import type { Cohort } from '../lib/types';
import { isOpen } from '../lib/closing';
import { surveyError, surveyLoadError, type FriendlyError } from '../lib/errors';
import ErrorBox from '../components/ErrorBox';

type Status = 'loading' | 'notfound' | 'loaderror' | 'closed' | 'form' | 'done';

function MessageCard({ icon, kind = 'info', title, body, note, top, children }: {
  icon?: string; kind?: 'done' | 'closed' | 'info'; title: string; body: string; note?: string;
  top?: ReactNode; children?: ReactNode;
}) {
  return (
    <div className="survey-wrap">
      {top}
      <div className="card message-card">
        <div className={'msg-icon ' + kind} aria-hidden="true">{icon ?? '?'}</div>
        <h2>{title}</h2>
        <p>{body}</p>
        {note && <p className="msg-note">{note}</p>}
        {children}
      </div>
    </div>
  );
}

/** 시험 모드 띠 (시험 모드를 켠 회차에만 보임) */
function TestBand() {
  return <div className="test-mode-band" role="note">시험 모드 — 이 회차는 여러 번 응답할 수 있어요</div>;
}

/** 모국어 한 줄 (고른 언어가 없으면 아무것도 안 보임) */
function Tr({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return <span className="tr">{children}</span>;
}

export default function SurveyPage() {
  const cohortId = new URLSearchParams(window.location.search).get('c');
  const [status, setStatus] = useState<Status>('loading');
  const [cohort, setCohort] = useState<Cohort | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [age, setAge] = useState('');
  const [attend, setAttend] = useState('');
  const [channel, setChannel] = useState('');
  const [good, setGood] = useState('');
  const [wish, setWish] = useState('');
  const [nextCourse, setNextCourse] = useState('');
  const [error, setError] = useState<FriendlyError | string | null>(null);
  const [sending, setSending] = useState(false);
  const [loadErr, setLoadErr] = useState<FriendlyError | null>(null);
  // 모국어 표시는 회차의 스위치(showLang)를 따름. 켜져 있으면 휴대폰 언어로 미리 골라 둠 (바꿀 수 있음)
  const [lang, setLang] = useState<LangCode | ''>('');
  const L = lang ? TRANSLATIONS[lang] : null;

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
        setLang(c.showLang === true ? detectLang() : '');
        // 같은 브라우저에서는 한 번만 응답 (시험 모드를 켠 회차는 여러 번 응답 가능)
        if (localStorage.getItem('done_' + cohortId) && c.testMode !== true) setStatus('done');
        else if (!isOpen(c)) setStatus('closed');
        else setStatus('form');
      })
      .catch((err) => {
        // 회차가 없는 게 아니라 불러오지 못한 경우 (연결·권한 오류)
        setLoadErr(surveyLoadError(err));
        setStatus('loaderror');
      });
  }, [cohortId]);

  // 브라우저 탭 제목도 그 회차 과정명을 따름
  useEffect(() => {
    if (cohort) document.title = `${cohort.course} 만족도 조사`;
  }, [cohort]);

  // 시험 모드: 답을 모두 비우고 처음부터 다시 (저장된 응답은 그대로)
  function startAgain() {
    setAnswers({}); setAge(''); setAttend(''); setChannel('');
    setGood(''); setWish(''); setNextCourse(''); setError(null);
    setStatus('form');
    window.scrollTo(0, 0);
  }

  async function handleSubmit() {
    const allScored = QUESTIONS.every((q) => answers[q.id]);
    if (!allScored || !age || !attend || !channel) {
      setError('별표(*) 문항에 모두 답해 주세요.' + (L ? ' / ' + L.required : ''));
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
      data.channel = channel;
      data.good = good.slice(0, 200);
      data.wish = wish.slice(0, 200);
      data.nextCourse = nextCourse.slice(0, 200);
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
    return <MessageCard icon="?" title="설문을 찾을 수 없어요" body="받으신 링크가 맞는지 담당자에게 확인해 주세요." />;
  }
  if (status === 'closed') {
    return (
      <MessageCard
        icon="!"
        kind="closed"
        title="마감된 설문이에요"
        body={`${cohort.org ? cohort.org + ' ' : ''}${cohort.course} ${cohort.round} 설문은 ${cohort.closeDate && !cohort.closed ? cohort.closeDate + '에 ' : ''}마감됐어요. 참여해 주셔서 감사합니다.`}
      />
    );
  }
  if (status === 'done') {
    const testOn = cohort.testMode === true;
    return (
      <MessageCard
        icon="✓"
        kind="done"
        title="응답해 주셔서 감사합니다"
        body="보내 주신 의견은 더 좋은 교육을 만드는 데 소중히 쓰겠습니다."
        note={testOn ? undefined : '이 창은 닫으셔도 돼요 (같은 휴대폰에서는 다시 응답할 수 없어요)'}
        top={testOn ? <TestBand /> : undefined}
      >
        {testOn && (
          <button type="button" className="submit-btn again-btn" onClick={startAgain}>한 번 더 응답하기 (시험)</button>
        )}
      </MessageCard>
    );
  }

  // 진행 표시: 16문항 중 답한 문항 수 (화면 표시만, 저장과 관계없음)
  const TOTAL_Q = QUESTIONS.length + 6;
  const answered =
    QUESTIONS.filter((q) => typeof answers[q.id] === 'number').length +
    [age, attend, channel, good.trim(), wish.trim(), nextCourse.trim()].filter(Boolean).length;
  const progress = Math.round((answered / TOTAL_Q) * 100);

  const ph = '200자까지' + (L ? ' · ' + L.placeholder : '');
  const choice = (
    list: string[], trList: string[] | undefined, value: string, set: (v: string) => void,
  ) => (
    <div className="pill-row">
      {list.map((a, j) => (
        <button type="button" key={a} className={'pill' + (value === a ? ' selected' : '')} onClick={() => set(a)}>
          {a}
          <Tr>{trList?.[j]}</Tr>
        </button>
      ))}
    </div>
  );

  return (
    <div className="survey-wrap">
      {cohort.testMode === true && <TestBand />}
      {cohort.showLang === true && (
      <div className="lang-card">
        <div className="q-title">모국어를 고르세요<Tr>{L?.pick}</Tr></div>
        <div className="lang-row" role="group" aria-label="모국어 고르기">
          <button type="button" className={'pill' + (lang === '' ? ' selected' : '')} onClick={() => setLang('')}>한국어만</button>
          {LANG_ORDER.map((k) => (
            <button type="button" key={k} lang={k} className={'pill' + (lang === k ? ' selected' : '')} onClick={() => setLang(k)}>
              {TRANSLATIONS[k].name}
            </button>
          ))}
        </div>
      </div>
      )}

      <header className="survey-head">
        <div className="survey-org">{cohort.org || '우리 기관'}</div>
        <h1>{cohort.course} 만족도 조사</h1>
        <div className="survey-period">
          {cohort.round} · {cohort.start} ~ {cohort.end}
        </div>
        <div className="progress" aria-label={`16문항 중 ${answered}문항 답함`}>
          <div className="progress-bar"><div className="progress-fill" style={{ width: progress + '%' }} /></div>
          <span className="progress-text">{answered} / {TOTAL_Q}</span>
        </div>
      </header>

      <div className="notice">
        이름·전화번호는 묻지 않아요(익명). 응답은 교육을 좋게 만드는 데만 쓰고, 사업이 끝나면 1년 뒤
        지워요. 2분이면 끝나요.
        <Tr>{L?.notice}</Tr>
      </div>

      {QUESTIONS.map((q, i) => (
        <div className="card q-card" key={q.id}>
          <div className="q-title">
            {i + 1}. {q.text} <span className="req">*</span>
            <Tr>{L?.q[q.id]}</Tr>
          </div>
          <div className="scale-row">
            {/* 보기 순서: 매우 그렇다(5점)가 맨 위 (12/14 팀장 요청). 저장 값은 그대로 1~5점 */}
            {[4, 3, 2, 1, 0].map((idx, pos) => {
              const label = SCALE[idx];
              const value = idx + 1;
              return (
                <button
                  type="button"
                  key={value}
                  className={'scale-btn' + (answers[q.id] === value ? ' selected' : '')}
                  onClick={() => setAnswers({ ...answers, [q.id]: value })}
                >
                  {/* 화면 번호는 위에서부터 1~5 (12/14 팀장 요청). 저장 점수(value)는 매우 그렇다 = 5점 그대로 */}
                  <span className="scale-num">{pos + 1}</span>
                  <span className="scale-label">{label}</span>
                  <Tr>{L?.scale[idx]}</Tr>
                </button>
              );
            })}
          </div>
        </div>
      ))}

      <div className="card q-card">
        <div className="q-title">11. 연령대를 골라 주세요. <span className="req">*</span><Tr>{L?.ageQ}</Tr></div>
        {choice(AGES, L?.ages, age, setAge)}
      </div>

      <div className="card q-card">
        <div className="q-title">12. 교육에 얼마나 참여하셨나요? <span className="req">*</span><Tr>{L?.attendQ}</Tr></div>
        {choice(ATTENDS, L?.attends, attend, setAttend)}
      </div>

      <div className="card q-card">
        <div className="q-title">13. 이 교육을 어떻게 알게 되셨나요? <span className="req">*</span><Tr>{L?.channelQ}</Tr></div>
        {choice(CHANNELS, L?.channels, channel, setChannel)}
      </div>

      <div className="card q-card">
        <div className="q-title">14. 좋았던 점을 자유롭게 써 주세요.<Tr>{L?.goodQ}</Tr></div>
        <textarea maxLength={200} placeholder={ph} value={good} onChange={(e) => setGood(e.target.value)} />
      </div>

      <div className="card q-card">
        <div className="q-title">15. 바라는 점이나 아쉬웠던 점을 써 주세요.<Tr>{L?.wishQ}</Tr></div>
        <textarea maxLength={200} placeholder={ph} value={wish} onChange={(e) => setWish(e.target.value)} />
      </div>

      <div className="card q-card">
        <div className="q-title">16. 다음에 배우고 싶은 교육이 있으면 써 주세요.<Tr>{L?.nextQ}</Tr></div>
        <textarea maxLength={200} placeholder={ph} value={nextCourse} onChange={(e) => setNextCourse(e.target.value)} />
      </div>

      <ErrorBox error={error} />

      <button type="button" className="submit-btn" onClick={handleSubmit} disabled={sending}>
        {sending ? '보내는 중…' : '제출하기' + (L ? ' · ' + L.submit : '')}
      </button>
    </div>
  );
}
