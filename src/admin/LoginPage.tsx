// 담당자 로그인 화면
import { useState, type FormEvent } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../lib/firebase';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [error, setError] = useState('');

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await signInWithEmailAndPassword(auth, email.trim(), pw);
    } catch (err) {
      setError('이메일 또는 비밀번호를 확인해 주세요.');
    }
  }

  return (
    <div className="login-wrap">
      <form className="card login-card" onSubmit={handleLogin}>
        <h1>만족도 조사 관리</h1>
        <p className="muted">담당자만 들어올 수 있어요.</p>
        <label>담당자 이메일</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label>비밀번호</label>
        <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} />
        {error && <div className="error-msg">{error}</div>}
        <button type="submit" className="btn primary full">로그인</button>
      </form>
    </div>
  );
}
