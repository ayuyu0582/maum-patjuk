// 이야기와 놀이 자료. 화면 코드와 떨어뜨려 두어서 글만 고치기 쉬워요.
// 옛이야기 「팥죽 할머니와 호랑이」의 줄거리를 바탕으로, 대사·고명·선택지·결말은 모두 새로 쓴 글이에요.

// 마음 낱말 10개. 같은 묶음(family)끼리는 비슷한 마음이에요.
export const FAMILIES = {
  lonely: { need: '함께 있어 주기' },
  sad: { need: '토닥여 주기' },
  scared: { need: '든든하게 지켜 주기' },
  angry: { need: '차분히 들어 주기' },
  shy: { need: '믿고 응원하기' },
}
export const FEELINGS = {
  lonely: { word: '외로워요', family: 'lonely' },
  forlorn: { word: '쓸쓸해요', family: 'lonely' },
  sad: { word: '속상해요', family: 'sad' },
  hurt: { word: '서운해요', family: 'sad' },
  scared: { word: '무서워요', family: 'scared' },
  worried: { word: '걱정돼요', family: 'scared' },
  angry: { word: '화나요', family: 'angry' },
  unfair: { word: '억울해요', family: 'angry' },
  unsure: { word: '자신이 없어요', family: 'shy' },
  ashamed: { word: '부끄러워요', family: 'shy' },
}
export const MAX_FEELINGS = 2
export const LEVELS = ['아주 조금', '조금', '꽤', '많이', '아주 많이']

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

// 건네는 말의 네 갈래. words 는 [공감, 충고, 넘기기, 내 이야기] 순서로 적고 화면에서는 섞어요.
export const WORD_TYPES = ['empathy', 'advice', 'minimize', 'self']
export const WORD_INFO = {
  empathy: { label: '마음을 알아주는 말' },
  advice: { label: '방법을 알려 주는 말', react: '알려 줘서 고마워. 그런데 지금은 방법보다 내 마음을 먼저 알아주면 좋겠어.' },
  minimize: { label: '가볍게 넘기는 말', react: '별일 아니라고 하니까 내 마음이 작아지는 것 같아…' },
  self: { label: '내 이야기로 돌리는 말', react: '네 이야기도 궁금해. 그런데 지금은 내 이야기를 조금만 더 들어 줄래?' },
  hurtful: { label: '상처가 될 수 있는 말', react: '그 말을 들으니까 마음이 콕 아파…' },
  unclear: { label: '아직 마음이 잘 안 담긴 말', react: '음… 무슨 뜻인지 조금 더 말해 줄래?' },
}

