// ① 링크·QR·카톡
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { rateText } from '../lib/stats';
import type { Cohort } from '../lib/types';

export default function LinkTab({ cohort, count }: { cohort: Cohort; count: number }) {
  const link = `${window.location.origin}/?c=${cohort.id}`;
  const kakao =
    `[${cohort.org || '우리 기관'}] ${cohort.course} 만족도 조사\n\n` +
    `${cohort.round} 교육에 함께해 주셔서 감사합니다.\n` +
    `더 좋은 교육을 위해 1분만 의견을 들려주세요.\n` +
    `(이름·전화번호는 묻지 않아요)\n\n` +
    `👉 ${link}`;
  const [qr, setQr] = useState('');
  const [copied, setCopied] = useState('');

  useEffect(() => {
    QRCode.toDataURL(link, { width: 260, margin: 1 }).then(setQr);
  }, [link]);

  async function copy(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(key);
    setTimeout(() => setCopied(''), 1500);
  }

  return (
    <div className="link-grid">
      <div>
        <div className="card">
          <h3>설문 링크</h3>
          <div className="link-box">{link}</div>
          <button className="btn primary" onClick={() => copy(link, 'link')}>
            {copied === 'link' ? '복사했어요 ✔' : '링크 복사'}
          </button>
        </div>
        <div className="card">
          <h3>카톡으로 보낼 문구</h3>
          <pre className="kakao-box">{kakao}</pre>
          <button className="btn primary" onClick={() => copy(kakao, 'kakao')}>
            {copied === 'kakao' ? '복사했어요 ✔' : '카톡 문구 복사'}
          </button>
        </div>
      </div>
      <div className="card qr-card">
        <h3>QR코드 (교육장에 붙이기)</h3>
        {qr && <img src={qr} alt="설문 QR코드" className="qr-img" />}
        <a className="btn primary" href={qr} download={`${cohort.course}_${cohort.round}_QR.png`}>
          QR 그림 내려받기
        </a>
        <p className="muted">
          지금까지 응답 {count}명 · 응답률 {rateText(count, cohort.capacity)}
        </p>
      </div>
    </div>
  );
}
