# 교육 만족도 조사 (edu-survey)

교육이 끝난 뒤 이용자가 휴대폰으로 답하는 만족도 조사 웹앱입니다.
(홍천 중앙정보처리학원 · 2026-12 리허설 앱 servey-demo2에서 옮겨 옴)

- 설문 화면: `내 주소/?c=회차번호` (담당자 화면에서 링크를 복사해 카톡으로 보내요)
- 관리 화면: `내 주소/admin` (담당자 이메일·비밀번호로 로그인)

## 이름표 (헷갈리지 않게 꼭 이 표를 보세요)

| 구분 | 이름 |
|---|---|
| GitHub 저장소 | jiho123445/edu-survey |
| Vercel 프로젝트 | edu-survey (지금은 시험용, VITE_APP_ENV=test) |
| Firebase 표시 이름 | edu-survey |
| Firebase 프로젝트 ID | survey-demo2 (ID는 바꿀 수 없어요) |

운영용 Firebase는 시범 운영(8단계) 직전에 따로 만들어요.

## 폴더

| 위치 | 들어 있는 것 |
|---|---|
| src/survey/ | 설문 화면 (이용자) |
| src/admin/ | 관리 화면 (로그인, 회차 만들기, ①~④ 탭) |
| src/components/ | 세로 막대그래프 |
| src/lib/ | 통계 계산, CSV 내려받기, Firebase 연결, 자료 모양(types) |
| src/config/questions.ts | 문항·척도 — 이 파일 하나만 고치면 설문·통계·보고서가 함께 바뀌어요 |

## 용어

- 회차: 교육 한 묶음 (Firestore `cohorts`). 「회차 이름」 칸에 「2026년 3기」처럼 적어요.
- 응답: 이용자 한 명의 설문 (Firestore `responses`)
- 화면 안내는 「~요」체, 감사 인사와 결과보고서는 「~습니다」체

## 환경변수 (Vercel에만 넣고, 코드에는 넣지 않아요)

`.env.example` 파일에 이름이 있어요. Firebase 값 6개와, 시험용이면 `VITE_APP_ENV=test`.

## 명령

```
npm install
npm run dev        # 내 컴퓨터에서 보기
npm run build      # 타입 검사 + 배포용 만들기
```