// feel: [가장 큰 마음, 섞여 있는 마음], level: 마음의 세기(1~5), must: 꼭 필요한 고명
export const VISITORS = [
  {
    id: 'bam', name: '알밤', feel: ['lonely', 'worried'], level: 4, must: 'saeal',
    say: '바람이 휙 불어서 나무에서 뚝 떨어졌어. 친구들은 아직 가지에 있는데 나만 혼자 굴러왔어.',
    wish: '누가 옆에 나란히 있어 주면 좋겠어.',
    face: '눈꼬리가 축 처지고 눈에 눈물이 고였어요.',
    body: '자꾸 문밖 밤나무 쪽을 돌아봐요.',
    hintFeel: '친구들은 나무에 있는데 혼자 굴러왔대요. 내가 혼자 남았다면 어떤 마음일까요?',
    hintTop: "알밤은 누가 '옆에 나란히' 있어 주길 바라요. 고명을 하나씩 눌러 어떤 힘이 있는지 읽어 봐요.",
    words: [
      '혼자 떨어져서 많이 외로웠겠다. 내가 옆에 있을게.',
      '다음에는 가지를 꽉 잡고 있어 봐.',
      '괜찮아, 금방 잊어버릴 거야.',
      '나도 어제 넘어졌는데 진짜 아팠어.',
    ],
    hide: '아궁이 옆',
  },
  {
    id: 'jara', name: '자라', feel: ['sad', 'ashamed'], level: 3, must: 'honey',
    say: '달리기를 했는데 내가 또 꼴찌였어. 다들 먼저 가 버리고 뒤도 안 돌아봤어.',
    wish: '누가 등을 토닥토닥 해 주면 좋겠어.',
    face: '입을 꾹 다물고 고개를 푹 숙였어요.',
    body: '목을 등딱지 속으로 자꾸 움츠려요.',
    hintFeel: '열심히 했는데 꼴찌를 하고, 아무도 기다려 주지 않았대요. 그때 마음이 어땠을까요?',
    hintTop: "자라는 누가 '토닥토닥' 해 주길 바라요. 달래 주는 힘이 있는 고명을 찾아봐요.",
    words: [
      '열심히 걸었는데 혼자 남아서 속상했겠다.',
      '매일 연습하면 빨라질 거야.',
      '꼴찌 해도 괜찮아, 별일 아니야.',
      '나는 달리기에서 일 등 한 적 있어.',
    ],
    hide: '물독 뒤',
  },
  {
    id: 'ttong', name: '개똥', feel: ['unsure', 'hurt'], level: 3, must: 'kong',
    say: "다들 나를 보면 '에이, 더러워!' 하고 피해 가. 나도 할머니를 돕고 싶은데 내가 도움이 될지 모르겠어.",
    wish: '누가 할 수 있다고 말해 주면 좋겠어.',
    face: '볼이 빨개지고 눈을 자꾸 아래로 내려요.',
    body: '문 앞에서 들어올까 말까 망설여요.',
    hintFeel: '돕고 싶은데 다들 피한대요. 그런 말을 자꾸 들으면 스스로를 어떻게 생각하게 될까요?',
    hintTop: "개똥은 누가 '할 수 있다'고 말해 주길 바라요. 응원하는 힘이 있는 고명을 찾아봐요.",
    words: [
      '돕고 싶은데 다들 피해서 서운하고 자신이 없었구나. 와 줘서 고마워.',
      '깨끗이 씻고 오면 되잖아.',
      '그런 말은 그냥 무시해.',
      '나도 놀림받은 적 있어. 그때 말이야…',
    ],
    hide: '부엌 문턱',
  },
  {
    id: 'songgot', name: '송곳', feel: ['unfair', 'angry'], level: 5, must: 'pear',
    say: '나는 그냥 지나갔을 뿐인데 다들 내가 콕 찔렀다고 해! 내 말은 아무도 안 들어 줘서 속이 부글부글해.',
    wish: '누가 내 이야기를 끝까지 들어 주면 좋겠어.',
    face: '눈썹이 치켜 올라가고 얼굴이 빨개요.',
    body: '바닥을 콩콩 찍으며 씩씩거려요.',
    hintFeel: '하지 않은 일을 했다고 하고, 말도 안 들어 준대요. 화 말고 또 어떤 마음이 있을까요?',
    hintTop: "송곳은 누가 '끝까지 들어' 주길 바라요. 귀 기울이는 힘이 있는 고명을 찾아봐요.",
    words: [
      '네 말을 안 들어 줘서 억울하고 화가 많이 났구나. 끝까지 들을게.',
      '화내지 말고 차분하게 말해 봐.',
      '오해는 금방 풀릴 거야, 신경 쓰지 마.',
      '나도 억울한 일 진짜 많았어.',
    ],
    hide: '선반 아래',
  },
  {
    id: 'jeolgu', name: '돌절구', feel: ['scared', 'worried'], level: 4, must: 'chestnut',
    say: '나는 몸이 무거워서 한번 쿵 넘어지면 혼자 못 일어나. 오늘 밤 호랑이가 온다니 다리가 덜덜 떨려.',
    wish: '누가 곁에서 든든하게 있어 주면 좋겠어.',
    face: '눈이 동그래지고 입술이 떨려요.',
    body: '다리가 덜덜 떨리고 자꾸 문 쪽을 봐요.',
    hintFeel: '넘어지면 혼자 못 일어나는데 호랑이까지 온대요. 몸이 떨릴 때는 어떤 마음일까요?',
    hintTop: "돌절구는 누가 곁에서 '든든하게' 있어 주길 바라요. 지켜 주는 힘이 있는 고명을 찾아봐요.",
    words: [
      '넘어질까 봐, 호랑이가 올까 봐 무서웠구나. 우리가 곁에 있을게.',
      '무서우면 눈을 꼭 감고 있어.',
      '에이, 호랑이는 안 올 거야.',
      '나는 호랑이 하나도 안 무서운데.',
    ],
    hide: '문 옆',
  },
  {
    id: 'mat', name: '멍석', feel: ['hurt', 'sad'], level: 3, must: 'pumpkin',
    say: '나는 날마다 마당에 깔려서 밟히기만 해. 고맙다는 말은 한 번도 못 들었어.',
    wish: '누가 이불처럼 포근하게 덮어 주면 좋겠어.',
    face: '웃으려고 하는데 눈은 슬퍼 보여요.',
    body: '몸을 돌돌 말고 한숨을 쉬어요.',
    hintFeel: '날마다 애쓰는데 고맙다는 말을 못 들었대요. 알아주지 않을 때는 어떤 마음일까요?',
    hintTop: "멍석은 누가 '포근하게' 덮어 주길 바라요. 감싸 주는 힘이 있는 고명을 찾아봐요.",
    words: [
      '애썼는데 아무도 몰라줘서 서운했겠다. 늘 고마워.',
      '고맙다고 말해 달라고 하면 되잖아.',
      '멍석은 원래 그런 거니까 속상해하지 마.',
      '나도 심부름해도 칭찬 못 받아.',
    ],
    hide: '마당 가운데',
  },
  {
    id: 'jige', name: '지게', feel: ['forlorn', 'hurt'], level: 4, must: 'tteok',
    say: '주인이 새 지게를 사더니 나를 헛간 구석에 세워 뒀어. 이제 아무도 나를 찾지 않아.',
    wish: '누가 같이 하자고 불러 주면 좋겠어.',
    face: '먼 곳을 멍하니 바라봐요.',
    body: '어깨끈이 축 늘어져 있어요.',
    hintFeel: '늘 함께 일했는데 이제 아무도 찾지 않는대요. 구석에 혼자 서 있으면 어떤 마음일까요?',
    hintTop: "지게는 누가 '같이 하자'고 불러 주길 바라요. 불러 주는 힘이 있는 고명을 찾아봐요.",
    words: [
      '구석에 혼자 있어서 쓸쓸했겠다. 오늘은 우리랑 같이 하자.',
      '주인한테 가서 써 달라고 말해 봐.',
      '쉬니까 오히려 좋은 거 아니야?',
      '나도 친구들이 안 불러 줄 때 있어.',
    ],
    hide: '마당 구석',
  },
]

