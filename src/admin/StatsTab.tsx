// ② 통계 (12/14 보완: 계산을 결과보고서와 같게, 주의 문항, 영역별·참여 정도·응답 추이, 점수별 인원표, 응답 하나 지우기)
import { useState } from 'react';
import { doc, deleteDoc } from 'firebase/firestore';
import VBars from '../components/VBars';
import ConfirmDialog from '../components/ConfirmDialog';
import ErrorBox from '../components/ErrorBox';
import { db } from '../lib/firebase';
import { QUESTIONS, AGES, CHANNELS, ATTENDS, SCALE, AREAS } from '../config/questions';
import { avg, fmt1, allScores, scoresOf, topRate, groupAvg, personAvg, rateBase } from '../lib/stats';
import { scoreColor, SCORE_LEGEND } from '../lib/colors';
import { downloadCsv } from '../lib/csv';
import { adminError, type FriendlyError } from '../lib/errors';
import type { Cohort, SurveyResponse } from '../lib/types';

function dayKey(r: SurveyResponse): string {
  if (!r.createdAt || !r.createdAt.toDate) return '';
  const d = r.createdAt.toDate();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function whenText(r: SurveyResponse): string {
  if (!r.createdAt || !r.createdAt.toDate) return '-';
  const d = r.createdAt.toDate();
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function Legend() {
  return (
    <p className="muted color-legend stats-legend">
      그래프 색:
      {SCORE_LEGEND.map((l) => <span key={l.label}><i style={{ background: l.color }} />{l.label}</span>)}
    </p>
  );
}

export default function StatsTab({
  cohort, responses, onDeleted,
}: {
  cohort: Cohort;
  responses: SurveyResponse[];
  /** 응답 하나를 지운 뒤 화면 목록에서도 빼기 */
  onDeleted?: (id: string) => void;
}) {
  const n = responses.length;
  const all = allScores(responses);
  const overall = avg(all);
  const overallTop = topRate(all);
  const { base, label: baseLabel } = rateBase(cohort.completed, cohort.capacity);
  const rate = base ? Math.round((n / base) * 100) + '%' : '-';
  // 보강 문항(q7~q10)에 답하지 않은 옛 응답이 있는지
  const hasOld = responses.some((r) => typeof r.q7 !== 'number');

  const qRows = QUESTIONS.map((q) => {
    const list = scoresOf(responses, q.id);
    return { q, list, cnt: list.length, a: avg(list), top: topRate(list) };
  });

  // ⑧ 주의할 문항: 평균 3.5점 미만이거나 「아니다·전혀 아니다」(1~2점) 응답이 있는 문항
  const warnRows = qRows
    .filter((r) => r.cnt > 0 && (r.a < 3.5 || r.list.some((v) => v <= 2)))
    .map((r) => ({ ...r, low: r.list.filter((v) => v <= 2).length }));

  // ⑥ 영역별
  const areaItems = AREAS.map((ar) => {
    const list: number[] = [];
    ar.ids.forEach((id) => list.push(...scoresOf(responses, id)));
    const a = avg(list);
    return { label: ar.name, value: list.length ? a : 0, text: list.length ? fmt1(a) : '-', color: list.length ? scoreColor(a) : undefined };
  });

  // ①② 연령대별 — 결과보고서와 같은 계산(모든 점수의 평균), 옛 연령대 값은 따로
  const ageItems = AGES.flatMap((age) => {
    const group = responses.filter((r) => r.age === age);
    if (group.length === 0) return [];
    const a = groupAvg(group);
    return [{ label: `${age} (${group.length}명)`, value: a, text: fmt1(a), color: scoreColor(a) }];
  });
  const oldAge = responses.filter((r) => !(AGES as readonly string[]).includes(r.age));
  if (oldAge.length) {
    const a = groupAvg(oldAge);
    ageItems.push({ label: `옛 연령대 (${oldAge.length}명)`, value: a, text: fmt1(a), color: '#94a3b8' });
  }

  const attendCounts = ATTENDS.map((a) => responses.filter((r) => r.attend === a).length);
  const withChannel = responses.filter((r) => r.channel);
  const channelCounts = CHANNELS.map((c) => withChannel.filter((r) => r.channel === c).length);

  // ⑦ 응답 추이 (날짜별 응답 수)
  const days = Array.from(new Set(responses.map(dayKey).filter(Boolean))).sort();
  const dayItems = days.map((d) => {
    const c = responses.filter((r) => dayKey(r) === d).length;
    return { label: d.slice(5).replace('-', '/'), value: c, text: c };
  });
  const maxDay = Math.max(...dayItems.map((d) => d.value), 1);

  // ⑤ 응답 하나 지우기 (확인 2번)
  const [target, setTarget] = useState<SurveyResponse | null>(null);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<FriendlyError | null>(null);
  const ms = (r: SurveyResponse) => (r.createdAt && r.createdAt.toDate ? r.createdAt.toDate().getTime() : 0);
  const sorted = [...responses].sort((a, b) => ms(b) - ms(a)); // 최근 응답이 위로
  async function removeOne() {
    if (!target) return;
    setBusy(true);
    setError(null);
    try {
      await deleteDoc(doc(db, 'responses', target.id));
      onDeleted?.(target.id);
      setTarget(null);
      setStep(0);
    } catch (err) {
      setError(adminError(err, '응답을 지우'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      {warnRows.length > 0 && (
        <div className="card warn-card">
          <h3>⚠ 살펴볼 문항 {warnRows.length}개</h3>
          <ul>
            {warnRows.map((r) => (
              <li key={r.q.id}>
                <b>{r.q.short}</b> 평균 {fmt1(r.a)}점
                {r.low > 0 && <> · 「아니다·전혀 아니다」 {r.low}명</>}
              </li>
            ))}
          </ul>
          <p className="muted small-note">평균 3.5점 미만이거나 「아니다·전혀 아니다」 응답이 있는 문항이에요. 주관식 「바라는 점」과 함께 보세요.</p>
        </div>
      )}

      <div className="stat-cards">
        <div className="card stat"><div className="stat-label">응답 수</div><div className="stat-num">{n}명</div></div>
        <div className="card stat">
          <div className="stat-label">응답률</div><div className="stat-num">{rate}</div>
          <div className="stat-sub">{base ? `${baseLabel} (${base}명)` : '정원·수료 인원 없음'}</div>
        </div>
        <div className="card stat stat-main">
          <svg className="donut" viewBox="0 0 36 36" aria-hidden="true">
            <circle cx="18" cy="18" r="15.9" className="donut-bg" />
            <circle cx="18" cy="18" r="15.9" className="donut-fg" strokeDasharray={`${(overall / 5) * 100} 100`} />
          </svg>
          <div><div className="stat-label">전체 만족도 평균</div><div className="stat-num">{fmt1(overall)}점</div><div className="stat-sub">5점 만점</div></div>
        </div>
        <div className="card stat"><div className="stat-label">만족 비율(4~5점)</div><div className="stat-num">{overallTop}%</div><div className="stat-sub">10문항 전체</div></div>
      </div>

      {hasOld && (
        <div className="info-msg">
          문항을 보강하기 전(12/13 이전)에 받은 응답은 새 문항(사전 안내·이해 쉬움·실천 자신감·전반 만족·알게 된 경로)에 답이 없어요.
          새 문항은 답한 사람만으로 계산하고, 표에 사람 수를 적었어요.
        </div>
      )}
      {oldAge.length > 0 && (
        <div className="info-msg">
          연령대 보기를 바꾸기(12/14) 전 값(40대 이하·70대·80대 이상)으로 답한 {oldAge.length}명은 「옛 연령대」로 따로 보여 줘요.
        </div>
      )}

      <div className="card">
        <h3>문항별 평균 (5점 만점)</h3>
        <VBars
          items={qRows.map((r) => ({
            label: r.cnt < n && r.cnt > 0 ? `${r.q.short} (${r.cnt}명)` : r.q.short,
            value: r.cnt ? r.a : 0, text: r.cnt ? fmt1(r.a) : '-', color: r.cnt ? scoreColor(r.a) : undefined,
          }))}
          max={5}
        />
        <Legend />
      </div>

      <div className="stats-two">
        <div className="card">
          <h3>영역별 만족도</h3>
          <VBars items={areaItems} max={5} />
          <p className="muted small-note">{AREAS.map((ar) => `${ar.name}: ${ar.ids.map((id) => QUESTIONS.find((q) => q.id === id)!.short).join('·')}`).join(' / ')}</p>
        </div>
        <div className="card">
          <h3>연령대별 평균</h3>
          {ageItems.length === 0 ? <p className="muted">-</p> : <VBars items={ageItems} max={5} />}
        </div>
      </div>

      <div className="card">
        <h3>문항별 응답 인원</h3>
        <div className="table-scroll">
          <table className="report-table small q-table stats-table">
            <thead>
              <tr>
                <th className="q-name">문항</th><th>평균</th><th>4~5점</th>
                {[4, 3, 2, 1, 0].map((i) => <th key={i}>{SCALE[i]}</th>)}
              </tr>
            </thead>
            <tbody>
              {qRows.map((r) => (
                <tr key={r.q.id}>
                  <td className="q-name">{r.q.short}{r.cnt < n && r.cnt > 0 ? ` (${r.cnt}명)` : ''}</td>
                  <td><b>{r.cnt ? fmt1(r.a) : '-'}</b></td>
                  <td>{r.cnt ? r.top + '%' : '-'}</td>
                  {[5, 4, 3, 2, 1].map((s) => {
                    const c = r.list.filter((v) => v === s).length;
                    return <td key={s} className={s <= 2 && c > 0 ? 'cell-low' : ''}>{c}명</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="stats-three">
        <div className="card">
          <h3>참여 정도</h3>
          <VBars items={ATTENDS.map((a, i) => ({ label: a, value: attendCounts[i], text: attendCounts[i] }))} max={Math.max(...attendCounts, 1)} unit="명" />
        </div>
        <div className="card">
          <h3>알게 된 경로 {withChannel.length < n && <span className="muted">(답한 {withChannel.length}명)</span>}</h3>
          {withChannel.length === 0 ? (
            <p className="muted">아직 답한 사람이 없어요.</p>
          ) : (
            <VBars items={CHANNELS.map((c, i) => ({ label: c, value: channelCounts[i], text: channelCounts[i] }))} max={Math.max(...channelCounts, 1)} unit="명" />
          )}
        </div>
        <div className="card">
          <h3>날짜별 응답 수</h3>
          {dayItems.length === 0 ? <p className="muted">-</p> : <VBars items={dayItems} max={maxDay} unit="명" />}
        </div>
      </div>

      <button className="btn primary" onClick={() => downloadCsv(cohort, responses)}>엑셀(CSV) 내려받기</button>

      <details className="card resp-list">
        <summary>응답 목록 · 하나씩 지우기 ({n}건)</summary>
        <p className="muted small-note">시험 응답처럼 잘못 들어간 응답만 지우세요. 지운 응답은 되살릴 수 없고, 통계·결과보고서에서 바로 빠져요.</p>
        <div className="table-scroll">
          <table className="report-table small">
            <thead><tr><th>응답 시각</th><th>연령대</th><th>평균</th><th className="q-name">좋았던 점</th><th className="q-name">바라는 점</th><th /></tr></thead>
            <tbody>
              {sorted.map((r) => (
                <tr key={r.id}>
                  <td>{whenText(r)}</td>
                  <td>{r.age || '-'}</td>
                  <td>{fmt1(personAvg(r))}</td>
                  <td className="q-name clip">{r.good || '-'}</td>
                  <td className="q-name clip">{r.wish || '-'}</td>
                  <td><button className="btn small danger" onClick={() => { setTarget(r); setStep(1); }}>지우기</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ErrorBox error={error} />
      </details>

      {target && step === 1 && (
        <ConfirmDialog title="이 응답을 지울까요?" okText="다음" onOk={() => setStep(2)} onCancel={() => { setTarget(null); setStep(0); }}>
          <p>{whenText(target)} · {target.age || '-'} · 평균 {fmt1(personAvg(target))}점</p>
          <p className="muted">좋았던 점: {target.good || '-'} / 바라는 점: {target.wish || '-'}</p>
        </ConfirmDialog>
      )}
      {target && step === 2 && (
        <ConfirmDialog title="⚠ 정말 지울까요? 되살릴 수 없어요" okText="응답 지우기" busy={busy} onOk={removeOne} onCancel={() => { setTarget(null); setStep(0); }}>
          <p>이 응답 1건이 영구히 지워지고, 통계·결과보고서·CSV에서 빠져요.</p>
        </ConfirmDialog>
      )}
    </div>
  );
}
