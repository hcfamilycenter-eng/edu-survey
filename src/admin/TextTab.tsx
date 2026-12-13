// ③ 주관식
import { nonEmpty } from '../lib/stats';
import type { SurveyResponse } from '../lib/types';

export default function TextTab({ responses }: { responses: SurveyResponse[] }) {
  const goods = nonEmpty(responses.map((r) => r.good));
  const wishes = nonEmpty(responses.map((r) => r.wish));
  return (
    <div className="text-grid">
      <div className="card">
        <h3>좋았던 점</h3>
        {goods.length === 0 ? <p className="muted">-</p> : (
          <ul className="text-list">{goods.map((t, i) => <li key={i}>{t}</li>)}</ul>
        )}
      </div>
      <div className="card">
        <h3>바라는 점</h3>
        {wishes.length === 0 ? <p className="muted">-</p> : (
          <ul className="text-list">{wishes.map((t, i) => <li key={i}>{t}</li>)}</ul>
        )}
      </div>
    </div>
  );
}
