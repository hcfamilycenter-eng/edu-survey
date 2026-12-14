// 통계 계산 — 처음 6문항은 리허설 앱과 계산 방법이 같아야 해요.
// 보강 전 응답에는 q7~q10이 없어요 → 그 문항은 「답한 사람만」으로 평균을 내요.
import { QUESTIONS, type QuestionId } from '../config/questions';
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

/** 한 문항에 실제로 답한 점수만 (보강 전 응답의 빈 문항은 빠짐) */
export function scoresOf(responses: SurveyResponse[], id: QuestionId): number[] {
  const out: number[] = [];
  responses.forEach((r) => {
    const v = r[id];
    if (typeof v === 'number') out.push(v);
  });
  return out;
}

/** 한 사람의 평균 — 그 사람이 답한 문항만 */
export function personAvg(r: SurveyResponse): number {
  const vals: number[] = [];
  QUESTIONS.forEach((q) => {
    const v = r[q.id];
    if (typeof v === 'number') vals.push(v);
  });
  return avg(vals);
}

/** 모든 응답의 모든 문항 점수 (답한 것만) */
export function allScores(responses: SurveyResponse[]): number[] {
  const out: number[] = [];
  QUESTIONS.forEach((q) => out.push(...scoresOf(responses, q.id)));
  return out;
}

/** 4~5점 비율 (%) — 그 문항에 답한 사람 수로 나눔 */
export function topRate(values: number[]): number {
  if (values.length === 0) return 0;
  return Math.round((values.filter((v) => v >= 4).length / values.length) * 100);
}

/** 주관식 중 빈칸을 뺀 목록 */
export function nonEmpty(list: (string | undefined)[]): string[] {
  return list.filter((t): t is string => Boolean(t && t.trim()));
}

/** 여러 응답의 평균 — 모든 점수의 평균(통계 탭·결과보고서 같은 방식, 12/14) */
export function groupAvg(responses: SurveyResponse[]): number {
  return avg(allScores(responses));
}

/** 응답률 기준 — 수료 인원을 넣었으면 수료 인원, 아니면 정원 (12/14) */
export function rateBase(completed: number | undefined | null, capacity: number): { base: number; label: string } {
  if (completed) return { base: completed, label: '수료 인원 대비' };
  return { base: capacity, label: '정원 대비' };
}
