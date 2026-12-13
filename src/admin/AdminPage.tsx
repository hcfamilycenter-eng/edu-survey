// 관리 화면 (담당자) — 주소: /admin
import { useEffect, useState } from 'react';
import { signOut, onAuthStateChanged, type User } from 'firebase/auth';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { auth, db, IS_TEST } from '../lib/firebase';
import type { Cohort, SurveyResponse } from '../lib/types';
import LoginPage from './LoginPage';
import CohortForm from './CohortForm';
import LinkTab from './LinkTab';
import StatsTab from './StatsTab';
import TextTab from './TextTab';
import ReportTab from './ReportTab';

const TABS = ['① 링크·QR·카톡', '② 통계', '③ 주관식', '④ 결과보고서'];

function errCode(err: unknown): string {
  return (err as { code?: string })?.code || '오류';
}

export default function AdminPage() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [creating, setCreating] = useState(false);
  const [responses, setResponses] = useState<SurveyResponse[]>([]);
  const [tab, setTab] = useState(1);
  const [loadError, setLoadError] = useState('');

  useEffect(() => onAuthStateChanged(auth, (u) => setUser(u)), []);

  async function loadCohorts(selectAfter?: string) {
    try {
      // 회차 목록 (담당자만)
      const snap = await getDocs(query(collection(db, 'cohorts'), orderBy('createdAt', 'desc')));
      const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Cohort, 'id'>) }));
      setCohorts(list);
      if (selectAfter) setSelectedId(selectAfter);
      else if (!selectedId && list.length > 0) setSelectedId(list[0].id);
    } catch (err) {
      setLoadError('회차를 불러오지 못했어요. (' + errCode(err) + ')');
    }
  }

  useEffect(() => {
    if (user) loadCohorts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    if (!user || !selectedId) return;
    setResponses([]);
    setLoadError('');
    getDocs(query(collection(db, 'responses'), where('cohortId', '==', selectedId)))
      .then((snap) => setResponses(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SurveyResponse, 'id'>) }))))
      .catch((err) => setLoadError('응답을 불러오지 못했어요. (' + errCode(err) + ')'));
  }, [user, selectedId]);

  if (user === undefined) return <p className="center-msg">불러오는 중…</p>;
  if (!user) return <LoginPage />;

  const cohort = cohorts.find((c) => c.id === selectedId);
  const emptyMsg = <div className="card empty">아직 응답이 없어요. ① 탭에서 링크를 카톡으로 보내 보세요.</div>;

  return (
    <div className="admin">
      {IS_TEST && <div className="test-band no-print">시험용 앱이에요 · 실제 이용자 응답을 받지 마세요</div>}
      <header className="admin-bar no-print">
        <div className="admin-title">정리수납 만족도 조사 관리</div>
        <div className="admin-user">
          <span>{user.email}</span>
          <button className="btn small light" onClick={() => signOut(auth)}>로그아웃</button>
        </div>
      </header>

      <div className="admin-body">
        <aside className="side no-print">
          <button className="btn primary full" onClick={() => setCreating(true)}>+ 새 회차 만들기</button>
          {cohorts.map((c) => (
            <button
              key={c.id}
              className={'cohort-card' + (c.id === selectedId && !creating ? ' active' : '')}
              onClick={() => { setSelectedId(c.id); setCreating(false); setTab(1); }}
            >
              <div className="cohort-course">{c.course}</div>
              <div className="cohort-sub">{c.round} · {c.start}</div>
            </button>
          ))}
        </aside>

        <main className="main">
          {loadError && <div className="error-msg no-print">{loadError}</div>}

          {creating ? (
            <CohortForm
              onSaved={(id) => { setCreating(false); setTab(1); loadCohorts(id); }}
              onCancel={() => setCreating(false)}
            />
          ) : !cohort ? (
            <div className="card empty">왼쪽에서 [+ 새 회차 만들기]를 눌러 회차를 만들어 주세요.</div>
          ) : (
            <>
              <div className="main-head no-print">
                <h2>{cohort.course} {cohort.round} · {cohort.start} ~ {cohort.end}</h2>
                <div className="tabs">
                  {TABS.map((t, i) => (
                    <button key={t} className={'tab' + (tab === i + 1 ? ' active' : '')} onClick={() => setTab(i + 1)}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {tab === 1 && <LinkTab cohort={cohort} count={responses.length} />}
              {tab === 2 && (responses.length === 0 ? emptyMsg : <StatsTab cohort={cohort} responses={responses} />)}
              {tab === 3 && (responses.length === 0 ? emptyMsg : <TextTab responses={responses} />)}
              {tab === 4 && (responses.length === 0 ? emptyMsg : <ReportTab cohort={cohort} responses={responses} />)}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
