import type { FriendlyError } from '../lib/errors';

// 한국어 설명 + 작은 회색 오류 코드
export default function ErrorBox({ error, className = '' }: { error: FriendlyError | string | null; className?: string }) {
  if (!error) return null;
  if (typeof error === 'string') return <div className={'error-msg ' + className}>{error}</div>;
  return (
    <div className={'error-msg ' + className}>
      {error.message}
      <span className="err-code">오류 코드: {error.code}</span>
    </div>
  );
}