// 연습 판: 첫 번째로 살필 마음은 할머니예요.
export const HALMONI = {
  id: 'halmoni', name: '할머니', feel: ['scared', 'worried'], level: 5,
  say: '호랑이가 오늘 밤, 팥죽을 다 쑤면 나를 잡아먹으러 온다는구나. 어쩌면 좋으냐.',
  wish: '누가 곁에 있어 주면 좋으련만.',
  face: '눈물이 뚝뚝 떨어져요.',
  body: '주걱을 쥔 손이 덜덜 떨려요.',
  hintFeel: '무서운 호랑이가 오늘 밤 다시 온대요. 손이 떨릴 때는 어떤 마음일까요?',
  words: [
    '얼마나 무서우셨어요, 할머니. 제가 곁에 있을게요.',
    '문을 꼭 잠그면 되잖아요.',
    '설마 진짜 오겠어요? 걱정 마세요.',
    '저도 어제 무서운 꿈 꿨어요.',
  ],
  thanks: '네가 곁에 있다니 마음이 한결 놓이는구나. 자, 손님이 오면 마음을 잘 살펴서 팥죽을 대접하자꾸나.',
}

// 들머리. who: narr(풀이) / tiger / halmoni
export const PROLOGUE = [
  { who: 'narr', text: '옛날 옛적, 산골에 팥 농사를 짓는 할머니가 살았어요.' },
  { who: 'tiger', act: 'enter', text: '어흥! 할머니, 배가 고프다. 잡아먹어야겠다!' },
  { who: 'halmoni', text: '아이고, 호랑이야. 팥죽이라도 쑤어 먹게 저녁까지만 기다려 다오.' },
  { who: 'tiger', act: 'leave', text: '좋다. 오늘 밤, 팥죽을 다 쑤면 다시 오마!' },
  { who: 'narr', text: '할머니는 눈물을 뚝뚝 흘리며 팥죽을 쑤었어요. 나는 할머니를 돕는 꼬마 일꾼이에요. 먼저 할머니 마음부터 살펴볼까요?' },
]

