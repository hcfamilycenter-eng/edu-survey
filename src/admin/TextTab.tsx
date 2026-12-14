// ③ 주관식 (12/14 보완: 결과보고서에서 고른 주제 표시·주제별 건수, 「다음에 배우고 싶은 교육」 같은 답 세기)
import { TOPICS } from '../config/questions';
import type { Cohort, SurveyResponse } from '../lib/types';

function List({ title, items, tags }: { title: string; items: { id: string; text: string }[]; tags: Record<string, string> }) {
  return (
    <div className="card">
      <h3>{title} <span className="muted">({items.length}건)</span></h3>
      {items.length === 0 ? <p className="muted">-</p> : (
        <ul className="text-list">
          {items.map((it) => (
            <li key={it.id}>{it.text} {tags[it.id] && <span className="tag-chip">{tags[it.id]}</span>}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** 같은 답을 묶어 세기 (앞뒤 빈칸·띄어쓰기 차이는 같게 봄) */
function countSame(list: string[]): { text: string; n: number }[] {
  const map = new Map<string, { text: string; n: number }>();
  list.forEach((t) => {
    const key = t.replace(/\s+/g, '').toLowerCase();
    const cur = map.get(key);
    if (cur) cur.n += 1; else map.set(key, { text: t.trim(), n: 1 });
  });
  return [...map.values()].sort((a, b) => b.n - a.n);
}

export default function TextTab({ cohort, responses }: { cohort: Cohort; responses: SurveyResponse[] }) {
  const goods = responses.filter((r) => r.good && r.good.trim()).map((r) => ({ id: r.id, text: r.good.trim() }));
  const wishes = responses.filter((r) => r.wish && r.wish.trim()).map((r) => ({ id: r.id, text: r.wish.trim() }));
  const nexts = countSame(responses.map((r) => r.nextCourse ?? '').filter((t) => t.trim()));
  const gTags = cohort.goodTags ?? {};
  const wTags = cohort.wishTags ?? {};
  const cnt = (tags: Record<string, string>, items: { id: string }[], t: string) => items.filter((i) => tags[i.id] === t).length;
  const untagged = goods.filter((g) => !gTags[g.id]).length + wishes.filter((w) => !wTags[w.id]).length;
  return (
    <div>
      <div className="card">
        <h3>주제별 의견 수</h3>
        <div className="table-scroll">
          <table className="report-table small topic-table">
            <thead><tr><th className="q-name">구분</th>{TOPICS.map((t) => <th key={t}>{t}</th>)}<th>미분류</th></tr></thead>
            <tbody>
              <tr><td className="q-name">좋았던 점</td>{TOPICS.map((t) => <td key={t}>{cnt(gTags, goods, t)}</td>)}<td>{goods.filter((g) => !gTags[g.id]).length}</td></tr>
              <tr><td className="q-name">바라는 점</td>{TOPICS.map((t) => <td key={t}>{cnt(wTags, wishes, t)}</td>)}<td>{wishes.filter((w) => !wTags[w.id]).length}</td></tr>
            </tbody>
          </table>
        </div>
        {untagged > 0 && <p className="muted small-note">주제는 ④ 결과보고서 탭 「보고서 입력」 칸에서 골라요 · 아직 고르지 않은 의견 {untagged}건</p>}
      </div>
      <div className="text-grid">
        <List title="좋았던 점" items={goods} tags={gTags} />
        <List title="바라는 점" items={wishes} tags={wTags} />
        <div className="card">
          <h3>다음에 배우고 싶은 교육 <span className="muted">({nexts.reduce((a, b) => a + b.n, 0)}건)</span></h3>
          {nexts.length === 0 ? <p className="muted">-</p> : (
            <ul className="text-list">{nexts.map((x) => <li key={x.text}>{x.text}{x.n > 1 && <b className="same-n"> · {x.n}명</b>}</li>)}</ul>
          )}
        </div>
      </div>
    </div>
  );
}
