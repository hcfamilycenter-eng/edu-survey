// ③ 주관식
import { nonEmpty } from '../lib/stats';
import type { SurveyResponse } from '../lib/types';

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      {items.length === 0 ? <p className="muted">-</p> : (
        <ul className="text-list">{items.map((t, i) => <li key={i}>{t}</li>)}</ul>
      )}
    </div>
  );
}

export default function TextTab({ responses }: { responses: SurveyResponse[] }) {
  return (
    <div className="text-grid">
      <List title="좋았던 점" items={nonEmpty(responses.map((r) => r.good))} />
      <List title="바라는 점" items={nonEmpty(responses.map((r) => r.wish))} />
      <List title="다음에 배우고 싶은 교육" items={nonEmpty(responses.map((r) => r.nextCourse))} />
    </div>
  );
}
