// ④ 결과보고서 (인쇄 A4 한 장)
import { useState } from 'react';
import VBars from '../components/VBars';
import { QUESTIONS } from '../config/questions';
import { avg, fmt1, rateText, todayText, allScores, topRate, nonEmpty } from '../lib/stats';
import type { Cohort, SurveyResponse } from '../lib/types';

export default function ReportTab({ cohort, responses }: { cohort: Cohort; responses: SurveyResponse[] }) {
  // 담당자 의견·개선 계획 — 저장은 1단계 ①에서 추가 예정
  const [opinion, setOpinion] = useState('');
  const [plan, setPlan] = useState('');
  const n = responses.length;
  const overall = avg(allScores(responses));
  const capText = cohort.capacity
    ? `${n}명 (정원 ${cohort.capacity}명, 응답률 ${rateText(n, cohort.capacity)})`
    : `${n}명`;
  const qRows = QUESTIONS.map((q) => {
    const list = responses.map((r) => r[q.id]);
    return { q, a: avg(list), top: topRate(list, n) };
  });
  const goods = nonEmpty(responses.map((r) => r.good)).slice(0, 4);
  const wishes = nonEmpty(responses.map((r) => r.wish)).slice(0, 4);

  return (
    <div>
      <div className="report-guide no-print">
        <span>아래 두 칸에 의견을 쓰고 인쇄를 누른 뒤, 프린터를 PDF로 저장으로 고르면 보고서 파일이 만들어져요.</span>
        <button className="btn primary" onClick={() => window.print()}>인쇄 / PDF 저장</button>
      </div>

      <div className="report-paper">
        <h1 className="report-title">{cohort.course} 만족도 조사 결과보고</h1>
        <table className="report-table">
          <tbody>
            <tr><th>사업명</th><td>{cohort.course} ({cohort.round})</td></tr>
            <tr><th>기관</th><td>{cohort.org || '우리 기관'}</td></tr>
            <tr><th>교육 기간</th><td>{cohort.start} ~ {cohort.end}</td></tr>
            <tr><th>조사 방법</th><td>온라인 설문(카카오톡 링크), 익명</td></tr>
            <tr><th>응답 수</th><td>{capText}</td></tr>
            <tr><th>전체 만족도</th><td>{fmt1(overall)}점 / 5점</td></tr>
          </tbody>
        </table>

        <h2 className="report-h">1. 문항별 결과</h2>
        <div className="report-two">
          <table className="report-table small">
            <thead><tr><th>문항</th><th>평균</th><th>4~5점 비율</th></tr></thead>
            <tbody>
              {qRows.map((row) => (
                <tr key={row.q.id}><td>{row.q.short}</td><td>{fmt1(row.a)}</td><td>{row.top}%</td></tr>
              ))}
            </tbody>
          </table>
          <VBars items={qRows.map((row) => ({ label: row.q.short, value: row.a, text: fmt1(row.a) }))} max={5} />
        </div>

        <h2 className="report-h">2. 이용자 의견</h2>
        <div className="report-two">
          <div>
            <h4>좋았던 점</h4>
            {goods.length === 0 ? <p>-</p> : <ul>{goods.map((t, i) => <li key={i}>{t}</li>)}</ul>}
          </div>
          <div>
            <h4>바라는 점</h4>
            {wishes.length === 0 ? <p>-</p> : <ul>{wishes.map((t, i) => <li key={i}>{t}</li>)}</ul>}
          </div>
        </div>

        <h2 className="report-h">3. 담당자 의견</h2>
        <textarea className="report-text" placeholder="결과를 보고 느낀 점을 써 주세요." value={opinion} onChange={(e) => setOpinion(e.target.value)} />

        <h2 className="report-h">4. 개선 계획</h2>
        <textarea className="report-text" placeholder="다음 회차에 바꿀 점을 써 주세요." value={plan} onChange={(e) => setPlan(e.target.value)} />

        <div className="report-sign">작성일 {todayText()} · 담당자 ____________ (인)</div>
      </div>
    </div>
  );
}
