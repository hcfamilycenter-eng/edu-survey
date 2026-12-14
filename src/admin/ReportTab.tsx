// ④ 결과보고서 — 일반 결과보고서 형식 (12/14, A4 여러 쪽). 담당자 입력값은 회차에 저장돼요
import { useState } from 'react';
import { doc, updateDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import VBars from '../components/VBars';
import A4Pages from '../components/A4Pages';
import { scoreColor } from '../lib/colors';
import ErrorBox from '../components/ErrorBox';
import { db } from '../lib/firebase';
import { QUESTIONS, AGES, ATTENDS, CHANNELS, SCALE, AREAS, TOPICS } from '../config/questions';
import { avg, fmt1, rateText, todayText, allScores, topRate, nonEmpty, scoresOf, groupAvg } from '../lib/stats';
import { adminError, type FriendlyError } from '../lib/errors';
import type { Cohort, SurveyResponse } from '../lib/types';

function timeText(t?: Timestamp): string {
  if (!t) return '';
  const d = t.toDate();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getMonth() + 1}/${d.getDate()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** 영역 하나의 점수 (그 영역 문항에 답한 점수 모두) */
function areaScores(responses: SurveyResponse[], ids: readonly string[]): number[] {
  const out: number[] = [];
  ids.forEach((id) => out.push(...scoresOf(responses, id as never)));
  return out;
}

const numOrUndef = (v: string) => (v.trim() === '' ? undefined : Number(v));
const numText = (v?: number) => (typeof v === 'number' ? String(v) : '');

/** 결과보고서 그래프 색 (12/14 팀장 결정: C안 점수 구간 색) */
export type ChartTheme = 'navy' | 'a' | 'b' | 'c';
const AREA_COLORS = ['#2563eb', '#059669', '#ea580c', '#7c3aed'];
function barColor(theme: ChartTheme, score: number, areaIdx: number): string | undefined {
  if (theme === 'a') return '#0f9b8e';
  if (theme === 'b') return AREA_COLORS[areaIdx] ?? '#64748b';
  if (theme === 'c') return scoreColor(score);
  return undefined;
}

export default function ReportTab({
  cohort, responses, prev, onSaved, chartTheme = 'c',
}: {
  chartTheme?: ChartTheme;
  cohort: Cohort;
  responses: SurveyResponse[];
  /** 같은 기관·과정의 바로 앞 회차와 그 응답 (없으면 null) */
  prev?: { cohort: Cohort; responses: SurveyResponse[] } | null;
  onSaved: (patch: Partial<Cohort>) => void;
}) {
  // 담당자 입력값 (인쇄되지 않는 입력 칸 + 보고서 안 의견 칸)
  const init = {
    opinion: cohort.reportOpinion ?? '',
    plan: cohort.reportPlan ?? '',
    followup: cohort.reportFollowup ?? '',
    targetScore: numText(cohort.targetScore),
    targetRate: numText(cohort.targetRate),
    sessions: numText(cohort.sessions),
    hours: numText(cohort.hours),
    instructor: cohort.instructor ?? '',
    completed: numText(cohort.completed),
    goodTags: cohort.goodTags ?? {},
    wishTags: cohort.wishTags ?? {},
  };
  const [v, setV] = useState(init);
  const set = <K extends keyof typeof init>(k: K, val: (typeof init)[K]) => setV((o) => ({ ...o, [k]: val }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<FriendlyError | null>(null);
  const dirty = JSON.stringify(v) !== JSON.stringify(init);

  async function save() {
    setSaving(true);
    setError(null);
    const patch: Partial<Cohort> = {
      reportOpinion: v.opinion,
      reportPlan: v.plan,
      reportFollowup: v.followup,
      targetScore: numOrUndef(v.targetScore),
      targetRate: numOrUndef(v.targetRate),
      sessions: numOrUndef(v.sessions),
      hours: numOrUndef(v.hours),
      instructor: v.instructor.trim(),
      completed: numOrUndef(v.completed),
      goodTags: v.goodTags,
      wishTags: v.wishTags,
    };
    // Firestore는 undefined를 받지 않으므로 빈 숫자 칸은 지움(null)
    const data: Record<string, unknown> = { reportSavedAt: serverTimestamp() };
    Object.entries(patch).forEach(([k, val]) => { data[k] = val === undefined ? null : val; });
    try {
      await updateDoc(doc(db, 'cohorts', cohort.id), data);
      onSaved({ ...patch, reportSavedAt: Timestamp.now() });
    } catch (err) {
      setError(adminError(err, '보고서 내용을 저장'));
    } finally {
      setSaving(false);
    }
  }

  const n = responses.length;
  const overallList = allScores(responses);
  const overall = avg(overallList);
  const overallTop = topRate(overallList);
  const completed = numOrUndef(v.completed);
  const base = completed || cohort.capacity || 0;
  const capText = completed
    ? `${n}명 (수료 ${completed}명 대비 응답률 ${rateText(n, completed)})`
    : cohort.capacity
      ? `${n}명 (정원 ${cohort.capacity}명 대비 응답률 ${rateText(n, cohort.capacity)})`
      : `${n}명`;
  const qRows = QUESTIONS.map((q) => {
    const list = scoresOf(responses, q.id);
    return { q, cnt: list.length, a: avg(list), top: topRate(list) };
  });
  const hasOld = qRows.some((row) => row.cnt < n);
  const answered = qRows.filter((row) => row.cnt > 0);
  const best = answered.length ? answered.reduce((a, b) => (b.a > a.a ? b : a)) : null;
  const worst = answered.length ? answered.reduce((a, b) => (b.a < a.a ? b : a)) : null;

  // 1. 성과지표
  const tScore = numOrUndef(v.targetScore);
  const tRate = numOrUndef(v.targetRate);
  const kpis = [
    { name: '전체 만족도', target: tScore, actual: overall, unit: '점', show: fmt1(overall) },
    { name: '만족 비율(4~5점)', target: tRate, actual: overallTop, unit: '%', show: String(overallTop) },
  ];

  // 2. 영역별
  const areaRows = AREAS.map((ar) => {
    const list = areaScores(responses, ar.ids);
    return { ...ar, a: avg(list), top: topRate(list), cnt: list.length, names: ar.ids.map((id) => QUESTIONS.find((q) => q.id === id)!.short) };
  });

  // 3. 지난 회차 비교
  const prevRows = prev
    ? [
        { name: '전체 만족도', before: avg(allScores(prev.responses)), now: overall, unit: '점' },
        ...AREAS.map((ar) => ({ name: ar.name, before: avg(areaScores(prev.responses, ar.ids)), now: avg(areaScores(responses, ar.ids)), unit: '점' })),
      ]
    : [];
  const prevTop = prev ? topRate(allScores(prev.responses)) : 0;

  // 4. 해석 주의
  const rateNum = base ? Math.round((n / base) * 100) : null;
  const cautions: string[] = [];
  if (n < 20) cautions.push(`응답자가 ${n}명으로 적어 한두 사람의 답에 따라 평균이 크게 달라질 수 있어요.`);
  if (rateNum !== null && rateNum < 70) cautions.push(`응답률이 ${rateNum}%라 응답하지 않은 분들의 의견은 반영되지 않았어요.`);
  if (hasOld) cautions.push('문항 보강(12/13) 전 응답은 새 문항에 답이 없어, 해당 문항은 답한 사람만으로 계산했어요.');
  cautions.push('익명 설문이라 같은 분이 여러 번 응답했는지는 확인할 수 없어요(같은 휴대폰은 한 번만 응답).');

  // 연령대별 — 3명 미만인 연령대는 익명 보호를 위해 점수를 숨김
  const MIN_GROUP = 3;
  const ageGroups = AGES.map((age) => {
    const list = responses.filter((r) => r.age === age);
    return { age, list, n: list.length, show: list.length >= MIN_GROUP };
  });
  const withChannel = responses.filter((r) => r.channel);
  // 12/14 연령대를 20~60대로 바꾸기 전 값(40대 이하·70대·80대 이상)으로 저장된 응답
  const oldAgeCount = responses.filter((r) => !(AGES as readonly string[]).includes(r.age)).length;

  // 주관식 (12개까지) + 주제 묶기
  const goodItems = responses.filter((r) => r.good && r.good.trim()).slice(0, 12);
  const wishItems = responses.filter((r) => r.wish && r.wish.trim()).slice(0, 12);
  const nexts = nonEmpty(responses.map((r) => r.nextCourse)).slice(0, 12);
  const topicCount = (tags: Record<string, string>, items: SurveyResponse[], t: string) => items.filter((r) => tags[r.id] === t).length;
  const untagged = goodItems.filter((r) => !v.goodTags[r.id]).length + wishItems.filter((r) => !v.wishTags[r.id]).length;

  const sign = (d: number) => (Math.abs(d) < 0.05 ? '–' : d > 0 ? `▲ ${fmt1(d)}` : `▼ ${fmt1(-d)}`);

  const saveRow = (
    <div className="btn-row save-row no-print">
      <button className="btn primary" onClick={save} disabled={saving || !dirty}>{saving ? '저장 중…' : '보고서 내용 저장'}</button>
      {dirty ? (
        <span className="unsaved">저장하지 않은 내용이 있어요</span>
      ) : cohort.reportSavedAt ? (
        <span className="saved">✔ 저장했어요 · {timeText(cohort.reportSavedAt)}</span>
      ) : null}
    </div>
  );

  const tagSelect = (kind: 'goodTags' | 'wishTags', r: SurveyResponse) => (
    <select
      className="tag-select no-print"
      aria-label="주제 고르기"
      value={v[kind][r.id] ?? ''}
      onChange={(e) => set(kind, { ...v[kind], [r.id]: e.target.value })}
    >
      <option value="">주제 고르기</option>
      {TOPICS.map((t) => <option key={t} value={t}>{t}</option>)}
    </select>
  );
  const tagText = (kind: 'goodTags' | 'wishTags', r: SurveyResponse) =>
    v[kind][r.id] ? <span className="tag-print">[{v[kind][r.id]}]</span> : null;

  const blocks = [
    <>
        <table className="approval">
          <tbody>
            <tr><th rowSpan={2} className="approval-head">결<br />재</th><th>담당</th><th>팀장</th><th>센터장</th></tr>
            <tr><td /><td /><td /></tr>
          </tbody>
        </table>

        <h1 className="report-title">{cohort.course} 만족도 조사 결과보고서</h1>
        <p className="report-sub">{cohort.org || '우리 기관'} · {cohort.round} · 작성일 {todayText()}</p>
    </>,
    <>
        <h2 className="report-h">1. 사업 및 조사 개요</h2>
        <table className="report-table form-table">
          <tbody>
            <tr><th>사업명</th><td>{cohort.course} ({cohort.round})</td><th>기관</th><td>{cohort.org || '우리 기관'}</td></tr>
            <tr><th>교육 기간</th><td>{cohort.start} ~ {cohort.end}</td><th>교육 규모</th><td>{v.sessions ? `${v.sessions}회기` : '-'}{v.hours ? ` · 총 ${v.hours}시간` : ''}</td></tr>
            <tr><th>강사</th><td>{v.instructor.trim() || '-'}</td><th>참여 인원</th><td>{cohort.capacity ? `정원 ${cohort.capacity}명` : '-'}{completed ? ` · 수료 ${completed}명` : ''}</td></tr>
            <tr><th>조사 기간</th><td>{cohort.start} ~ {cohort.closeDate || cohort.end}</td><th>조사 방법</th><td>온라인 설문(카카오톡 링크), 익명</td></tr>
            <tr><th>응답 수</th><td colSpan={3}>{capText}</td></tr>
          </tbody>
        </table>
        <div className="caution-box">
          <b>※ 해석 시 유의할 점</b>
          <ul>{cautions.map((c, i) => <li key={i}>{c}</li>)}</ul>
        </div>
    </>,
    <>
        <h2 className="report-h">2. 조사 결과</h2>
        <h3 className="report-h3">가. 성과지표 달성</h3>
        <table className="report-table small kpi-table">
          <thead><tr><th className="q-name">성과지표</th><th>목표</th><th>실적</th><th>달성 여부</th></tr></thead>
          <tbody>
            {kpis.map((k) => (
              <tr key={k.name}>
                <td className="q-name">{k.name}</td>
                <td>{typeof k.target === 'number' ? `${k.unit === '점' ? fmt1(k.target) : k.target}${k.unit} 이상` : '미입력'}</td>
                <td><b>{k.show}{k.unit}</b></td>
                <td>{typeof k.target === 'number'
                  ? (k.actual >= k.target ? <span className="pill-ok">달성</span> : <span className="pill-no">미달</span>)
                  : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
    </>,
    <>
        <h3 className="report-h3">나. 전체 만족도</h3>
        <div className="overall-row">
          <div className="overall-box"><span className="overall-num">{fmt1(overall)}</span><span className="overall-unit">점 / 5점</span><span className="overall-cap">전체 평균</span></div>
          <div className="overall-box"><span className="overall-num">{overallTop}</span><span className="overall-unit">%</span><span className="overall-cap">만족 비율(4~5점)</span></div>
          <p className="overall-text">
            응답자 {n}명이 5점 척도 {QUESTIONS.length}문항에 답한 결과, 전체 평균은 <b>{fmt1(overall)}점</b>이에요.
            {best && <> 가장 높은 문항은 <b>{best.q.short}({fmt1(best.a)}점)</b>{worst && worst !== best && <>, 가장 낮은 문항은 <b>{worst.q.short}({fmt1(worst.a)}점)</b></>}이에요.</>}
          </p>
        </div>
    </>,
    <>
        <h3 className="report-h3">다. 영역별 만족도</h3>
        <div className="area-row">
          <div className="report-chart area-chart">
            <VBars items={areaRows.map((r, i) => ({ label: r.name, value: r.cnt ? r.a : 0, text: r.cnt ? fmt1(r.a) : '-', color: barColor(chartTheme, r.a, i) }))} max={5} />
          </div>
          <table className="report-table small area-table">
            <thead><tr><th className="q-name">영역</th><th className="q-name">포함 문항</th><th>평균</th><th>4~5점</th></tr></thead>
            <tbody>
              {areaRows.map((r) => (
                <tr key={r.name}><td className="q-name"><b>{r.name}</b></td><td className="q-name">{r.names.join(', ')}</td><td><b>{r.cnt ? fmt1(r.a) : '-'}</b></td><td>{r.cnt ? r.top + '%' : '-'}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        {chartTheme === 'c' && (
          <p className="report-note color-legend">
            그래프 색:
            <span><i style={{ background: '#15803d' }} />4.5점 이상</span>
            <span><i style={{ background: '#4ade80' }} />4.0~4.5점</span>
            <span><i style={{ background: '#facc15' }} />3.5~4.0점</span>
            <span><i style={{ background: '#f97316' }} />3.5점 미만</span>
          </p>
        )}
    </>,
    <>
        <h3 className="report-h3">라. 문항별 만족도</h3>
        <div className="report-chart">
          <VBars items={qRows.map((row) => ({ label: row.q.short, value: row.cnt ? row.a : 0, text: row.cnt ? fmt1(row.a) : '-', color: barColor(chartTheme, row.a, AREAS.findIndex((ar) => ar.ids.includes(row.q.id))) }))} max={5} />
        </div>
        <table className="report-table small q-table">
          <thead>
            <tr>
              <th className="q-name">문항</th><th>평균</th><th>4~5점</th>
              {[4, 3, 2, 1, 0].map((i) => <th key={i}>{SCALE[i]}</th>)}
            </tr>
          </thead>
          <tbody>
            {qRows.map((row) => {
              const list = scoresOf(responses, row.q.id);
              return (
                <tr key={row.q.id}>
                  <td className="q-name">{row.q.short}{row.cnt < n && row.cnt > 0 ? ` (${row.cnt}명)` : ''}</td>
                  <td><b>{row.cnt ? fmt1(row.a) : '-'}</b></td>
                  <td>{row.cnt ? row.top + '%' : '-'}</td>
                  {[5, 4, 3, 2, 1].map((s) => <td key={s}>{list.filter((x) => x === s).length}명</td>)}
                </tr>
              );
            })}
          </tbody>
        </table>
    </>,
    <>
        <h3 className="report-h3">마. 응답자 특성</h3>
        <div className="trait-grid">
          <table className="report-table small">
            <thead><tr><th>연령대</th><th>인원</th><th>평균</th></tr></thead>
            <tbody>
              {ageGroups.map((g) => (
                <tr key={g.age}><td>{g.age}</td><td>{g.n}명</td><td>{g.show ? fmt1(groupAvg(g.list)) : '-'}</td></tr>
              ))}
              {oldAgeCount > 0 && <tr><td>옛 연령대*</td><td>{oldAgeCount}명</td><td>-</td></tr>}
            </tbody>
          </table>
          <table className="report-table small">
            <thead><tr><th>참여 정도</th><th>인원</th></tr></thead>
            <tbody>
              {ATTENDS.map((a) => <tr key={a}><td>{a}</td><td>{responses.filter((r) => r.attend === a).length}명</td></tr>)}
            </tbody>
          </table>
          <table className="report-table small">
            <thead><tr><th>알게 된 경로</th><th>인원</th></tr></thead>
            <tbody>
              {CHANNELS.map((c) => <tr key={c}><td>{c}</td><td>{responses.filter((r) => r.channel === c).length}명</td></tr>)}
              {withChannel.length < n && <tr><td>답 없음</td><td>{n - withChannel.length}명</td></tr>}
            </tbody>
          </table>
        </div>
    </>,
    <>
        <h3 className="report-h3">바. 연령대별 문항 만족도</h3>
        <table className="report-table small age-table">
          <thead>
            <tr><th className="q-name">문항</th>{ageGroups.map((g) => <th key={g.age}>{g.age}<span className="th-n">({g.n}명)</span></th>)}</tr>
          </thead>
          <tbody>
            {qRows.map((row) => (
              <tr key={row.q.id}>
                <td className="q-name">{row.q.short}</td>
                {ageGroups.map((g) => {
                  const list = scoresOf(g.list, row.q.id);
                  const a = avg(list);
                  return (
                    <td key={g.age} className={g.show && list.length ? (a < 3.5 ? 'cell-low' : a >= 4.5 ? 'cell-high' : '') : ''}>
                      {g.show && list.length ? fmt1(a) : '-'}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="report-note">※ 익명 보호를 위해 응답자가 {MIN_GROUP}명 미만인 연령대는 점수를 「-」로 표시함 · 색: 진한 칸 4.5점 이상, 주황 칸 3.5점 미만{oldAgeCount > 0 ? ` · *연령대 보기를 바꾸기(12/14) 전 값으로 답한 ${oldAgeCount}명은 연령대별 표에서 빠짐` : ''}</p>
    </>,
    <>
        <h3 className="report-h3">사. 지난 회차와 비교</h3>
        {!prev ? (
          <p className="report-empty">같은 기관·같은 과정명으로 앞선 회차가 없어 비교하지 않았어요.</p>
        ) : (
          <table className="report-table small cmp-table">
            <thead>
              <tr><th className="q-name">구분</th><th>지난 회차<span className="th-n">{prev.cohort.round} · {prev.responses.length}명</span></th><th>이번 회차<span className="th-n">{cohort.round} · {n}명</span></th><th>변화</th></tr>
            </thead>
            <tbody>
              {prevRows.map((r) => (
                <tr key={r.name}>
                  <td className="q-name">{r.name === '전체 만족도' ? <b>{r.name}</b> : `영역: ${r.name}`}</td>
                  <td>{prev.responses.length ? fmt1(r.before) + r.unit : '-'}</td>
                  <td><b>{fmt1(r.now)}{r.unit}</b></td>
                  <td className={r.now - r.before >= 0.05 ? 'up' : r.now - r.before <= -0.05 ? 'down' : ''}>{prev.responses.length ? sign(r.now - r.before) : '-'}</td>
                </tr>
              ))}
              <tr>
                <td className="q-name">만족 비율(4~5점)</td>
                <td>{prev.responses.length ? prevTop + '%' : '-'}</td>
                <td><b>{overallTop}%</b></td>
                <td className={overallTop > prevTop ? 'up' : overallTop < prevTop ? 'down' : ''}>{prev.responses.length ? (overallTop === prevTop ? '–' : `${overallTop > prevTop ? '▲' : '▼'} ${Math.abs(overallTop - prevTop)}%p`) : '-'}</td>
              </tr>
            </tbody>
          </table>
        )}
    </>,
    <>
        <h2 className="report-h">3. 이용자 의견</h2>
        <div className="report-two">
          <div>
            <h4>좋았던 점 ({goodItems.length}건)</h4>
            {goodItems.length === 0 ? <p>-</p> : (
              <ul className="opinion-list">{goodItems.map((r) => <li key={r.id}>{r.good} {tagText('goodTags', r)}</li>)}</ul>
            )}
          </div>
          <div>
            <h4>바라는 점 ({wishItems.length}건)</h4>
            {wishItems.length === 0 ? <p>-</p> : (
              <ul className="opinion-list">{wishItems.map((r) => <li key={r.id}>{r.wish} {tagText('wishTags', r)}</li>)}</ul>
            )}
          </div>
        </div>
    </>,
    <>
        <h4 className="next-h">다음에 배우고 싶은 교육</h4>
        {nexts.length === 0 ? <p>-</p> : <p className="report-next">{nexts.join(' · ')}</p>}
        <h4 className="next-h">주제별 의견 수 <span className="muted small-note">(담당자가 고른 주제 기준)</span></h4>
        <table className="report-table small topic-table">
          <thead><tr><th className="q-name">구분</th>{TOPICS.map((t) => <th key={t}>{t}</th>)}<th>미분류</th></tr></thead>
          <tbody>
            <tr><td className="q-name">좋았던 점</td>{TOPICS.map((t) => <td key={t}>{topicCount(v.goodTags, goodItems, t)}</td>)}<td>{goodItems.filter((r) => !v.goodTags[r.id]).length}</td></tr>
            <tr><td className="q-name">바라는 점</td>{TOPICS.map((t) => <td key={t}>{topicCount(v.wishTags, wishItems, t)}</td>)}<td>{wishItems.filter((r) => !v.wishTags[r.id]).length}</td></tr>
          </tbody>
        </table>
    </>,
    <>
        <h2 className="report-h">4. 종합 의견 및 개선 계획</h2>
        <h3 className="report-h3">가. 지난 회차 개선 계획 이행</h3>
        {prev && prev.cohort.reportPlan ? (
          <div className="prev-plan"><b>지난 회차({prev.cohort.round}) 개선 계획</b><p>{prev.cohort.reportPlan}</p></div>
        ) : (
          <p className="report-empty">{prev ? `지난 회차(${prev.cohort.round})에 적은 개선 계획이 없어요.` : '앞선 회차가 없어요.'}</p>
        )}
        <textarea className="report-text" placeholder="지난 회차 개선 계획을 이번 회차에 어떻게 반영했는지 써 주세요." value={v.followup} onChange={(e) => set('followup', e.target.value)} />
    </>,
    <>
        <h3 className="report-h3">나. 담당자 의견</h3>
        <textarea className="report-text" placeholder="결과를 보고 느낀 점을 써 주세요." value={v.opinion} onChange={(e) => set('opinion', e.target.value)} />
    </>,
    <>
        <h3 className="report-h3">다. 개선 계획</h3>
        <textarea className="report-text" placeholder="다음 회차에 바꿀 점을 써 주세요." value={v.plan} onChange={(e) => set('plan', e.target.value)} />
    </>,
    <>
        <div className="report-sign">위와 같이 만족도 조사 결과를 보고합니다. &nbsp;{todayText()}<br />{cohort.org || '우리 기관'} 담당자 ____________ (인)</div>
    </>,
  ];

  return (
    <div>
      <div className="report-guide no-print">
        <span>아래 「보고서 입력」과 보고서 안의 의견 칸을 채우고 [보고서 내용 저장]을 누르세요. 인쇄를 누른 뒤 프린터를 PDF로 저장으로 고르면 보고서 파일이 만들어져요.</span>
        <button className="btn primary" onClick={() => window.print()}>인쇄 / PDF 저장</button>
      </div>

      <div className="card report-input no-print">
        <h3>보고서 입력 <span className="muted">(이 칸은 인쇄되지 않아요)</span></h3>
        <div className="input-grid">
          <div><label>목표 만족도(점)</label><input type="number" step="0.1" min="1" max="5" placeholder="예: 4.0" value={v.targetScore} onChange={(e) => set('targetScore', e.target.value)} /></div>
          <div><label>목표 만족 비율(%)</label><input type="number" min="0" max="100" placeholder="예: 80" value={v.targetRate} onChange={(e) => set('targetRate', e.target.value)} /></div>
          <div><label>회기 수</label><input type="number" min="0" placeholder="예: 4" value={v.sessions} onChange={(e) => set('sessions', e.target.value)} /></div>
          <div><label>총 교육 시간(시간)</label><input type="number" min="0" placeholder="예: 8" value={v.hours} onChange={(e) => set('hours', e.target.value)} /></div>
          <div><label>강사</label><input placeholder="예: 홍길동" value={v.instructor} onChange={(e) => set('instructor', e.target.value)} /></div>
          <div><label>수료 인원(명)</label><input type="number" min="0" placeholder="비우면 정원으로 응답률 계산" value={v.completed} onChange={(e) => set('completed', e.target.value)} /></div>
        </div>
        {(goodItems.length > 0 || wishItems.length > 0) && (
          <div className="tag-pick">
            <h4>주관식 주제 고르기 {untagged > 0 && <span className="unsaved">· 아직 고르지 않은 의견 {untagged}건</span>}</h4>
            <div className="tag-pick-grid">
              <div>
                <b>좋았던 점</b>
                <ul>{goodItems.map((r) => <li key={r.id}><span>{r.good}</span>{tagSelect('goodTags', r)}</li>)}</ul>
              </div>
              <div>
                <b>바라는 점</b>
                <ul>{wishItems.map((r) => <li key={r.id}><span>{r.wish}</span>{tagSelect('wishTags', r)}</li>)}</ul>
              </div>
            </div>
          </div>
        )}
        {saveRow}
      </div>

      <A4Pages className="report-form" blocks={blocks} />
      {saveRow}
      <div className="no-print"><ErrorBox error={error} /></div>
    </div>
  );
}
