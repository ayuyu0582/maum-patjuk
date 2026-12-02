// 이야기와 놀이 자료. 화면 코드와 떨어뜨려 두어서 글만 고치기 쉬워요.
// 전래동화 「팥죽 할멈과 호랑이」의 줄거리를 바탕으로, 손님 대사와 고명은 새로 쓴 글이에요.

export const FEELINGS = {
  lonely: { word: '외로워요', need: '함께 있어 주기', color: '#7fa8d9' },
  sad: { word: '속상해요', need: '토닥여 주기', color: '#8f9bd6' },
  scared: { word: '무서워요', need: '든든하게 지켜 주기', color: '#9a86c9' },
  angry: { word: '화나요', need: '차분히 들어 주기', color: '#e0705a' },
  shy: { word: '자신이 없어요', need: '믿고 응원하기', color: '#e59ab0' },
}

export const TOPPINGS = [
  { id: 'saeal', name: '나란히 새알심', group: 'lonely', desc: '혼자가 아니라고 옆에 나란히 있어 줘요', color: '#fff6e6' },
  { id: 'jat', name: '손잡은 잣', group: 'lonely', desc: '손을 꼭 잡아 주는 고소한 맛이에요', color: '#f1dca0' },
  { id: 'tteok', name: '같이 찰떡', group: 'lonely', desc: '같이 하자고 불러 줘요', color: '#f7efe2' },
  { id: 'honey', name: '토닥토닥 꿀', group: 'sad', desc: '속상한 마음을 살살 토닥여 줘요', color: '#f2b53a' },
  { id: 'jujube', name: '눈물 닦는 대추', group: 'sad', desc: '울어도 괜찮다고 말해 줘요', color: '#a8342a' },
  { id: 'pumpkin', name: '포근한 호박', group: 'sad', desc: '이불처럼 포근하게 덮어 줘요', color: '#f08a2c' },
  { id: 'chestnut', name: '든든한 밤', group: 'scared', desc: '곁에서 든든하게 지켜 줘요', color: '#e9cf8a' },
  { id: 'ginger', name: '용기 생강', group: 'scared', desc: '떨리는 마음에 용기를 줘요', color: '#e2c27a' },
  { id: 'sesame', name: '등불 깨소금', group: 'scared', desc: '어두운 길을 환하게 밝혀 줘요', color: '#d8b56a' },
  { id: 'sikhye', name: '시원한 식혜', group: 'angry', desc: '뜨거워진 마음을 시원하게 식혀 줘요', color: '#f4ecd2' },
  { id: 'cinnamon', name: '천천히 계피', group: 'angry', desc: '숨을 천천히 쉬게 해 줘요', color: '#9a5a2c' },
  { id: 'pear', name: '귀 기울이는 배', group: 'angry', desc: '이야기를 끝까지 들어 줘요', color: '#f3edc0' },
  { id: 'sugar', name: '반짝 설탕', group: 'shy', desc: '네 안의 반짝임을 알려 줘요', color: '#ffffff' },
  { id: 'kong', name: '응원 콩고물', group: 'shy', desc: '할 수 있다고 응원해 줘요', color: '#e6c36a' },
  { id: 'ssuk', name: '믿음 쑥', group: 'shy', desc: '너를 믿는다고 말해 줘요', color: '#7fa05a' },
]

export const MAX_TOPPINGS = 3

