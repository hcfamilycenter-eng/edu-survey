// 설문 마감 계산 (한국 시간 기준)
import { Timestamp } from 'firebase/firestore';
import type { Cohort } from './types';

/** YYYY-MM-DD 에 날수를 더함 */
export function addDays(ymd: string, days: number): string {
  const d = new Date(ymd + 'T00:00:00+09:00');
  d.setTime(d.getTime() + days * 86400000);
  const k = new Date(d.getTime() + 9 * 3600000); // 한국 시간으로 읽기
  return k.toISOString().slice(0, 10);
}

/** 설문 마감일 기본값 = 종료일 + 7일 */
export const DEFAULT_CLOSE_DAYS = 7;

/** 설문 마감일 → 마감 시각 (그다음 날 0시, 한국 시간) */
export function closeAtFrom(closeDate: string): Timestamp {
  return Timestamp.fromDate(new Date(addDays(closeDate, 1) + 'T00:00:00+09:00'));
}

/** 지금 응답을 받는지 */
export function isOpen(c: Cohort, now = new Date()): boolean {
  if (c.closed) return false;
  if (c.closeAt && now.getTime() >= c.closeAt.toMillis()) return false;
  return true;
}

/** 마감 이유 */
export function closedReason(c: Cohort): 'manual' | 'date' | null {
  if (c.closed) return 'manual';
  if (!isOpen(c)) return 'date';
  return null;
}

/** 오늘 날짜 YYYY-MM-DD (한국 시간) */
export function todayKST(now = new Date()): string {
  return new Date(now.getTime() + 9 * 3600000).toISOString().slice(0, 10);
}

/** 마감까지 남은 날 글자 (12/14 관리 화면 요약용): 「D-17」, 「오늘 마감」, 「마감됨」 */
export function ddayText(c: Cohort): string {
  if (!isOpen(c)) return '마감됨';
  if (!c.closeDate) return '마감일 없음';
  const days = Math.round((new Date(c.closeDate + 'T00:00:00+09:00').getTime() - new Date(todayKST() + 'T00:00:00+09:00').getTime()) / 86400000);
  return days <= 0 ? '오늘 마감' : `D-${days}`;
}
