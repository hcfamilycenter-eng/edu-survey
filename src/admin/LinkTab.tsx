// ① 링크·QR·카톡
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import type { Cohort } from '../lib/types';

export default function LinkTab({ cohort }: { cohort: Cohort; count?: number }) {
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
    setTimeout(() => setCopied(''), 1800);
  }

  return (
    <div className="link-grid">
      <div>
        <div className="card">
          <h3>설문 링크</h3>
          <div className="link-row">
            <div className="link-box" title={link}>{link}</div>
            <button className="btn outline" onClick={() => copy(link, 'link')}>링크 복사</button>
          </div>
          <a className="btn ghost preview-link" href={link} target="_blank" rel="noreferrer">👁 응답자 화면 보기 (새 창)</a>
        </div>
        <div className="card">
          <h3>카톡으로 보낼 문구 <span className="muted small-note">이 문구를 복사해 단체방에 붙여 넣으세요</span></h3>
          <pre className="kakao-box">{kakao}</pre>
          <button className="btn primary" onClick={() => copy(kakao, 'kakao')}>카톡 문구 복사</button>
        </div>
      </div>
      <div className="card qr-card">
        <h3>QR코드 <span className="muted small-note">교육장에 붙이기</span></h3>
        {qr && <img src={qr} alt="설문 QR코드" className="qr-img" />}
        <a className="btn outline" href={qr} download={`${cohort.course}_${cohort.round}_QR.png`}>QR 그림 내려받기</a>
      </div>
      {copied && (
        <div className="toast" role="status">✔ {copied === 'link' ? '링크를' : '카톡 문구를'} 복사했어요</div>
      )}
    </div>
  );
}