export const STAR_RULES = [
  '팥죽을 끝까지 저어서 끓였어요',
  '손님 마음을 알맞게 헤아렸어요',
  '꼭 필요한 마음 고명을 넣었어요',
  '손님 마음에 맞는 고명만 2가지 넘게 넣었어요',
  '마음을 알아주는 말을 건넸어요',
]

// 호랑이가 온 밤. 때리지 않고, 곁에 서서 함께 말하고, 이야기를 들어요.
export const NIGHT = {
  enter: '깊은 밤, 호랑이가 어슬렁어슬렁 부엌으로 들어왔어요.',
  roar: '어흥! 팥죽은 다 쑤었느냐!',
  stand: {
    ask: '할머니가 떨고 있어요. 어떻게 할까요?',
    options: [
      { text: '할머니 곁으로 가서 나란히 선다', ok: true, note: '혼자가 아니에요. 곁에 서는 것만으로도 큰 힘이 돼요.' },
      { text: '숨어서 조용히 지켜본다', note: '지켜보기만 하면 할머니는 혼자 남아요. 다시 생각해 봐요.' },
      { text: '호랑이에게 돌을 던진다', note: '힘으로 맞서면 싸움이 커지고 누군가 다쳐요. 다시 생각해 봐요.' },
    ],
  },
  speak: {
    ask: '곁에 선 친구들과 함께 무엇이라고 말할까요?',
    options: [
      { text: '"멈춰! 할머니가 무서워하고 있어. 겁주지 마."', ok: true, note: '여럿이 함께 또렷하게 말하니 호랑이가 멈칫했어요.' },
      { text: '"저리 가, 못된 호랑이야! 혼내 줄 거야!"', note: '화를 내며 겁을 주면 호랑이와 똑같아져요. 다시 말해 봐요.' },
      { text: '(작은 목소리로) "저기… 그만하면 안 될까…"', note: '목소리가 작아서 호랑이에게 닿지 않았어요. 함께 또렷하게 말해 봐요.' },
    ],
  },
  offer: '호랑이야, 배가 많이 고픈가 보구나. 팥죽 한 그릇 먹고 이야기 좀 하자꾸나.',
  tiger: {
    id: 'tiger', name: '호랑이', feel: ['lonely', 'sad'], level: 4,
    say: '후루룩… 따뜻하다. 사실은 겨울 산에 먹을 것이 하나도 없었어. 다들 나만 보면 도망가서 같이 밥 먹을 친구도 없었고.',
    wish: '겁을 주면 뭐든 얻을 수 있는 줄 알았어.',
    face: '눈이 촉촉해지고 귀가 축 처졌어요.',
    body: '빈 그릇을 두 발로 꼭 끌어안고 있어요.',
    hintFeel: '배가 고픈데 다들 도망가서 늘 혼자였대요. 무서운 얼굴 뒤에는 어떤 마음이 있었을까요?',
  },
  // 호랑이에게 건네는 말: 마음은 알아주되 잘못은 잘못이라고 말해요.
  answer: {
    ask: '호랑이에게 무엇이라고 말해 줄까요?',
    options: [
      { text: '"배고프고 외로웠구나. 그래도 겁을 주는 건 안 돼. 힘들 땐 도와 달라고 말해 줘."', ok: true, note: '마음은 알아주고, 잘못은 잘못이라고 또렷이 말했어요.' },
      { text: '"그랬구나. 그럼 어쩔 수 없었네, 괜찮아."', note: '마음은 알아주었어요. 그런데 겁을 준 것까지 괜찮다고 하면 할머니 마음은 어떻게 될까요?' },
      { text: '"핑계 대지 마. 넌 그냥 나쁜 호랑이야."', note: '잘못을 말해 주는 건 필요해요. 그런데 마음을 닫게 하는 말로는 달라지기 어려워요.' },
      { text: '"됐어, 팥죽이나 더 먹어."', note: '이야기를 넘겨 버리면 같은 일이 또 생길 수 있어요.' },
    ],
  },
  sorry: '할머니, 겁을 줘서 미안해요. 얼마나 무서우셨을까… 다음부터는 도와 달라고 말할게요.',
  forgive: '그래, 말해 줘서 고맙구나. 배고프면 언제든 오너라. 대신 겨울 땔나무는 네가 좀 날라 주렴.',
  rules: [
    '할머니 곁에 바로 나란히 섰어요',
    '함께 또렷하게 "멈춰!"라고 말했어요',
    '호랑이의 마음을 알맞게 헤아렸어요',
    '마음은 알아주고 잘못은 잘못이라고 말했어요',
    '마음이 따뜻해진 친구 다섯이 넘게 곁에 섰어요',
  ],
}

