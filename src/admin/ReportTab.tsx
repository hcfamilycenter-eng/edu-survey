// ④ 결과보고서 (인쇄 A4 한 장) — 담당자 의견·개선 계획은 저장돼요
import { useState } from 'react';
import { doc, updateDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import VBars from '../components/VBars';
import ErrorBox from '../components/ErrorBox';
import { db } from '../lib/firebase';
import { QUESTIONS, AGES, ATTENDS, CHANNELS, SCALE } from '../config/questions';
import { avg, fmt1, rateText, todayText, allScores, topRate, nonEmpty, scoresOf } from '../lib/stats';
import { adminError, type FriendlyError } from '../lib/errors';
import type { Cohort, SurveyResponse } from '../lib/types';

function timeText(t?: Timestamp): string {
  if (!t) return '';
  const d = t.toDate();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getMonth() + 1}/${d.getDate()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export default function ReportTab({
  cohort, responses, onSaved,
}: { cohort: Cohort; responses: SurveyResponse[]; onSaved: (patch: Partial<Cohort>) => void }) {
  const [opinion, setOpinion] = useState(cohort.reportOpinion ?? '');
  const [plan, setPlan] = useState(cohort.reportPlan ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<FriendlyError | null>(null);
  const dirty = opinion !== (cohort.reportOpinion ?? '') || plan !== (cohort.reportPlan ?? '');

  async function save() {
    setSaving(true);
    setError(null);
    try {
      await updateDoc(doc(db, 'cohorts', cohort.id), {
        reportOpinion: opinion,
        reportPlan: plan,
        reportSavedAt: serverTimestamp(),
      });
      onSaved({ reportOpinion: opinion, reportPlan: plan, reportSavedAt: Timestamp.now() });
    } catch (err) {
      setError(adminError(err, '의견을 저장'));
    } finally {
      setSaving(false);
    }
  }

  const n = responses.length;
  const overall = avg(allScores(responses));
  const capText = cohort.capacity
    ? `${n}명 (정원 ${cohort.capacity}명, 응답률 ${rateText(n, cohort.capacity)})`
    : `${n}명`;
  const qRows = QUESTIONS.map((q) => {
    const list = scoresOf(responses, q.id);
    return { q, cnt: list.length, a: avg(list), top: topRate(list) };
  });
  const hasOld = qRows.some((row) => row.cnt < n);
  // 주관식은 보고서에 모두 싣되 너무 길면 12개까지
  const nexts = nonEmpty(responses.map((r) => r.nextCourse)).slice(0, 12);
  const goods = nonEmpty(responses.map((r) => r.good)).slice(0, 12);
  const wishes = nonEmpty(responses.map((r) => r.wish)).slice(0, 12);
  // 연령대별 — 3명 미만인 연령대는 익명 보호를 위해 점수를 숨김
  const MIN_GROUP = 3;
  const ageGroups = AGES.map((age) => {
    const list = responses.filter((r) => r.age === age);
    return { age, list, n: list.length, show: list.length >= MIN_GROUP };
  });
  const withChannel = responses.filter((r) => r.channel);
  // 가장 높은·낮은 문항 (답한 사람이 있는 문항만)
  const answered = qRows.filter((row) => row.cnt > 0);
  const best = answered.length ? answered.reduce((a, b) => (b.a > a.a ? b : a)) : null;
  const worst = answered.length ? answered.reduce((a, b) => (b.a < a.a ? b : a)) : null;

  return (
    <div>
      <div className="report-guide no-print">
        <span>아래 두 칸에 의견을 쓰고 [의견 저장]을 누르세요. 인쇄를 누른 뒤 프린터를 PDF로 저장으로 고르면 보고서 파일이 만들어져요.</span>
        <button className="btn primary" onClick={() => window.print()}>인쇄 / PDF 저장</button>
      </div>

      <div className="report-paper report-form">
        {/* 결재란 (12/14 일반 결과보고서 형식) */}
        <table className="approval">
          <tbody>
            <tr><th rowSpan={2} className="approval-head">결<br />재</th><th>담당</th><th>팀장</th><th>센터장</th></tr>
            <tr><td /><td /><td /></tr>
          </tbody>
        </table>

        <h1 className="report-title">{cohort.course} 만족도 조사 결과보고서</h1>
        <p className="report-sub">{cohort.org || '우리 기관'} · {cohort.round} · 작성일 {todayText()}</p>

        <h2 className="report-h">1. 조사 개요</h2>
        <table className="report-table form-table">
          <tbody>
            <tr><th>사업명</th><td>{cohort.course} ({cohort.round})</td><th>기관</th><td>{cohort.org || '우리 기관'}</td></tr>
            <tr><th>교육 기간</th><td>{cohort.start} ~ {cohort.end}</td><th>조사 기간</th><td>{cohort.start} ~ {cohort.closeDate || cohort.end}</td></tr>
            <tr><th>조사 방법</th><td>온라인 설문(카카오톡 링크), 익명</td><th>응답 수</th><td>{capText}</td></tr>
          </tbody>
        </table>

        <h2 className="report-h">2. 조사 결과</h2>
        <h3 className="report-h3">가. 전체 만족도</h3>
        <div className="overall-row">
          <div className="overall-box"><span className="overall-num">{fmt1(overall)}</span><span className="overall-unit">점 / 5점</span><span className="overall-cap">전체 평균</span></div>
          <div className="overall-box"><span className="overall-num">{topRate(allScores(responses))}</span><span className="overall-unit">%</span><span className="overall-cap">만족 비율(4~5점)</span></div>
          <p className="overall-text">
            응답자 {n}명이 5점 척도 {QUESTIONS.length}문항에 답한 결과, 전체 평균은 <b>{fmt1(overall)}점</b>이에요.
            {best && <> 가장 높은 문항은 <b>{best.q.short}({fmt1(best.a)}점)</b>{worst && worst !== best && <>, 가장 낮은 문항은 <b>{worst.q.short}({fmt1(worst.a)}점)</b></>}이에요.</>}
          </p>
        </div>

        <h3 className="report-h3">나. 문항별 만족도</h3>
        <div className="report-chart">
          <VBars items={qRows.map((row) => ({ label: row.q.short, value: row.cnt ? row.a : 0, text: row.cnt ? fmt1(row.a) : '-' }))} max={5} />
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
                  {[5, 4, 3, 2, 1].map((v) => <td key={v}>{list.filter((x) => x === v).length}명</td>)}
                </tr>
              );
            })}
          </tbody>
        </table>
        {hasOld && <p className="report-note">※ ( )안 사람 수: 문항 보강(12/13) 전 응답은 새 문항에 답이 없어 답한 사람만으로 계산함</p>}

        <h3 className="report-h3">다. 응답자 특성</h3>
        <div className="trait-grid">
          <table className="report-table small">
            <thead><tr><th>연령대</th><th>인원</th><th>평균</th></tr></thead>
            <tbody>
              {ageGroups.map((g) => (
                <tr key={g.age}><td>{g.age}</td><td>{g.n}명</td><td>{g.show ? fmt1(avg(allScores(g.list))) : '-'}</td></tr>
              ))}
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

        <h3 className="report-h3">라. 연령대별 문항 만족도</h3>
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
        <p className="report-note">
          ※ 익명 보호를 위해 응답자가 {MIN_GROUP}명 미만인 연령대는 점수를 「-」로 표시함 · 색: 진한 칸 4.5점 이상, 주황 칸 3.5점 미만
        </p>

        <h2 className="report-h">3. 이용자 의견</h2>
        <div className="report-two">
          <div>
            <h4>좋았던 점 ({goods.length}건)</h4>
            {goods.length === 0 ? <p>-</p> : <ul>{goods.map((t, i) => <li key={i}>{t}</li>)}</ul>}
          </div>
          <div>
            <h4>바라는 점 ({wishes.length}건)</h4>
            {wishes.length === 0 ? <p>-</p> : <ul>{wishes.map((t, i) => <li key={i}>{t}</li>)}</ul>}
          </div>
        </div>
        <h4 className="next-h">다음에 배우고 싶은 교육</h4>
        {nexts.length === 0 ? <p>-</p> : <p className="report-next">{nexts.join(' · ')}</p>}

        <h2 className="report-h">4. 종합 의견 및 개선 계획</h2>
        <h3 className="report-h3">가. 담당자 의견</h3>
        <textarea className="report-text" placeholder="결과를 보고 느낀 점을 써 주세요." value={opinion} onChange={(e) => setOpinion(e.target.value)} />

        <h3 className="report-h3">나. 개선 계획</h3>
        <textarea className="report-text" placeholder="다음 회차에 바꿀 점을 써 주세요." value={plan} onChange={(e) => setPlan(e.target.value)} />

        <div className="btn-row save-row no-print">
          <button className="btn primary" onClick={save} disabled={saving || !dirty}>{saving ? '저장 중…' : '의견 저장'}</button>
          {dirty ? (
            <span className="unsaved">저장하지 않은 내용이 있어요</span>
          ) : cohort.reportSavedAt ? (
            <span className="saved">✔ 저장했어요 · {timeText(cohort.reportSavedAt)}</span>
          ) : null}
        </div>
        <div className="no-print"><ErrorBox error={error} /></div>

        <div className="report-sign">위와 같이 만족도 조사 결과를 보고합니다. &nbsp;{todayText()}<br />{cohort.org || '우리 기관'} 담당자 ____________ (인)</div>
      </div>
    </div>
  );
}
