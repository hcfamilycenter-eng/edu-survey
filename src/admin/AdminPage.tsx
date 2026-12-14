// 관리 화면 (담당자) — 주소: /admin
import { useEffect, useState } from 'react';
import { signOut, onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection, getDocs, query, where, orderBy, doc, updateDoc, writeBatch, getCountFromServer, onSnapshot,
} from 'firebase/firestore';
import { auth, db, IS_TEST } from '../lib/firebase';
import { isOpen, closedReason, ddayText } from '../lib/closing';
import { groupAvg, fmt1, rateBase } from '../lib/stats';
import { adminError, type FriendlyError } from '../lib/errors';
import type { Cohort, SurveyResponse } from '../lib/types';
import ErrorBox from '../components/ErrorBox';
import ConfirmDialog from '../components/ConfirmDialog';
import LoginPage from './LoginPage';
import CohortForm, { type FormMode } from './CohortForm';
import LinkTab from './LinkTab';
import StatsTab from './StatsTab';
import TextTab from './TextTab';
import ReportTab from './ReportTab';

/** 관리 화면 공통 이름 (과정에 매이지 않음) */
export const ADMIN_TITLE = '교육 만족도 조사 관리';

const TABS = ['① 링크·QR·카톡', '② 통계', '③ 주관식', '④ 결과보고서'];