export const MAX_STARS = (VISITORS.length + 1) * 5

export const ENDINGS = [
  {
    min: 32, id: 'best', title: '한마음 잔치',
    text: '호랑이는 약속대로 겨울 내내 땔나무를 날랐어요. 할머니와 친구들, 호랑이는 한 상에 둘러앉아 팥죽을 나눠 먹었어요.',
  },
  {
    min: 20, id: 'good', title: '조금 서먹한 화해',
    text: '호랑이는 사과하고 산으로 돌아갔어요. 아직 마음이 덜 풀린 친구도 있지만, 다음에는 더 가까워질 거예요.',
  },
  {
    min: 0, id: 'retry', title: '아직은 먼 사이',
    text: "호랑이는 '생각해 볼게' 하고 산으로 돌아갔어요. 마음을 더 잘 살피면 다음에는 이야기가 더 깊어질 거예요.",
  },
]

// 마을 구경. 별을 3개 넘게 준 손님은 met, 아니면 unmet 말을 해요.
export const VILLAGE = [
  { id: 'bam', place: '뒷산 밤나무 아래', met: '나란히 있어 준 그날부터 혼자 굴러도 안 외로워. 심심하면 또 놀러 와!', unmet: '안녕… 나는 알밤이야. 나무에서 떨어져서 아직 혼자야.' },
  { id: 'jara', place: '마을 앞 연못', met: '느려도 괜찮대. 토닥여 준 덕분에 오늘도 끝까지 걸었어.', unmet: '달리기는 또 꼴찌였어. 다음에 내 이야기 좀 들어 줄래?' },
  { id: 'ttong', place: '외양간 옆 두엄 자리', met: '나도 쓸모가 있었어! 밭에 가면 거름이 된대. 믿어 줘서 고마워.', unmet: '다들 나를 피해 가. 내가 도움이 될 수 있을까?' },
  { id: 'songgot', place: '대장간 처마 밑', met: '끝까지 들어 줘서 화가 스르르 풀렸어. 이제는 나도 먼저 물어봐.', unmet: '아직도 속이 부글부글해. 내 말 좀 들어 줘!' },
  { id: 'jeolgu', place: '방앗간 마당', met: '곁에 누가 있으니 든든해. 이제 쿵쿵 떡도 찧는다!', unmet: '혼자 있으면 아직 다리가 덜덜 떨려.' },
  { id: 'mat', place: '할머니네 마당', met: '고맙다는 말, 정말 포근했어. 오늘은 내 위에서 다 같이 잔치하자.', unmet: '오늘도 밟히기만 했어. 고맙다는 말이 듣고 싶어.' },
  { id: 'jige', place: '헛간 앞', met: '같이 하자고 불러 줘서 신나! 나무하러 갈 때 꼭 불러.', unmet: '헛간 구석은 조용하고 쓸쓸해.' },
]

