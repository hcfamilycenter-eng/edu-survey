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
  /** 설문 마감일 YYYY-MM-DD — 이 날 밤 12시(한국 시간)까지 응답 받음 */
  closeDate?: string;
  /** 마감 시각 (= 설문 마감일 다음 날 0시, 한국 시간) — 보안 규칙이 이 값으로 응답을 막음 */
  closeAt?: Timestamp;
  /** 담당자가 「마감하기」를 눌렀는지 */
  closed?: boolean;
  /** 결과보고서 — 담당자 의견 */
  reportOpinion?: string;
  /** 결과보고서 — 개선 계획 */
  reportPlan?: string;
  /** 결과보고서 의견을 저장한 시각 */
  reportSavedAt?: Timestamp;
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
