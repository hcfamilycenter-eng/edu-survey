// CSV(엑셀) 내려받기 — 칸 순서는 리허설 앱과 같아요.
import { QUESTIONS } from '../config/questions';
import type { Cohort, SurveyResponse } from './types';

export const CSV_HEAD = ['응답일시', ...QUESTIONS.map((q) => q.short), '연령대', '참여 정도', '좋았던 점', '바라는 점'];

export function buildCsv(responses: SurveyResponse[]): string {
  const esc = (v: unknown) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const rows = responses.map((r) => {
    const when = r.createdAt && r.createdAt.toDate ? r.createdAt.toDate().toLocaleString('ko-KR') : '';
    return [when, ...QUESTIONS.map((q) => r[q.id]), r.age, r.attend, r.good, r.wish].map(esc).join(',');
  });
  return '﻿' + [CSV_HEAD.map(esc).join(','), ...rows].join('\r\n');
}

export function downloadCsv(cohort: Cohort, responses: SurveyResponse[]): void {
  const blob = new Blob([buildCsv(responses)], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${cohort.course}_${cohort.round}_응답.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