export const AI_NOTES = [
  '손님 맞춤 한마디: 팥죽을 대접한 뒤 손님이 내 선택을 짚어 한마디 더 해요. 고른 것의 번호만 보내요.',
  '고운 말 살피기: 내가 직접 쓴 한마디가 마음을 알아주는 말인지 살펴 줘요. 쓴 글은 살핀 뒤 저장하지 않아요.',
  '이름, 학년, 반, 번호는 AI에게 보내지 않아요. 직접 쓰는 글에도 이름은 적지 않아요.',
  'AI의 말은 틀릴 수 있어요. 이상하면 선생님께 알려요.',
  '생각 도우미와 우리 반 마음 요약은 AI가 아니라 미리 써 둔 글과 숫자로 만들어요.',
  '선생님 화면에서 AI와 직접 쓰기를 따로 끌 수 있어요. 꺼도 놀이는 그대로 돼요.',
]

export const CREDITS = [
  '이야기: 옛이야기 「팥죽 할머니와 호랑이」를 바탕으로 대사와 놀이 글을 새로 썼어요. 호랑이와 이야기를 나누는 결말도 새로 쓴 것이에요.',
  '그림과 3D: 모두 코드로 직접 그렸어요 (three.js, MIT).',
  '글꼴: 고운바탕(류양희), IBM Plex Sans KR(IBM). 모두 SIL OFL 1.1.',
  '소리: 코드로 직접 만든 효과음이에요.',
  '기록: 이름을 적으면 학년·반·번호·이름과 별 수를 이 기기와 학교 서버에 저장해요. 학생별 기록은 선생님만 볼 수 있어요.',
  'AI: 업스테이지 Solar(또는 Claude)를 써요. 자세한 내용은 「AI는 이렇게 써요」에 있어요.',
]

const familiesOf = (who) => [...new Set(who.feel.map((f) => FEELINGS[f].family))]
/** 헤아린 마음이 맞는지: 고른 낱말이 모두 그 사람 마음 묶음 안에 있어야 해요. */
export function feelOk(who, picks) {
  const fams = familiesOf(who)
  return picks.length > 0 && picks.every((f) => FEELINGS[f] && fams.includes(FEELINGS[f].family))
}

/** 한 그릇의 별을 세요. 반환: { stars, checks[5] } */
export function scoreBowl(visitor, pick) {
  const tops = pick.toppings.map((id) => TOPPINGS.find((t) => t.id === id))
  const fams = familiesOf(visitor)
  const fit = tops.filter((t) => fams.includes(t.group)).length
  const checks = [
    pick.stirred === true,
    feelOk(visitor, pick.feelings),
    pick.toppings.includes(visitor.must),
    fit >= 2 && fit === tops.length,
    pick.word === 'empathy',
  ]
  return { stars: checks.filter(Boolean).length, checks }
}

export function endingFor(total) {
  return ENDINGS.find((e) => total >= e.min)
}
