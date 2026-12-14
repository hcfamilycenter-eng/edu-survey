// A4 쪽 나누기 (12/14) — 결과보고서를 화면에서도 A4 종이 한 장씩 따로 보여 주고,
// 인쇄할 때도 같은 쪽 나눔을 써서 화면 = 인쇄가 되게 해요.
// 블록(제목 + 내용 묶음)을 차례로 재어 한 쪽(내용 높이 273mm = 297mm − 위아래 여백 12mm×2)에 들어가는 만큼 담아요.
// 쪽 번호는 아래 여백 안에 둬요(화면 4mm 위치, 인쇄는 @page 아래 가운데).
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

export default function A4Pages({ blocks, className = '' }: { blocks: ReactNode[]; className?: string }) {
  const measureRef = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState<number[][]>([blocks.map((_, i) => i)]);

  useLayoutEffect(() => {
    const box = measureRef.current;
    if (!box) return;
    const paginate = () => {
      const probe = box.querySelector<HTMLElement>('.a4-probe');
      const probeH = probe?.getBoundingClientRect().height ?? 0;
      // 인쇄로 바뀔 때는 재기용 칸이 숨겨져 높이가 0 → 화면에서 정한 쪽 나눔을 그대로 씀
      if (probeH <= 0) return;
      const pageH = probeH - 4; // 반올림 여유
      const items = Array.from(box.querySelectorAll<HTMLElement>(':scope > .a4-measure > .a4-block'));
      const out: number[][] = [];
      let cur: number[] = [];
      let used = 0;
      items.forEach((el, i) => {
        const h = el.getBoundingClientRect().height;
        if (cur.length > 0 && used + h > pageH) {
          out.push(cur);
          cur = [];
          used = 0;
        }
        cur.push(i);
        used += h;
      });
      if (cur.length) out.push(cur);
      setPages((old) => (JSON.stringify(old) === JSON.stringify(out) ? old : out));
    };
    paginate();
    const ro = new ResizeObserver(paginate);
    box.querySelectorAll('.a4-block').forEach((el) => ro.observe(el));
    return () => ro.disconnect();
  }, [blocks]);

  return (
    <>
      {/* 재기용 (보이지 않음, 인쇄 안 됨) — 실제 종이와 같은 너비·글자 크기 */}
      <div ref={measureRef} className={'a4-measure-wrap no-print ' + className} aria-hidden="true">
        <div className="a4-probe" />
        <div className="a4-measure">
          {blocks.map((b, i) => <div className="a4-block" key={i}>{b}</div>)}
        </div>
      </div>
      <div className="a4-pages">
        {pages.map((idxs, p) => (
          <div className={'a4-page ' + className} key={p}>
            {idxs.map((i) => <div className="a4-block" key={i}>{blocks[i]}</div>)}
            <div className="a4-page-no">{p + 1} / {pages.length}</div>
          </div>
        ))}
      </div>
    </>
  );
}