export default function AdminPage() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [form, setForm] = useState<FormMode | null>(null);
  const [responses, setResponses] = useState<SurveyResponse[]>([]);
  const [tab, setTab] = useState(1);
  const [loadError, setLoadError] = useState<FriendlyError | null>(null);
  const [deleteStep, setDeleteStep] = useState<0 | 1 | 2>(0);
  const [busy, setBusy] = useState(false);
  // 결과보고서 「지난 회차와 비교」용: 같은 기관·같은 과정명의 바로 앞 회차와 그 응답
  const [prev, setPrev] = useState<{ cohort: Cohort; responses: SurveyResponse[] } | null>(null);
  // 회차 목록 카드에 보일 회차별 응답 수 (12/14)
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => onAuthStateChanged(auth, (u) => setUser(u)), []);

  // 「⋯」 메뉴: 바깥을 누르거나 Esc를 누르면 닫힘
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest('.more-wrap')) setMenuOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [menuOpen]);

  // 브라우저 탭 제목: 관리 화면은 공통 이름, ④ 결과보고서를 볼 때는 그 회차 과정명 (PDF로 저장할 때 파일 이름이 됨)
  const titleCohort = cohorts.find((c) => c.id === selectedId);
  useEffect(() => {
    document.title = tab === 4 && titleCohort && !form
      ? `${titleCohort.course} ${titleCohort.round} 만족도 조사 결과보고`
      : ADMIN_TITLE;
  }, [tab, titleCohort, form]);

  async function loadCohorts(selectAfter?: string) {
    try {
      // 회차 목록 (담당자만)
      const snap = await getDocs(query(collection(db, 'cohorts'), orderBy('createdAt', 'desc')));
      const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Cohort, 'id'>) }));
      setCohorts(list);
      // 회차별 응답 수 (문서를 내려받지 않고 숫자만 셈)
      Promise.all(list.map((c) => getCountFromServer(query(collection(db, 'responses'), where('cohortId', '==', c.id)))
        .then((r) => [c.id, r.data().count] as const).catch(() => [c.id, -1] as const)))
        .then((pairs) => setCounts(Object.fromEntries(pairs.filter(([, n]) => n >= 0))));
      if (selectAfter) setSelectedId(selectAfter);
      else if (!list.find((c) => c.id === selectedId)) setSelectedId(list[0]?.id ?? '');
    } catch (err) {
      setLoadError(adminError(err, '회차를 불러오'));
    }
  }

  useEffect(() => {
    if (user) loadCohorts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // 응답 실시간 반영 (12/14) — 고른 회차의 응답을 계속 지켜보고, 새 응답·지운 응답이 바로 화면에 반영돼요.
  // 연결이 끊기면 [다시 연결]로 다시 지켜봐요(reloadKey).
  const [reloadKey, setReloadKey] = useState(0);
  const [reloadedAt, setReloadedAt] = useState('');
  const [live, setLive] = useState<'on' | 'off' | 'wait'>('wait');
  useEffect(() => {
    if (!user || !selectedId) return;
    setResponses([]);
    setLoadError(null);
    setLive('wait');
    const unsub = onSnapshot(
      query(collection(db, 'responses'), where('cohortId', '==', selectedId)),
      (snap) => {
        // 서버에 저장되기 전(이 화면에서 방금 지운 것 등)의 중간 상태는 건너뜀
        if (snap.metadata.hasPendingWrites) return;
        setResponses(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SurveyResponse, 'id'>) })));
        setCounts((m) => ({ ...m, [selectedId]: snap.size }));
        setLive('on');
        const t = new Date();
        setReloadedAt(`${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`);
      },
      (err) => { setLive('off'); setLoadError(adminError(err, '응답을 불러오')); },
    );
    return () => unsub();
  }, [user, selectedId, reloadKey]);

  useEffect(() => {
    setPrev(null);
    const cur = cohorts.find((c) => c.id === selectedId);
    if (!user || !cur || tab !== 4) return;
    const before = cohorts
      .filter((c) => c.id !== cur.id && c.course === cur.course && (c.org || '') === (cur.org || '') && c.start < cur.start)
      .sort((a, b) => (a.start < b.start ? 1 : -1))[0];
    if (!before) return;
    getDocs(query(collection(db, 'responses'), where('cohortId', '==', before.id)))
      .then((snap) => setPrev({ cohort: before, responses: snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SurveyResponse, 'id'>) })) }))
      .catch(() => setPrev(null));
  }, [user, selectedId, tab, cohorts]);

  if (user === undefined) return <p className="center-msg">불러오는 중…</p>;
  if (!user) return <LoginPage />;

  const cohort = cohorts.find((c) => c.id === selectedId);

  function patchCohort(id: string, patch: Partial<Cohort>) {
    setCohorts((list) => list.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }

  // 마감하기 / 다시 열기
  async function setClosed(c: Cohort, closed: boolean) {
    if (!closed && closedReason({ ...c, closed: false }) === 'date') {
      // 마감일이 이미 지났으면 마감일을 새로 정하게 함
      setForm({ kind: 'edit', cohort: c, notice: '설문 마감일이 이미 지났어요. 새 마감일을 정하고 저장하면 다시 열려요.' });
      return;
    }
    setBusy(true);
    setLoadError(null);
    try {
      await updateDoc(doc(db, 'cohorts', c.id), { closed });
      patchCohort(c.id, { closed });
    } catch (err) {
      setLoadError(adminError(err, closed ? '마감' : '다시 열기를'));
    } finally {
      setBusy(false);
    }
  }

  // 시험 모드 끄기 (12/14 관리 화면 경고 띠에서)
  async function setTestMode(c: Cohort, on: boolean) {
    setBusy(true);
    setLoadError(null);
    try {
      await updateDoc(doc(db, 'cohorts', c.id), { testMode: on });
      patchCohort(c.id, { testMode: on });
    } catch (err) {
      setLoadError(adminError(err, '시험 모드 바꾸기를'));
    } finally {
      setBusy(false);
    }
  }

  // 회차 삭제 (응답도 함께)
  async function deleteCohort(c: Cohort) {
    setBusy(true);
    setLoadError(null);
    try {
      const snap = await getDocs(query(collection(db, 'responses'), where('cohortId', '==', c.id)));
      const refs = [...snap.docs.map((d) => d.ref), doc(db, 'cohorts', c.id)];
      for (let i = 0; i < refs.length; i += 450) {
        const batch = writeBatch(db);
        refs.slice(i, i + 450).forEach((r) => batch.delete(r));
        await batch.commit();
      }
      setDeleteStep(0);
      setSelectedId('');
      await loadCohorts();
    } catch (err) {
      setDeleteStep(0);
      setLoadError(adminError(err, '회차를 삭제'));
    } finally {
      setBusy(false);
    }
  }

  const emptyMsg = <div className="card empty">아직 응답이 없어요. ① 탭에서 링크를 카톡으로 보내 보세요.</div>;
  const reason = cohort ? closedReason(cohort) : null;
  const { base: kpiBase, label: kpiBaseLabel } = cohort ? rateBase(cohort.completed, cohort.capacity) : { base: 0, label: '' };

  return (
    <div className="admin">
      {IS_TEST && <div className="test-band no-print">시험용 앱이에요 · 실제 이용자 응답을 받지 마세요</div>}
      <header className="admin-bar no-print">
        <div className="admin-title">{ADMIN_TITLE}</div>
        <div className="admin-user">
          <span>{user.email}</span>
          <button className="btn small light" onClick={() => signOut(auth)}>로그아웃</button>
        </div>
      </header>

      <div className="admin-body">
        <aside className="side no-print">
          <button className="btn primary full" onClick={() => setForm({ kind: 'new' })}>+ 새 회차 만들기</button>
          {cohorts.map((c) => (
            <button
              key={c.id}
              className={'cohort-card' + (c.id === selectedId && !form ? ' active' : '')}
              onClick={() => { setSelectedId(c.id); setForm(null); setTab(1); }}
            >
              <div className="cohort-course">
                {c.course}{' '}
                {isOpen(c) ? <span className="tag open">응답 받는 중</span> : <span className="tag closed">마감됨</span>}
              </div>
              <div className="cohort-sub">{c.round} · {c.start}</div>
              <div className="cohort-meta">
                <span>응답 <b>{counts[c.id] ?? '…'}</b>{c.capacity ? `/${c.capacity}` : ''}명</span>
                <span className={'dday' + (isOpen(c) ? '' : ' off')}>{ddayText(c)}</span>
                {c.testMode === true && <span className="mini-badge test">시험 모드</span>}
              </div>
            </button>
          ))}
        </aside>

        <main className="main">
          <ErrorBox error={loadError} className="no-print" />

          {form ? (
            <CohortForm
              key={form.kind + (form.kind === 'new' ? '' : form.cohort.id)}
              mode={form}
              onSaved={(id) => {
                // 마감일을 새로 정해 다시 여는 경우 「마감하기」 표시도 풂
                const reopen = form.kind === 'edit' && form.notice;
                setForm(null); setTab(1);
                const after = reopen ? updateDoc(doc(db, 'cohorts', id), { closed: false }) : Promise.resolve();
                after.then(() => loadCohorts(id)).catch((err) => setLoadError(adminError(err, '다시 열기를')));
              }}
              onCancel={() => setForm(null)}
            />
          ) : !cohort ? (
            <div className="card empty">왼쪽에서 [+ 새 회차 만들기]를 눌러 회차를 만들어 주세요.</div>
          ) : (
            <>
              {cohort.testMode === true && (
                <div className="test-warn no-print" role="alert">
                  <span>🧪 <b>시험 모드가 켜져 있어요.</b> 같은 휴대폰에서 여러 번 응답할 수 있어요. 시험이 끝나면 꼭 꺼 주세요.</span>
                  <button className="btn small" disabled={busy} onClick={() => setTestMode(cohort, false)}>시험 모드 끄기</button>
                </div>
              )}
              <div className="main-head no-print">
                <div className="head-row">
                  <div className="head-titles">
                    <h2>{cohort.course} <span className="head-round">{cohort.round}</span></h2>
                    <div className="head-sub">
                      {cohort.org && <span>{cohort.org}</span>}
                      <span>교육 {cohort.start} ~ {cohort.end}</span>
                      <span>{cohort.closeDate ? `설문 마감 ${cohort.closeDate} 밤 12시` : '설문 마감일 없음'}</span>
                    </div>
                    <div className="head-badges">
                      {reason === null
                        ? <span className="badge ok">● 응답 받는 중</span>
                        : <span className="badge off">{reason === 'manual' ? '담당자가 마감함' : '마감일이 지나 마감됨'}</span>}
                      {cohort.showLang === true && <span className="badge lang">🌐 모국어 표시</span>}
                      {cohort.testMode === true && <span className="badge test">🧪 시험 모드</span>}
                    </div>
                  </div>
                  <div className="act">
                    <button className="btn small" onClick={() => setForm({ kind: 'edit', cohort })}>수정</button>
                    {reason ? (
                      <button className="btn small" disabled={busy} onClick={() => setClosed(cohort, false)}>다시 열기</button>
                    ) : (
                      <button className="btn small" disabled={busy} onClick={() => setClosed(cohort, true)}>마감하기</button>
                    )}
                    <div className="more-wrap">
                      <button className="btn small more-btn" aria-haspopup="menu" aria-expanded={menuOpen} aria-label="더보기" onClick={() => setMenuOpen((o) => !o)}>⋯</button>
                      {menuOpen && (
                        <div className="more-menu" role="menu" >
                          <button role="menuitem" onClick={() => { setMenuOpen(false); setForm({ kind: 'copy', cohort }); }}>복제해서 새 회차 만들기</button>
                          <button role="menuitem" className="danger-item" onClick={() => { setMenuOpen(false); setDeleteStep(1); }}>회차 삭제</button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="kpi-strip">
                  <div className="kpi"><span className="kpi-label">응답</span><span className="kpi-num">{responses.length}<small>{cohort.capacity ? ` / ${cohort.capacity}명` : '명'}</small></span></div>
                  <div className="kpi">
                    <span className="kpi-label">응답률</span>
                    <span className="kpi-num">{kpiBase ? Math.round((responses.length / kpiBase) * 100) + '%' : '-'}</span>
                    <span className="kpi-sub">{kpiBase ? kpiBaseLabel : '정원 없음'}</span>
                  </div>
                  <div className="kpi"><span className="kpi-label">설문 마감</span><span className={'kpi-num' + (reason ? ' off' : '')}>{ddayText(cohort)}</span></div>
                  <div className="kpi"><span className="kpi-label">평균 만족도</span><span className="kpi-num">{responses.length ? fmt1(groupAvg(responses)) : '-'}<small>{responses.length ? ' / 5점' : ''}</small></span></div>
                </div>
                <div className="tabs">
                  {TABS.map((t, i) => (
                    <button key={t} className={'tab' + (tab === i + 1 ? ' active' : '')} onClick={() => setTab(i + 1)}>
                      {t}
                    </button>
                  ))}
                  <button
                    className={'btn small reload-btn live-' + live}
                    onClick={() => setReloadKey((k) => k + 1)}
                    title={live === 'on' ? '새 응답이 들어오면 새로 고침 없이 바로 반영돼요' : '눌러서 다시 연결해요'}
                  >
                    {live === 'on' ? <><span className="live-dot" aria-hidden="true" />실시간 반영 중</> : live === 'wait' ? '연결 중…' : '↻ 다시 연결'}
                    {live === 'on' && reloadedAt && <span className="muted"> · {reloadedAt} 갱신</span>}
                  </button>
                </div>
              </div>

              {tab === 1 && <LinkTab cohort={cohort} count={responses.length} />}
              {tab === 2 && (responses.length === 0 ? emptyMsg : <StatsTab cohort={cohort} responses={responses} onDeleted={(id) => { setResponses((list) => list.filter((r) => r.id !== id)); setCounts((m) => ({ ...m, [cohort.id]: Math.max(0, (m[cohort.id] ?? 1) - 1) })); }} />)}
              {tab === 3 && (responses.length === 0 ? emptyMsg : <TextTab cohort={cohort} responses={responses} />)}
              {tab === 4 && (responses.length === 0 ? emptyMsg : (
                <ReportTab key={cohort.id} cohort={cohort} responses={responses} prev={prev} onSaved={(p) => patchCohort(cohort.id, p)} />
              ))}
            </>
          )}
        </main>
      </div>

      {cohort && deleteStep === 1 && (
        <ConfirmDialog
          title="이 회차를 지울까요?"
          okText="지우기"
          busy={busy}
          onCancel={() => setDeleteStep(0)}
          onOk={() => (responses.length > 0 ? setDeleteStep(2) : deleteCohort(cohort))}
        >
          <p>{cohort.course} {cohort.round}<br />지운 회차는 되살릴 수 없어요.</p>
        </ConfirmDialog>
      )}
      {cohort && deleteStep === 2 && (
        <ConfirmDialog
          title={`⚠ 응답 ${responses.length}건도 함께 지워져요`}
          okText="모두 지우기"
          busy={busy}
          typeToConfirm={cohort.round}
          onCancel={() => setDeleteStep(0)}
          onOk={() => deleteCohort(cohort)}
        >
          <p>통계·결과보고서도 다시 볼 수 없어요. 필요하면 먼저 ② 통계 탭에서 CSV를 내려받으세요.</p>
        </ConfirmDialog>
      )}
    </div>
  );
}
