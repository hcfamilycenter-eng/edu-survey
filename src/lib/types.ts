import type { Timestamp } from 'firebase/firestore';

/** 회차 (Firestore cohorts 모음) — 교육 한 묶음 */
export interface Cohort {
  id: string;
  /** 기관 이름 */
  org: string;
  /** 과정명 */
  course: string;
  /** 회차 이름 (예: 2026년 3기) */
  round: string;
  /** 시작일 YYYY-MM-DD */
  start: string;
  /** 종료일 YYYY-MM-DD */
  end: string;
  /** 정원 (0이면 응답률 계산 안 함) */
  capacity: number;
  createdAt?: Timestamp;
}

/** 응답 (Firestore responses 모음) — 이용자 한 명의 설문 */
export interface SurveyResponse {
  id: string;
  cohortId: string;
  q1: number;
  q2: number;
  q3: number;
  q4: number;
  q5: number;
  q6: number;
  /** 연령대 */
  age: string;
  /** 참여 정도 */
  attend: string;
  /** 좋았던 점 */
  good: string;
  /** 바라는 점 */
  wish: string;
  createdAt?: Timestamp;
}
