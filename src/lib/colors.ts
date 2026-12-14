// 점수 구간 색 (12/14 팀장 결정 C안) — 통계 탭·결과보고서가 같은 색을 써요
export function scoreColor(score: number): string {
  return score >= 4.5 ? '#15803d' : score >= 4.0 ? '#4ade80' : score >= 3.5 ? '#facc15' : '#f97316';
}
export const SCORE_LEGEND = [
  { color: '#15803d', label: '4.5점 이상' },
  { color: '#4ade80', label: '4.0~4.5점' },
  { color: '#facc15', label: '3.5~4.0점' },
  { color: '#f97316', label: '3.5점 미만' },
];
