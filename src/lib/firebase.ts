import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';

// 설정값은 Vercel 환경변수에서 읽어요. (코드에 직접 쓰지 않아요)
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);

// App Check (프로그램을 이용한 대량 응답 차단) — 사이트 키를 환경변수에 넣었을 때만 켜져요
const siteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY;
export const APP_CHECK_ON = Boolean(siteKey);
if (siteKey) {
  initializeAppCheck(app, {
    provider: new ReCaptchaEnterpriseProvider(siteKey),
    isTokenAutoRefreshEnabled: true,
  });
}

export const db = getFirestore(app);
export const auth = getAuth(app);

/** 시험용 앱인지 (Vercel 환경변수 VITE_APP_ENV=test) */
export const IS_TEST = import.meta.env.VITE_APP_ENV === 'test';
