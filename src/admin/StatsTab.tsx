// ② 통계
import VBars from '../components/VBars';
import { QUESTIONS, AGES, CHANNELS } from '../config/questions';
import { avg, fmt1, rateText, personAvg, allScores, scoresOf } from '../lib/stats';
import { downloadCsv } from '../lib/csv';
import type { Cohort, SurveyResponse } from '../lib/types';

export default function StatsTab({ cohort, responses }: { cohort: Cohort; responses: SurveyResponse[] }) {
  const n = responses.length;
  const overall = avg(allScores(responses));
  const q1Good = Math.round((responses.filter((r) => r.q1 >= 4).length / n) * 100);
  // 보강 문항(q7~q10)에 답하지 않은 옛 응답이 있는지
  const hasOld = responses.some((r) => typeof r.q7 !== 'number');

  const qAvgItems = QUESTIONS.map((q) => {
    const list = scoresOf(responses, q.id);
    if (list.length === 0) return { label: q.short, value: 0, text: '-' };
    const a = avg(list);
    return { label: list.length < n ? `${q.short} (${list.length}명)` : q.short, value: a, text: fmt1(a) };
  });

  const ageItems = AGES.flatMap((age) => {
    const group = responses.filter((r) => r.age === age);
    if (group.length === 0) return [];
    const a = avg(group.map(personAvg));
    return [{ label: `${age} (${group.length}명)`, value: a, text: fmt1(a) }];
  });

  const withChannel = responses.filter((r) => r.channel);
  const channelCounts = CHANNELS.map((c) => withChannel.filter((r) => r.channel === c).length);

  return (
    <div>
      <div className="stat-cards">
        <div className="card stat"><div className="stat-label">응답 수</div><div className="stat-num">{n}명</div></div>
        <div className="card stat"><div className="stat-label">응답률</div><div className="stat-num">{rateText(n, cohort.capacity)}</div></div>
        <div className="card stat stat-main">
          <svg className="donut" viewBox="0 0 36 36" aria-hidden="true">
            <circle cx="18" cy="18" r="15.9" className="donut-bg" />
            <circle cx="18" cy="18" r="15.9" className="donut-fg" strokeDasharray={`${(overall / 5) * 100} 100`} />
          </svg>
          <div><div className="stat-label">전체 만족도 평균</div><div className="stat-num">{fmt1(overall)}점</div><div className="stat-sub">5점 만점</div></div>
        </div>
        <div className="card stat"><div className="stat-label">교육 내용 만족(4~5점)</div><div className="stat-num">{q1Good}%</div></div>
      </div>

      {hasOld && (
        <div className="info-msg">
          문항을 보강하기 전(12/13 이전)에 받은 응답은 새 문항(사전 안내·이해 쉬움·실천 자신감·전반 만족·알게 된 경로)에 답이 없어요.
          새 문항은 답한 사람만으로 계산하고, 이름 옆에 사람 수를 적었어요.
        </div>
      )}

      <div className="card">
        <h3>문항별 평균 (5점 만점)</h3>
        <VBars items={qAvgItems} max={5} />
      </div>

      <div className="dist-grid">
        {QUESTIONS.map((q) => {
          const list = scoresOf(responses, q.id);
          const counts = [1, 2, 3, 4, 5].map((s) => list.filter((v) => v === s).length);
          const maxC = Math.max(...counts, 1);
          return (
            <div className="card dist-card" key={q.id}>
              <h4>{q.short} 평균 {list.length ? fmt1(avg(list)) : '-'}</h4>
              <VBars items={counts.map((c, i) => ({ label: i + 1 + '점', value: c, text: c }))} max={maxC} unit="명" />
            </div>
          );
        })}
      </div>

      <div className="card">
        <h3>연령대별 평균</h3>
        <VBars items={ageItems} max={5} />
      </div>

      <div className="card">
        <h3>이 교육을 어떻게 알게 되셨나요? {withChannel.length < n && <span className="muted">(답한 {withChannel.length}명)</span>}</h3>
        {withChannel.length === 0 ? (
          <p className="muted">아직 답한 사람이 없어요.</p>
        ) : (
          <VBars items={CHANNELS.map((c, i) => ({ label: c, value: channelCounts[i], text: channelCounts[i] }))} max={Math.max(...channelCounts, 1)} unit="명" />
        )}
      </div>

      <button className="btn primary" onClick={() => downloadCsv(cohort, responses)}>엑셀(CSV) 내려받기</button>
    </div>
  );
}
