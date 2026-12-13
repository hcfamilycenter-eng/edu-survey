// 담당자 로그인 화면
import { useState, type FormEvent } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { loginError, type FriendlyError } from '../lib/errors';
import ErrorBox from '../components/ErrorBox';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [error, setError] = useState<FriendlyError | string | null>(null);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !pw) {
      setError('이메일과 비밀번호를 모두 넣어 주세요.');
      return;
    }
    try {
      await signInWithEmailAndPassword(auth, email.trim(), pw);
    } catch (err) {
      setError(loginError(err));
    }
  }

  return (
    <div className="login-wrap">
      <form className="card login-card" onSubmit={handleLogin}>
        <h1>교육 만족도 조사 관리</h1>
        <p className="muted">담당자만 들어올 수 있어요.</p>
        <label>담당자 이메일</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label>비밀번호</label>
        <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} />
        <ErrorBox error={error} />
        <button type="submit" className="btn primary full">로그인</button>
        {import.meta.env.VITE_ADMIN_CONTACT && (
          <p className="login-contact">문의: {import.meta.env.VITE_ADMIN_CONTACT}</p>
        )}
      </form>
    </div>
  );
}