// say: 손님 사정, wish: 단서가 든 바람(*별표* 사이가 밑줄 단서), must: 꼭 필요한 고명
// words[0] 이 마음을 알아주는 말이고, 화면에는 섞어서 보여 줘요.
export const VISITORS = [
  {
    id: 'bam', name: '알밤', feeling: 'lonely', must: 'saeal',
    say: '바람이 휙 불어서 나무에서 뚝 떨어졌어. 친구들은 아직 가지에 있는데 나만 혼자 굴러왔어.',
    wish: '누가 옆에 *나란히* 있어 주면 좋겠어.',
    words: [
      '혼자 떨어져서 많이 외로웠겠다. 내가 옆에 있을게.',
      '그러게 가지를 꽉 잡고 있었어야지.',
      '에이, 그런 걸로 뭘 그래. 팥죽이나 먹어.',
    ],
    hide: '아궁이 속',
    strong: '아궁이에서 알밤이 톡 튀어나와 호랑이 눈을 딱!',
    weak: '알밤이 톡 튀어나왔지만 힘이 모자라 코끝만 스쳤어요.',
  },
  {
    id: 'jara', name: '자라', feeling: 'sad', must: 'honey',
    say: '달리기를 했는데 내가 또 꼴찌였어. 다들 먼저 가 버리고 뒤도 안 돌아봤어.',
    wish: '누가 등을 *토닥토닥* 해 주면 좋겠어.',
    words: [
      '열심히 걸었는데 혼자 남아서 속상했겠다.',
      '더 빨리 걸으면 되잖아.',
      '나는 달리기 잘하는데!',
    ],
    hide: '물독 속',
    strong: '물독에서 자라가 불쑥 나와 호랑이 앞발을 꽉!',
    weak: '자라가 불쑥 나왔지만 살짝 물었다가 놓쳤어요.',
  },
  {
    id: 'ttong', name: '개똥', feeling: 'shy', must: 'kong',
    say: "다들 나를 보면 '에이, 더러워!' 하고 피해 가. 나도 할멈을 돕고 싶은데 내가 도움이 될지 모르겠어.",
    wish: '누가 *할 수 있다고* 말해 주면 좋겠어.',
    words: [
      '돕고 싶은 마음이 참 고마워. 너라서 할 수 있는 일이 있을 거야.',
      '음… 너는 그냥 가만히 있는 게 좋겠어.',
      '그런데 너, 냄새가 좀 나긴 해.',
    ],
    hide: '부엌 바닥',
    strong: '깜짝 놀란 호랑이가 개똥을 밟고 미끄덩, 쿵!',
    weak: '호랑이가 개똥을 밟고 휘청했지만 겨우 버텼어요.',
  },
  {
    id: 'songgot', name: '송곳', feeling: 'angry', must: 'pear',
    say: '나는 그냥 지나갔을 뿐인데 다들 내가 콕 찔렀다고 해! 내 말은 아무도 안 들어 줘서 속이 부글부글해.',
    wish: '누가 내 이야기를 *끝까지 들어* 주면 좋겠어.',
    words: [
      '네 말을 안 들어 줘서 화가 많이 났구나. 천천히 말해 봐, 끝까지 들을게.',
      '화내면 너만 손해야. 그만 화 풀어.',
      '네가 뾰족하니까 그런 말을 듣지.',
    ],
    hide: '바닥 틈새',
    strong: '넘어진 호랑이 엉덩이를 송곳이 콕!',
    weak: '송곳이 호랑이 엉덩이를 톡 건드렸어요.',
  },
  {
    id: 'jeolgu', name: '돌절구', feeling: 'scared', must: 'chestnut',
    say: '나는 몸이 무거워서 한번 쿵 넘어지면 혼자 못 일어나. 오늘 밤 호랑이가 온다니 다리가 덜덜 떨려.',
    wish: '누가 곁에서 *든든하게* 있어 주면 좋겠어.',
    words: [
      '넘어질까 봐, 호랑이가 올까 봐 무서웠구나. 우리가 곁에 있을게.',
      '덩치도 큰데 뭐가 무섭다고 그래.',
      '무서우면 그냥 집에 가.',
    ],
    hide: '문 위 선반',
    strong: '문 위에서 돌절구가 쿵! 호랑이 머리 위로 떨어졌어요.',
    weak: '돌절구가 옆으로 쿵 떨어져 호랑이가 깜짝 놀랐어요.',
  },
  {
    id: 'mat', name: '멍석', feeling: 'sad', must: 'pumpkin',
    say: '나는 날마다 마당에 깔려서 밟히기만 해. 고맙다는 말은 한 번도 못 들었어.',
    wish: '누가 이불처럼 *포근하게* 덮어 주면 좋겠어.',
    words: [
      '애썼는데 아무도 몰라줘서 속상했겠다. 늘 고마워.',
      '멍석은 원래 밟히는 거야.',
      '나도 힘든 일 많아.',
    ],
    hide: '마당 한가운데',
    strong: '멍석이 호랑이를 돌돌돌 말아 버렸어요.',
    weak: '멍석이 호랑이를 반쯤 돌돌 말았어요.',
  },
  {
    id: 'jige', name: '지게', feeling: 'lonely', must: 'tteok',
    say: '주인이 새 지게를 사더니 나를 헛간 구석에 세워 뒀어. 이제 아무도 나를 찾지 않아.',
    wish: '누가 *같이 하자고* 불러 주면 좋겠어.',
    words: [
      '구석에 혼자 있어서 쓸쓸했겠다. 오늘은 우리랑 같이 하자.',
      '낡았으니까 어쩔 수 없지.',
      '헛간은 조용해서 좋잖아.',
    ],
    hide: '마당 구석',
    strong: '지게가 호랑이를 번쩍 지고 멀리멀리 강 건너로 달려갔어요.',
    weak: '지게가 끙끙대며 호랑이를 지고 고개 너머까지 갔어요.',
  },
]

export const INTRO = [
  "옛날 옛적, 산골에 팥 농사를 짓는 할멈이 살았어요. 어느 날 호랑이가 나타나 말했어요. \"어흥! 오늘 밤, 팥죽을 다 쑤면 할멈을 잡아먹으러 오겠다!\"",
  '할멈은 무서워서 눈물을 뚝뚝 흘리며 팥죽을 쑤었어요. 그때 누군가 부엌문을 똑똑 두드렸어요.',
  '오늘 나는 할멈의 꼬마 일꾼! 찾아온 손님의 마음을 잘 살피고, 마음에 꼭 맞는 팥죽을 대접해요. 마음이 따뜻해진 손님은 할멈을 도와줄 거예요.',
]

