# 보글보글 마음 팥죽

옛이야기 「팥죽 할머니와 호랑이」로 만든 3D 마음 놀이예요. 찾아온 손님 일곱의 마음을 살펴 팥죽을 대접하면, 밤에 호랑이가 왔을 때 손님들이 할머니을 도와줘요.

- 학생: 할머니 마음 살피기(연습) → 손님 일곱의 표정·몸짓·말 살피기, 마음 헤아리기, 고명, 건네는 말 → 호랑이가 온 밤(곁에 서기, 함께 말하기, 호랑이 마음 듣기) → 결말 3가지, 마을 구경
- 선생님: 첫 화면 아래 「선생님」 → 교사 비밀번호 → 우리 반 마음 요약, 학생별 기록, AI·직접 쓰기 켜고 끄기
- 순위 대신 반이 함께 모은 별을 100개씩 채워 가요
- 한 번 열어 본 기기는 인터넷 없이도 열려요

## 파일

- `src/data.js`: 손님 대사, 마음 고명, 별 규칙, 결말, 마을 주민 말 (글만 고칠 때 여기만 보면 돼요)
- `src/scene.js`, `src/chibi.js`, `src/village.js`: 3D 부엌, 인물, 마을
- `src/main.js`: 놀이 흐름과 화면, `src/records.js`: 이름·기록·순위 보내기
- `supabase/functions/patjuk-ai/`: AI 한마디 (수파베이스 함수). 수파베이스 비밀 값 `UPSTAGE_API_KEY`(업스테이지 Solar) 또는 `ANTHROPIC_API_KEY`(Claude)가 있어야 켜져요. 둘 다 있으면 업스테이지를 써요. 모델은 `UPSTAGE_MODEL`로 바꿀 수 있어요(기본 `solar-pro-4`). 손님 글을 고치면 `npm run sync:fn` 뒤에 함수를 다시 올려요
- `supabase/patjuk.sql`: 순위용 표와 함수. 수파베이스 `invention-lab-2` 프로젝트에 적용돼 있고, 교사 비밀번호도 그 실험실과 같아요
- `public/sw.js`: 오프라인용

## 배포

`main`에 올리면 GitHub Actions가 빌드해서 GitHub Pages로 내보내요 (`.github/workflows/deploy.yml`).

## 실행과 점검

```
npm install
npm run dev
npm run build && npm run preview &
npm run test:e2e        # 처음부터 결말까지 자동으로 넘겨 봐요
```

만든 사람 Uyu
