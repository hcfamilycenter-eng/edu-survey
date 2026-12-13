// 통계 계산 — 리허설 앱(servey-demo2)과 계산 방법이 같아야 해요.
import { QUESTIONS } from '../config/questions';
import type { SurveyResponse } from './types';

export function avg(list: number[]): number {
  if (list.length === 0) return 0;
  return list.reduce((a, b) => a + b, 0) / list.length;
}

/** 소수 첫째 자리까지 (예: 4.3) */
export function fmt1(n: number): string {
  return (Math.round(n * 10) / 10).toFixed(1);
}

/** 응답률 글자 (정원이 없으면 '-') */
export function rateText(count: number, capacity: number): string {
  if (!capacity) return '-';
  return Math.round((count / capacity) * 100) + '%';
}

export function todayText(): string {
  const d = new Date();
  return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`;
}

/** 한 사람의 6문항 평균 */
export function personAvg(r: SurveyResponse): number {
  return avg(QUESTIONS.map((q) => r[q.id]));
}

/** 모든 응답의 모든 문항 점수 */
export function allScores(responses: SurveyResponse[]): number[] {
  const out: number[] = [];
  responses.forEach((r) => QUESTIONS.forEach((q) => out.push(r[q.id])));
  return out;
}

/** 4~5점 비율 (%) — 리허설 앱과 같이 응답 수로 나눔 */
export function topRate(values: number[], n: number): number {
  return Math.round((values.filter((v) => v >= 4).length / n) * 100);
}

/** 주관식 중 빈칸을 뺀 목록 */
export function nonEmpty(list: string[]): string[] {
  return list.filter((t) => t && t.trim());
}
