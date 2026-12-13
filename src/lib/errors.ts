// 오류 문구 — 한국어 설명 + 문의처, 오류 코드는 작은 글씨로 함께 보여 줘요(원인 찾기용)

export interface FriendlyError {
  message: string;
  code: string;
}

/** 관리 화면 문의처 (Vercel 환경변수 VITE_ADMIN_CONTACT, 없으면 「앱 관리자」만) */
const ADMIN_CONTACT = import.meta.env.VITE_ADMIN_CONTACT
  ? `앱 관리자(${import.meta.env.VITE_ADMIN_CONTACT})`
  : '앱 관리자';

export function errCode(err: unknown): string {
  return (err as { code?: string })?.code || 'unknown';
}

/** 이용자(설문) 화면용 */
export function surveyError(err: unknown, org: string): FriendlyError {
  const code = errCode(err);
  const who = org ? `교육 담당자(${org})` : '교육 담당자';
  let message: string;
  if (code === 'unavailable' || code === 'deadline-exceeded' || !navigator.onLine) {
    message = '인터넷 연결이 불안정해서 보내지 못했어요. 와이파이나 데이터를 확인하고 다시 눌러 주세요.';
  } else if (code === 'permission-denied') {
    message = `마감됐거나 저장할 수 없는 설문이라 보내지 못했어요. 궁금한 점은 ${who}에게 문의해 주세요.`;
  } else if (code.startsWith('appCheck/')) {
    message = `보안 확인을 통과하지 못했어요. 잠시 뒤 다시 눌러 주세요. 계속되면 ${who}에게 알려 주세요.`;
  } else {
    message = `보내지 못했어요. 잠시 뒤 다시 눌러 주세요. 계속되면 ${who}에게 알려 주세요.`;
  }
  return { message, code };
}

/** 담당자(관리) 화면용 — what: 「회차를 저장」처럼 하려던 일 */
export function adminError(err: unknown, what: string): FriendlyError {
  const code = errCode(err);
  let message: string;
  if (code === 'permission-denied') {
    message = `${what}할 권한이 없어요. 담당자 계정으로 로그인했는지 확인해 주세요. 계속되면 ${ADMIN_CONTACT}에게 문의해 주세요.`;
  } else if (code === 'unauthenticated') {
    message = '로그인이 풀렸어요. 다시 로그인해 주세요.';
  } else if (code === 'unavailable' || code === 'deadline-exceeded') {
    message = `인터넷 연결이 불안정해서 ${what}하지 못했어요. 연결을 확인하고 다시 해 주세요.`;
  } else if (code === 'not-found') {
    message = `이미 지워졌거나 없는 자료라 ${what}하지 못했어요. 새로고침해 주세요.`;
  } else if (code.startsWith('appCheck/')) {
    message = `보안 확인을 통과하지 못해 ${what}하지 못했어요. 새로고침한 뒤 다시 해 주세요. 계속되면 ${ADMIN_CONTACT}에게 문의해 주세요.`;
  } else {
    message = `잠시 문제가 생겨 ${what}하지 못했어요. 새로고침한 뒤 다시 해 주세요. 계속되면 아래 오류 코드를 ${ADMIN_CONTACT}에게 알려 주세요.`;
  }
  return { message, code };
}

/** 설문 첫 화면에서 회차를 불러오지 못했을 때 (회차가 없는 경우는 따로 「설문을 찾을 수 없어요」) */
export function surveyLoadError(err: unknown): FriendlyError {
  const code = errCode(err);
  let message: string;
  if (code === 'unavailable' || code === 'deadline-exceeded' || !navigator.onLine) {
    message = '인터넷 연결이 불안정해서 설문을 불러오지 못했어요. 와이파이나 데이터를 확인하고 새로고침해 주세요.';
  } else if (code === 'permission-denied' || code.startsWith('appCheck/')) {
    message = '보안 확인 때문에 설문을 열지 못했어요. 잠시 뒤 새로고침해 주세요. 계속되면 교육 담당자에게 알려 주세요.';
  } else {
    message = '잠시 문제가 생겨 설문을 불러오지 못했어요. 새로고침해 주세요. 계속되면 교육 담당자에게 알려 주세요.';
  }
  return { message, code };
}

/** 담당자 로그인 오류 */
export function loginError(err: unknown): FriendlyError {
  const code = errCode(err);
  let message: string;
  if (['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found', 'auth/invalid-email', 'auth/missing-password'].includes(code)) {
    message = '이메일 또는 비밀번호가 맞지 않아요. 다시 확인해 주세요.';
  } else if (code === 'auth/too-many-requests') {
    message = '로그인을 여러 번 틀려 잠시 막혔어요. 몇 분 뒤 다시 해 주세요.';
  } else if (code === 'auth/network-request-failed') {
    message = '인터넷 연결이 불안정해서 로그인하지 못했어요. 연결을 확인하고 다시 해 주세요.';
  } else if (code === 'auth/user-disabled') {
    message = `사용할 수 없게 된 계정이에요. ${ADMIN_CONTACT}에게 문의해 주세요.`;
  } else {
    message = `로그인하지 못했어요. 잠시 뒤 다시 해 주세요. 계속되면 아래 오류 코드를 ${ADMIN_CONTACT}에게 알려 주세요.`;
  }
  return { message, code };
}
