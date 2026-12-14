// 이 파일 하나만 고치면 설문·통계·보고서가 함께 바뀌어요.
// 따옴표(' ')는 지우지 말고, 안의 글자만 바꾸세요.
// ※ id(저장 칸 이름)는 바꾸지 마세요. 바꾸면 지난 응답과 연결이 끊겨요.
//   q1~q6은 처음 6문항(2026-12 리허설 때부터), q7~q10은 12/13 보강 때 추가한 문항이에요.

export type QuestionId = 'q1' | 'q2' | 'q3' | 'q4' | 'q5' | 'q6' | 'q7' | 'q8' | 'q9' | 'q10';

export interface Question {
  /** 저장 칸 이름 */
  id: QuestionId;
  /** 설문에 보이는 문항 */
  text: string;
  /** 통계·보고서에 보이는 짧은 이름 */
  short: string;
}

/** 5점 척도 문항 — 설문·통계·보고서에 보이는 순서 */
export const QUESTIONS: Question[] = [
  { id: 'q7', text: '교육 일정·준비물 안내를 미리 잘 받으셨나요?', short: '사전 안내' },
  { id: 'q4', text: '교육 일정과 장소는 편리했나요?', short: '일정·장소' },
  { id: 'q1', text: '교육 내용에 만족하시나요?', short: '교육 내용' },
  { id: 'q8', text: '강사님의 설명을 쉽게 이해할 수 있었나요?', short: '이해 쉬움' },
  { id: 'q2', text: '강사님의 설명에 만족하시나요?', short: '강사' },
  { id: 'q3', text: '직접 정리해 보는 실습이 도움이 되었나요?', short: '실습' },
  { id: 'q9', text: '배운 방법을 집에서 혼자 해 볼 자신이 생겼나요?', short: '실천 자신감' },
  { id: 'q5', text: '교육 후 생활 공간이 달라졌나요?', short: '생활 변화' },
  { id: 'q10', text: '전반적으로 이 교육에 만족하시나요?', short: '전반 만족' },
  { id: 'q6', text: '다른 분께 이 교육을 추천하고 싶으신가요?', short: '추천 의향' },
];

/** CSV 칸 순서 — 처음 6문항은 예전 순서 그대로, 새 문항은 뒤에 붙임 */
export const CSV_QUESTION_ORDER: QuestionId[] = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'];
export const CSV_NEW_QUESTION_ORDER: QuestionId[] = ['q7', 'q8', 'q9', 'q10'];

export const SCALE = ['전혀 아니다', '아니다', '보통이다', '그렇다', '매우 그렇다'];

export const AGES = ['20대', '30대', '40대', '50대', '60대'];

export const ATTENDS = ['모두 참여', '절반 이상', '절반 미만'];

/** 13번 「이 교육을 어떻게 알게 되셨나요?」 (저장 칸 channel) */
export const CHANNELS = ['센터 안내', '문자·카톡', '지인 소개', '기타'];

/** 결과보고서 영역별 만족도 묶음 (12/14) — 문항 문구·저장 칸은 그대로, 보고서 계산에만 씀 */
export const AREAS: { name: string; ids: QuestionId[] }[] = [
  { name: '운영', ids: ['q7', 'q4'] },
  { name: '내용·강사', ids: ['q1', 'q8', 'q2', 'q3'] },
  { name: '교육 효과', ids: ['q9', 'q5'] },
  { name: '종합', ids: ['q10', 'q6'] },
];

/** 주관식 주제 묶기 (담당자가 고름) */
export const TOPICS = ['시간·일정', '장소·시설', '자료·교재', '내용·수준', '강사·진행', '기타'];
