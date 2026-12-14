// CSV(엑셀) 내려받기 — 처음 칸들은 리허설 앱과 같은 순서, 보강 칸은 뒤에 붙여요.
import { QUESTIONS, CSV_QUESTION_ORDER, CSV_NEW_QUESTION_ORDER } from '../config/questions';
import type { Cohort, SurveyResponse } from './types';

const shortOf = (id: string) => QUESTIONS.find((q) => q.id === id)!.short;

export const CSV_HEAD = [
  '응답일시',
  ...CSV_QUESTION_ORDER.map(shortOf),
  '연령대', '참여 정도', '좋았던 점', '바라는 점',
  // ↓ 12/13 보강 칸 (보강 전 응답은 빈칸)
  ...CSV_NEW_QUESTION_ORDER.map(shortOf),
  '알게 된 경로', '다음에 배우고 싶은 교육',
  // ↓ 12/14 회차 정보 칸 (여러 회차 파일을 합쳐도 어느 회차인지 알 수 있게)
  '기관', '과정명', '회차',
];

export function buildCsv(responses: SurveyResponse[], cohort?: Cohort): string {
  const esc = (v: unknown) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const rows = responses.map((r) => {
    const when = r.createdAt && r.createdAt.toDate ? r.createdAt.toDate().toLocaleString('ko-KR') : '';
    return [
      when,
      ...CSV_QUESTION_ORDER.map((id) => r[id]),
      r.age, r.attend, r.good, r.wish,
      ...CSV_NEW_QUESTION_ORDER.map((id) => r[id]),
      r.channel, r.nextCourse,
      cohort?.org ?? '', cohort?.course ?? '', cohort?.round ?? '',
    ].map(esc).join(',');
  });
  return '﻿' + [CSV_HEAD.map(esc).join(','), ...rows].join('\r\n');
}

export function downloadCsv(cohort: Cohort, responses: SurveyResponse[]): void {
  const blob = new Blob([buildCsv(responses, cohort)], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${cohort.course}_${cohort.round}_응답.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
