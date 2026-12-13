/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FIREBASE_API_KEY: string;
  readonly VITE_FIREBASE_AUTH_DOMAIN: string;
  readonly VITE_FIREBASE_PROJECT_ID: string;
  readonly VITE_FIREBASE_STORAGE_BUCKET: string;
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID: string;
  readonly VITE_FIREBASE_APP_ID: string;
  /** 'test' 이면 시험용 앱 (관리 화면에 「시험용」 띠) */
  readonly VITE_APP_ENV?: string;
  /** 관리 화면 오류 문구에 넣을 연락처 (없으면 「앱 관리자」만) */
  readonly VITE_ADMIN_CONTACT?: string;
  /** App Check reCAPTCHA Enterprise 사이트 키 (없으면 App Check 꺼짐) */
  readonly VITE_RECAPTCHA_SITE_KEY?: string;
  /** 'on' 이면 설문에 모국어 고르기·번역을 보여 줌 (번역 원어민 검수 뒤 켬, 없으면 꺼짐) */
  readonly VITE_SHOW_LANG?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
