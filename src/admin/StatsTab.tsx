// ② 통계
import VBars from '../components/VBars';
import { QUESTIONS, AGES } from '../config/questions';
import { avg, fmt1, rateText, personAvg, allScores } from '../lib/stats';
import { downloadCsv } from '../lib/csv';
import type { Cohort, SurveyResponse } from '../lib/types';

export default function StatsTab({ cohort, responses }: { cohort: Cohort; responses: SurveyResponse[] }) {
  const n = responses.length;
  const overall = avg(allScores(responses));
  const q1Good = Math.round((responses.filter((r) => r.q1 >= 4).length / n) * 100);

  const qAvgItems = QUESTIONS.map((q) => {
    const a = avg(responses.map((r) => r[q.id]));
    return { label: q.short, value: a, text: fmt1(a) };
  });

  const ageItems = AGES.flatMap((age) => {
    const group = responses.filter((r) => r.age === age);
    if (group.length === 0) return [];
    const a = avg(group.map(personAvg));
    return [{ label: `${age} (${group.length}명)`, value: a, text: fmt1(a) }];
  });

  return (
    <div>
      <div className="stat-cards">
        <div className="card stat"><div className="stat-label">응답 수</div><div className="stat-num">{n}명</div></div>
        <div className="card stat"><div className="stat-label">응답률</div><div className="stat-num">{rateText(n, cohort.capacity)}</div></div>
        <div className="card stat"><div className="stat-label">전체 만족도 평균</div><div className="stat-num">{fmt1(overall)}점</div><div className="stat-sub">5점 만점</div></div>
        <div className="card stat"><div className="stat-label">교육 내용 만족(4~5점)</div><div className="stat-num">{q1Good}%</div></div>
      </div>

      <div className="card">
        <h3>문항별 평균 (5점 만점)</h3>
        <VBars items={qAvgItems} max={5} />
      </div>

      <div className="dist-grid">
        {QUESTIONS.map((q) => {
          const counts = [1, 2, 3, 4, 5].map((s) => responses.filter((r) => r[q.id] === s).length);
          const maxC = Math.max(...counts, 1);
          return (
            <div className="card dist-card" key={q.id}>
              <h4>{q.short} 평균 {fmt1(avg(responses.map((r) => r[q.id])))}</h4>
              <VBars items={counts.map((c, i) => ({ label: i + 1 + '점', value: c, text: c }))} max={maxC} unit="명" />
            </div>
          );
        })}
      </div>

      <div className="card">
        <h3>연령대별 평균</h3>
        <VBars items={ageItems} max={5} />
      </div>

      <button className="btn primary" onClick={() => downloadCsv(cohort, responses)}>엑셀(CSV) 내려받기</button>
    </div>
  );
}
