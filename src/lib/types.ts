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
  /** 모국어 표시 켬/끔 (12/14) — 켜면 응답 화면에서 언어를 고를 수 있음. 없거나 false면 한국어만. 응답에는 언어를 기록하지 않음 */
  showLang?: boolean;
  /** 시험 모드 (12/14) — 켜면 같은 휴대폰에서 여러 번 응답 가능. 끄면 한 사람이 한 번만 */
  testMode?: boolean;
  /** 결과보고서 — 담당자 의견 */
  reportOpinion?: string;
  /** 결과보고서 — 개선 계획 */
  reportPlan?: string;
  /** 결과보고서 — 지난 회차 개선 계획 이행(이번 회차에 반영한 내용) (12/14) */
  reportFollowup?: string;
  /** 결과보고서 — 성과지표 목표 (12/14): 목표 만족도(점), 목표 만족 비율(%) */
  targetScore?: number;
  targetRate?: number;
  /** 결과보고서 — 교육 운영 정보 (12/14) */
  sessions?: number;
  hours?: number;
  instructor?: string;
  completed?: number;
  /** 결과보고서 — 주관식 주제 묶기 (응답 id → 주제) (12/14) */
  goodTags?: Record<string, string>;
  wishTags?: Record<string, string>;
  /** 결과보고서 의견을 저장한 시각 */
  reportSavedAt?: Timestamp;
}

/** 응답 (Firestore responses 모음) — 이용자 한 명의 설문 */
export interface SurveyResponse {
  id: string;
  cohortId: string;
  /** 처음 6문항 (모든 응답에 있음) */
  q1: number;
  q2: number;
  q3: number;
  q4: number;
  q5: number;
  q6: number;
  /** 12/13 보강 문항 — 보강 전 응답(예: 2026년 1회기 2건)에는 없음 */
  q7?: number;
  q8?: number;
  q9?: number;
  q10?: number;
  /** 연령대 */
  age: string;
  /** 참여 정도 */
  attend: string;
  /** 13번 이 교육을 어떻게 알게 되셨나요? — 보강 전 응답에는 없음 */
  channel?: string;
  /** 좋았던 점 */
  good: string;
  /** 바라는 점 */
  wish: string;
  /** 16번 다음에 배우고 싶은 교육 — 보강 전 응답에는 없음 */
  nextCourse?: string;
  createdAt?: Timestamp;
}