export const STAR_RULES = [
  '팥죽을 끝까지 저어서 끓였어요',
  '손님 마음 낱말을 알아맞혔어요',
  '꼭 필요한 마음 고명을 넣었어요',
  '손님 마음과 같은 묶음 고명만 2가지 넘게 넣었어요',
  '마음을 알아주는 한마디를 건넸어요',
]

export const TIGER_ENTER = '깊은 밤, 호랑이가 어슬렁어슬렁 부엌으로 들어왔어요. "어흥! 팥죽 냄새 좋구나!"'

export const ENDINGS = [
  {
    min: 28, id: 'best', title: '한마음 결말',
    text: '모두 한마음으로 힘을 모았어요. 호랑이는 다시는 나타나지 않았고, 할멈과 친구들은 밤새 팥죽 잔치를 벌였어요.',
  },
  {
    min: 18, id: 'good', title: '가까스로 결말',
    text: '호랑이는 혼쭐이 나서 달아났어요. 친구들 마음을 조금만 더 잘 살피면 더 큰 힘이 모일 거예요.',
  },
  {
    min: 0, id: 'retry', title: '아슬아슬 결말',
    text: '호랑이가 비틀비틀 달아났지만, 고개 너머에서 이쪽을 한 번 돌아봤어요. 손님 마음을 다시 살펴볼까요?',
  },
]

export const CREDITS = [
  '이야기: 전래동화 「팥죽 할멈과 호랑이」(옛이야기)를 바탕으로 손님 대사와 놀이 글을 새로 썼어요.',
  '그림과 3D: 모두 코드로 직접 그렸어요 (three.js, MIT).',
  '글꼴: 주아(우아한형제들, SIL OFL 1.1).',
  '소리: 코드로 직접 만든 효과음이에요.',
  '기록: 이름을 적으면 학년·반·번호·이름과 별 수를 이 기기와 학교 서버에 저장해요. 순위는 선생님만 볼 수 있어요.',
  'AI 한마디: Claude(Anthropic)가 써요. 고른 고명과 말의 번호만 보내고 이름은 보내지 않아요. 선생님 화면에서 끌 수 있어요.',
]

/** 한 그릇의 별을 세요. 반환: { stars, checks[5] } */
export function scoreBowl(visitor, pick) {
  const tops = pick.toppings.map((id) => TOPPINGS.find((t) => t.id === id))
  const same = tops.filter((t) => t.group === visitor.feeling).length
  const checks = [
    pick.stirred === true,
    pick.feeling === visitor.feeling,
    pick.toppings.includes(visitor.must),
    same >= 2 && same === tops.length,
    pick.word === 0,
  ]
  return { stars: checks.filter(Boolean).length, checks }
}

export function endingFor(total) {
  return ENDINGS.find((e) => total >= e.min)
}

// 마을 구경. 별을 3개 넘게 준 손님은 met, 아니면 unmet 말을 해요. (새로 쓴 글)
export const VILLAGE = [
  { id: 'bam', place: '뒷산 밤나무 아래', met: '나란히 있어 준 그날부터 혼자 굴러도 안 외로워. 심심하면 또 놀러 와!', unmet: '안녕… 나는 알밤이야. 나무에서 떨어져서 아직 혼자야.' },
  { id: 'jara', place: '마을 앞 연못', met: '느려도 괜찮대. 토닥여 준 덕분에 오늘도 끝까지 걸었어.', unmet: '달리기는 또 꼴찌였어. 다음에 내 이야기 좀 들어 줄래?' },
  { id: 'ttong', place: '외양간 옆 두엄 자리', met: '나도 쓸모가 있었어! 밭에 가면 거름이 된대. 믿어 줘서 고마워.', unmet: '다들 나를 피해 가. 내가 도움이 될 수 있을까?' },
  { id: 'songgot', place: '대장간 처마 밑', met: '끝까지 들어 줘서 화가 스르르 풀렸어. 이제는 나도 먼저 물어봐.', unmet: '아직도 속이 부글부글해. 내 말 좀 들어 줘!' },
  { id: 'jeolgu', place: '방앗간 마당', met: '곁에 누가 있으니 든든해. 이제 쿵쿵 떡도 찧는다!', unmet: '혼자 있으면 아직 다리가 덜덜 떨려.' },
  { id: 'mat', place: '할멈네 마당', met: '고맙다는 말, 정말 포근했어. 오늘은 내 위에서 다 같이 잔치하자.', unmet: '오늘도 밟히기만 했어. 고맙다는 말이 듣고 싶어.' },
  { id: 'jige', place: '헛간 앞', met: '같이 하자고 불러 줘서 신나! 나무하러 갈 때 꼭 불러.', unmet: '헛간 구석은 조용하고 쓸쓸해.' },
]
