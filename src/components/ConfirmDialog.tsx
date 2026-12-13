import { useState, type ReactNode } from 'react';

// 확인 창 (브라우저 기본 confirm 대신 화면 안에 띄움)
export default function ConfirmDialog({
  title, children, okText, onOk, onCancel, typeToConfirm, busy,
}: {
  title: string;
  children: ReactNode;
  okText: string;
  onOk: () => void;
  onCancel: () => void;
  /** 이 글자를 똑같이 써야 확인 버튼이 눌림 */
  typeToConfirm?: string;
  busy?: boolean;
}) {
  const [typed, setTyped] = useState('');
  const ready = !typeToConfirm || typed.trim() === typeToConfirm.trim();
  return (
    <div className="modal-bg" role="dialog" aria-modal="true" aria-label={title}>
      <div className="modal">
        <h3>{title}</h3>
        <div>{children}</div>
        {typeToConfirm && (
          <>
            <label>확인을 위해 아래 회차 이름을 그대로 써 주세요: 「{typeToConfirm}」</label>
            <input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={typeToConfirm} autoFocus />
          </>
        )}
        <div className="btn-row">
          <button className="btn danger solid" disabled={!ready || busy} onClick={onOk}>{busy ? '처리 중…' : okText}</button>
          <button className="btn" onClick={onCancel} disabled={busy}>취소</button>
        </div>
      </div>
    </div>
  );
}
