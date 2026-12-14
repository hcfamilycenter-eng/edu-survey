// 세로 막대그래프 (가로 막대는 쓰지 않아요)
export interface BarItem {
  label: string;
  value: number;
  /** 막대 위에 보일 글자 (없으면 value) */
  text?: string | number;
  /** 막대 색 (없으면 기본 색) — 결과보고서에서만 씀 */
  color?: string;
}

export default function VBars({ items, max, unit = '' }: { items: BarItem[]; max: number; unit?: string }) {
  return (
    <div className="vbars">
      {items.map((it) => {
        const h = max > 0 ? (it.value / max) * 100 : 0;
        return (
          <div className="vbar-col" key={it.label}>
            <div className="vbar-value">
              {it.text !== undefined ? it.text : it.value}
              {unit}
            </div>
            <div className="vbar-track">
              <div className="vbar" style={{ height: h + '%', ...(it.color ? { background: it.color } : {}) }} />
            </div>
            <div className="vbar-label">{it.label}</div>
          </div>
        );
      })}
    </div>
  );
}
