// 글과 문제. 글만 고칠 때는 이 파일만 보면 돼요.
export const TITLE = '흥부네 저울로 고고~!'
export const SUBTITLE = '3학년 2학기 수학 5단원 무게와 들이'

export const WHO = { haneul: '하늘', dodam: '도담', heungbu: '흥부', wife: '흥부 아내', granny: '이웃 할머니', uncle: '이웃 아저씨', kid: '이웃 아이', nolbu: '놀부' }

// 첫 화면에서 번갈아 나오는 말
export const TITLE_LINES = [
  ['haneul', '흥부네 박에서 쌀이 와르르 쏟아졌대!'],
  ['dodam', '얼마나 되는지 저울로 재 보자.'],
]

// 저울: max = 한 바퀴(g), minor = 작은 눈금 한 칸(g), major = 숫자가 적힌 큰 눈금(g)
export const DIALS = {
  two: { max: 2000, minor: 100, major: 500 },
  four: { max: 4000, minor: 200, major: 1000 },
  five: { max: 5000, minor: 100, major: 1000 },
}

// 1번 화면: 쌀 무게 재기
export const WEIGH = {
  name: '쌀 무게 재기',
  ask: '쌀자루의 무게는 얼마일까요?',
  lines: {
    put: ['heungbu', '쌀자루를 저울에 올려 주겠니?'],
    read: ['haneul', '바늘이 어디를 가리키는지 읽어 봐.'],
    right: ['heungbu', '고맙다! 쌀이 딱 그만큼이구나.'],
    wrong: ['dodam', '큰 눈금부터 읽고, 작은 눈금을 세어 보자.'],
    newDial: ['dodam', '이번 저울은 작은 눈금 한 칸이 200 g 이야.'],
    end: ['haneul', '이제 이웃에게 쌀을 나눠 주러 가자!'],
  },
  problems: [
    { dial: 'two', grams: 600, wrong: [500, 700, 6000] },
    { dial: 'two', grams: 1200, wrong: [1100, 1020, 2200] },
    { dial: 'four', grams: 2800, wrong: [2400, 2080, 3800] },
  ],
}

// 2번 화면: 이웃에게 쌀 나눠 주기
// scoop = 됫박으로 퍼 담아 맞추기, calc = 덧셈·뺄셈 (뒤쪽 두 문제는 받아올림·받아내림)
export const SHARE = {
  name: '이웃에게 쌀 나눠 주기',
  dial: 'five',
  scoop: 500, // 됫박 한 번에 담기는 쌀 (g)
  lines: {
    more: ['dodam', '아직 모자라. 1000 g 이 모이면 1 kg 이야.'],
    less: ['dodam', '조금 많아. 됫박으로 덜어 내자.'],
    again: ['dodam', '괜찮아. 도움말을 보고 다시 계산해 보자.'],
    right: ['heungbu', '옳지, 딱 맞게 나눴구나!'],
    end: ['haneul', '이웃들이 모두 쌀을 받았어!'],
  },
  problems: [
    { type: 'scoop', who: 'granny', want: 1500,
      say: ['granny', '쌀 1 kg 500 g 만 나눠 주시구려.'],
      ask: '됫박으로 1 kg 500 g 을 담아 보세요.' },
    { type: 'calc', op: '+', who: 'uncle', a: 1500, b: 3400, wrong: [4500, 5900, 1900],
      say: ['uncle', '우리 집은 식구가 많아 3 kg 400 g 이 필요하다네.'],
      ask: '할머니와 아저씨에게 준 쌀은 모두 얼마일까요?',
      hint: 'kg 은 kg 끼리, g 은 g 끼리 더해요.' },
    { type: 'calc', op: '-', who: 'kid', a: 2400, b: 1150, wrong: [1350, 3550, 1150],
      say: ['kid', '저는 1 kg 150 g 만 주세요!'],
      ask: '2 kg 400 g 이 든 자루에서 덜어 주면 남는 쌀은 얼마일까요?',
      hint: 'kg 은 kg 끼리, g 은 g 끼리 빼요.' },
    { type: 'calc', op: '+', who: null, a: 1600, b: 700, wrong: [1300, 2200, 3300],
      say: ['heungbu', '자루에 1 kg 600 g 이 남았구나. 700 g 을 더 담아 두자.'],
      ask: '자루의 쌀은 모두 얼마가 될까요?',
      hint: '600 g + 700 g = 1300 g. 1000 g 은 1 kg 으로 올려요.' },
    { type: 'calc', op: '-', who: 'granny', a: 3200, b: 1500, wrong: [2300, 2700, 1300],
      say: ['heungbu', '할머니께 1 kg 500 g 을 더 드리자꾸나.'],
      ask: '3 kg 200 g 이 든 자루에서 덜어 드리면 남는 쌀은 얼마일까요?',
      hint: '200 g 에서 500 g 을 뺄 수 없어요. 1 kg 을 1000 g 으로 바꿔요.' },
  ],
}

// 3번 화면: 물 붓기 (우물가)
// fill = 바가지로 가득 채우고 몇 번 부었는지 세기, pick = 보기에서 고르기
// opts 는 보기, answer 는 정답이 보기에서 몇 번째인지 (0 부터 세요)
export const POUR = {
  name: '물 붓기',
  pourButton: '바가지로 한 번 붓기',
  lines: {
    full: ['haneul', '가득 찼어! 바가지로 몇 번 부었는지 세어 봐.'],
    count: ['dodam', '바가지 그림을 하나씩 세어 보자.'],
    again: ['dodam', '괜찮아. 도움말을 보고 다시 생각해 보자.'],
    right: ['wife', '고맙구나! 아주 꼼꼼하게 잘했어.'],
    end: ['haneul', '이제 물이 몇 L 인지 재어 보자!'],
  },
  problems: [
    { type: 'fill', vessel: 'jar', total: 6,
      say: ['wife', '국을 끓이려는데, 물동이에 물을 가득 채워 주겠니?'],
      task: '바가지로 물동이에 물을 가득 부어 보세요.',
      ask: '물동이를 가득 채우는 데 바가지로 몇 번 부었나요?',
      opts: ['5번', '6번', '7번', '8번'], answer: 1 },
    { type: 'fill', vessel: 'pot', total: 8,
      say: ['wife', '이번에는 솥에도 물을 가득 채워 주렴.'],
      task: '바가지로 솥에 물을 가득 부어 보세요.',
      ask: '솥을 가득 채우는 데 바가지로 몇 번 부었나요?',
      opts: ['6번', '7번', '8번', '9번'], answer: 2 },
    { type: 'pick', show: 'both',
      say: ['dodam', '물동이는 6번, 솥은 8번 부었어.'],
      ask: '어느 그릇에 바가지로 몇 번만큼 물이 더 많이 들어갈까요?',
      opts: ['솥, 2번', '물동이, 2번', '솥, 14번', '물동이, 14번'], answer: 0,
      hint: '많이 부은 그릇이 들이가 더 많아요. 무엇이 얼마만큼 더 많을까요?',
      done: '솥이 물동이보다 바가지 2번만큼 물이 더 많이 들어가요.' },
    { type: 'pick', show: 'cups', cups: 12,
      say: ['dodam', '나는 작은 종지로 물동이를 채워 봤어. 12번이나 부었어!'],
      ask: '바가지와 종지 가운데 들이가 더 많은 것은 어느 것일까요?',
      opts: ['바가지', '종지', '둘이 같아요', '알 수 없어요'], answer: 0,
      hint: '같은 물동이를 채울 때, 적게 부은 그릇이 한 번에 더 많이 담아요.',
      done: '적게 부은 바가지가 종지보다 들이가 더 많아요.' },
  ],
}

// 4번 화면: 물 들이 재기 (우물가)
// 눈금 물통: max = 가득(mL), minor = 작은 눈금 한 칸, mid = 중간 눈금, major = 숫자가 적힌 큰 눈금
export const TANK = { max: 5000, minor: 100, mid: 500, major: 1000 }
// read = 눈금 물통에 물을 붓고 물 높이 읽기 (ml = 물의 양, wrong = 틀린 보기), unit = L 와 mL 바꾸기
export const MEASURE = {
  name: '물 들이 재기',
  pourButton: '물통에 물 붓기',
  task: '눈금 물통에 물을 부어 보세요.',
  ask: '물통에 담긴 물은 얼마일까요?',
  lines: {
    read: ['haneul', '물 높이가 어느 눈금에 닿았는지 읽어 봐.'],
    wrong: ['dodam', '큰 눈금부터 읽고, 작은 눈금을 세어 보자.'],
    again: ['dodam', '괜찮아. 도움말을 보고 다시 생각해 보자.'],
    right: ['wife', '그렇구나! 눈금을 잘 읽었네.'],
    end: ['haneul', '이제 부엌에서 국을 끓이자!'],
  },
  problems: [
    { type: 'read', ml: 2000, wrong: [1900, 2100, 200],
      say: ['wife', '눈금 물통에 쌀 씻을 물을 받아 주겠니?'],
      hint: '물 높이가 큰 눈금에 딱 닿았어요. 큰 눈금의 수를 읽어요.' },
    { type: 'read', ml: 1400, wrong: [1300, 1040, 4100],
      say: ['wife', '이번에는 나물 데칠 물을 받아 주렴.'],
      hint: '큰 눈금 1 L 위로 작은 눈금이 몇 칸인지 세어요. 한 칸은 100 mL 예요.' },
    { type: 'read', ml: 4300, wrong: [4200, 4030, 3400],
      say: ['wife', '국 끓일 물은 넉넉하게 받아 주렴.'],
      hint: '큰 눈금 4 L 위로 작은 눈금이 몇 칸인지 세어요. 한 칸은 100 mL 예요.' },
    { type: 'unit', ml: 4300, opts: ['4300 mL', '430 mL', '4030 mL', '43 mL'], answer: 0,
      say: ['dodam', '4 L 300 mL 를 mL 로만 말하면 얼마일까?'],
      ask: '4 L 300 mL 는 몇 mL 일까요?',
      hint: '1 L 는 1000 mL 예요. 4 L 는 4000 mL 이고, 여기에 300 mL 를 더해요.',
      done: '4 L 300 mL = 4300 mL' },
  ],
}

// 5번 화면: 국 끓이기 (부엌)
// 눈금 물통의 물을 더 받거나(+) 솥에 덜어 부어요(-). a = 처음 물통의 물, b = 더 받거나 덜어 내는 물 (mL)
export const COOK = {
  name: '국 끓이기',
  lines: {
    again: ['dodam', '괜찮아. 도움말을 보고 다시 계산해 보자.'],
    right: ['wife', '고맙구나! 물이 딱 알맞아.'],
    end: ['haneul', '국이 보글보글 끓기 시작했어!'],
  },
  problems: [
    { op: '+', a: 1300, b: 3400, wrong: [4600, 5700, 2100],
      say: ['wife', '물통에 물이 1 L 300 mL 있구나. 3 L 400 mL 를 더 받아 주렴.'],
      ask: '물통의 물은 모두 얼마가 될까요?',
      hint: 'L 는 L 끼리, mL 는 mL 끼리 더해요.' },
    { op: '-', a: 4700, b: 1300, wrong: [3500, 6000, 1300],
      say: ['wife', '국물 낼 물 1 L 300 mL 를 솥에 부어 주렴.'],
      ask: '4 L 700 mL 가 든 물통에서 덜어 내면 남는 물은 얼마일까요?',
      hint: 'L 는 L 끼리, mL 는 mL 끼리 빼요.' },
    { op: '+', a: 1600, b: 1700, wrong: [2300, 3200, 4300],
      say: ['wife', '물통에 1 L 600 mL 가 남았구나. 1 L 700 mL 를 더 받아 두자.'],
      ask: '물통의 물은 모두 얼마가 될까요?',
      hint: '600 mL + 700 mL = 1300 mL.\n1000 mL 는 1 L 로 올려요.' },
    { op: '-', a: 3200, b: 1500, wrong: [2300, 2700, 1300],
      say: ['wife', '국이 졸았구나. 물 1 L 500 mL 를 솥에 더 부어 주렴.'],
      ask: '3 L 200 mL 가 든 물통에서 덜어 내면 남는 물은 얼마일까요?',
      hint: '200 mL 에서 500 mL 를 뺄 수 없어요.\n1 L 를 1000 mL 로 바꿔요.' },
  ],
}

// 6번 화면: 끓는 동안 어림하기 (부엌에서 들이 → 마당에서 무게)
// at = 자리(kitchen 부엌, yard 마당), thing = 어림할 물건, ref = 견주어 볼 물건
// opts 는 보기(작은 것부터), answer 는 정답이 보기에서 몇 번째인지 (0 부터 세요)
export const GUESS = {
  name: '끓는 동안 어림하기',
  lines: {
    again: ['dodam', '괜찮아. 아는 것과 견주어 보자.'],
    right: ['haneul', '맞아! 어림을 잘했어.'],
    end: ['haneul', '어림도 척척이야! 국이 다 끓었겠다.'],
  },
  problems: [
    { at: 'kitchen', thing: 'spoon', name: '숟가락', ref: 'tank1', refName: '물통의 큰 눈금 한 칸', refAmount: '1 L',
      say: ['wife', '국이 끓는 동안 어림해 볼까? 이 숟가락에는 물이 얼마나 담길까?'],
      ask: '숟가락의 들이는 약 얼마일까요?',
      opts: ['약 10 mL', '약 1 L', '약 10 L'], answer: 0,
      hint: '물통의 큰 눈금 한 칸이 1 L 예요.\n숟가락에는 그보다 훨씬 적게 담겨요.',
      done: '숟가락의 들이는 약 10 mL 예요.' },
    { at: 'kitchen', thing: 'jar', name: '물독', ref: 'tank5', refName: '눈금 물통', refAmount: '5 L',
      say: ['wife', '이 물독에는 물이 얼마나 들어갈까?'],
      ask: '물독의 들이는 약 얼마일까요?',
      opts: ['약 10 mL', '약 1 L', '약 10 L'], answer: 2,
      hint: '눈금 물통의 들이가 5 L 예요.\n물독에는 그보다 많이 들어가요.',
      done: '물독의 들이는 약 10 L 예요.' },
    { at: 'yard', thing: 'gam', name: '감 한 개', ref: 'doe', refName: '됫박에 담은 쌀', refAmount: '500 g',
      say: ['heungbu', '감나무에서 감을 땄단다. 감 한 개는 얼마나 무거울까?'],
      ask: '감 한 개의 무게는 약 얼마일까요?',
      opts: ['약 200 g', '약 2 kg', '약 20 kg'], answer: 0,
      hint: '됫박에 담은 쌀이 500 g 이었어요.\n감 한 개는 그보다 가벼워요.',
      done: '감 한 개의 무게는 약 200 g 이에요.' },
    { at: 'yard', thing: 'bak', name: '박 한 통', ref: 'sack', refName: '쌀자루', refAmount: '1 kg 200 g',
      say: ['heungbu', '지붕에서 박도 한 통 땄지. 박은 얼마나 무거울까?'],
      ask: '박 한 통의 무게는 약 얼마일까요?',
      opts: ['약 50 g', '약 500 g', '약 5 kg'], answer: 2,
      hint: '쌀자루 하나가 1 kg 200 g 이었어요.\n박 한 통은 그보다 훨씬 무거워요.',
      done: '박 한 통의 무게는 약 5 kg 이에요.' },
  ],
}

// 7번 화면: 틀린 단위 찾기 (사립문)
// 놀부가 한 번에 세 가지를 자랑해요. talk = [앞말, 양, 뒷말] 세 개, answer = 단위가 틀린 말이 몇 번째인지 (0 부터 세요)
// kind = 무게인지 들이인지, fix = 바르게 고친 양 (둘 다 8번 화면 「바로 쓰기」에서 써요)
export const WRONG = {
  name: '틀린 단위 찾기',
  ask: '놀부의 말에서 단위가 틀린 것을 찾아 눌러 보세요.',
  okMark: '맞는 말',
  badMark: '단위가 틀렸어요',
  lines: {
    again: ['dodam', '그 말은 맞아. 다른 말을 살펴보자.'],
    right: ['haneul', '찾았다! 그 단위는 엉터리야.'],
    end: ['nolbu', '어험! 내가 단위를 좀 헷갈렸나?'],
  },
  problems: [
    { say: ['nolbu', '흥부야, 쌀이 생겼다며? 흥! 우리 집 자랑 좀 들어 봐라.'],
      talk: [['우리 집 황소의 무게는', '약 500 g', '이지!'], ['달걀 한 개의 무게는', '약 60 g', '이야.'], ['수박 한 통의 무게는', '약 6 kg', '이라고.']],
      answer: 0, kind: '무게', fix: '약 500 kg',
      hint: '1 kg 은 1000 g 이에요.\n됫박에 담은 쌀이 500 g 이었어요.',
      done: '500 g 은 됫박에 담은 쌀의 무게예요.\n황소가 그렇게 가벼울 수 없어요!' },
    { say: ['nolbu', '우리 집은 그릇도 으뜸이지!'],
      talk: [['국그릇의 들이는', '약 300 mL', '야.'], ['가마솥의 들이는', '약 20 L', '라고.'], ['큰 물독의 들이는', '약 100 mL', '지!']],
      answer: 2, kind: '들이', fix: '약 100 L',
      hint: '1 L 는 1000 mL 예요.\n숟가락의 들이가 약 10 mL 였어요.',
      done: '100 mL 는 숟가락으로 10번쯤이에요.\n큰 물독에는 훨씬 많이 들어가요!' },
    { say: ['nolbu', '귀한 것은 또 얼마나 많은데!'],
      talk: [['쌀 한 가마니의 무게는', '약 80 kg', '이지!'], ['내 금반지의 무게는', '약 10 kg', '이야.'], ['밤 한 톨의 무게는', '약 20 g', '이라고.']],
      answer: 1, kind: '무게', fix: '약 10 g',
      hint: '쌀자루 하나가 1 kg 200 g 이었어요.\n작고 가벼운 것은 g 으로 나타내요.',
      done: '10 kg 은 쌀자루 8개쯤의 무게예요.\n금반지가 그렇게 무거울 수 없어요!' },
    { say: ['nolbu', '마지막으로 부엌 자랑이다!'],
      talk: [['내 숟가락의 들이는', '약 10 L', '지!'], ['꿀단지의 들이는', '약 2 L', '야.'], ['간장 종지의 들이는', '약 30 mL', '라고.']],
      answer: 0, kind: '들이', fix: '약 10 mL',
      hint: '눈금 물통의 들이가 5 L 였어요.\n조금 담기는 그릇은 mL 로 나타내요.',
      done: '10 L 는 눈금 물통 2개만큼이에요.\n숟가락에 그렇게 많이 담길 수 없어요!' },
  ],
}

// 8번 화면: 바로 쓰기 (마루)
// 7번 화면에서 찾은 놀부의 틀린 말 네 개를 차례로 가져와, 알맞은 단위를 골라 고쳐 써요
// say = 문제마다 나오는 말, done = 고친 뒤 풀이 (WRONG.problems 와 같은 차례)
export const FIX = {
  name: '바로 쓰기',
  ask: '틀린 단위를 알맞은 단위로 바꿔 보세요.',
  units: ['g', 'kg', 'mL', 'L'],
  lines: {
    again: ['dodam', '괜찮아. 도움말을 보고 다시 골라 보자.'],
    right: ['nolbu', '옳거니! 이제야 말이 되는구나.'],
    end: ['nolbu', '허허, 덕분에 단위를 제대로 배웠구나!'],
  },
  hints: {
    무게: '무게는 g 과 kg 으로 나타내요.\nmL 와 L 는 들이의 단위예요.',
    들이: '들이는 mL 와 L 로 나타내요.\ng 과 kg 은 무게의 단위예요.',
  },
  problems: [
    { say: ['heungbu', '형님, 마루에 앉아 바르게 고쳐 써 봅시다.'], done: '무거운 황소는 kg 으로 나타내요.' },
    { say: ['nolbu', '어험, 물독은 무엇이라고 써야 하나?'], done: '많이 담기는 물독은 L 로 나타내요.' },
    { say: ['nolbu', '금반지는 또 어떻게 고치지?'], done: '가벼운 금반지는 g 으로 나타내요.' },
    { say: ['nolbu', '마지막은 숟가락이로구나.'], done: '조금 담기는 숟가락은 mL 로 나타내요.' },
  ],
}

// 끝 화면: 모두 마당에 모여 인사해요
export const FINALE = {
  kicker: '무게와 들이 복습 끝!',
  title: '참 잘했어요!',
  note: '저울 눈금 읽기부터 단위 고쳐 쓰기까지 모두 해냈어요.',
  lines: [
    ['heungbu', '덕분에 쌀도 나누고 국도 끓였구나. 고맙다!'],
    ['nolbu', '나도 이제 단위는 자신 있다!'],
    ['haneul', '무게는 g 과 kg, 들이는 mL 와 L!'],
    ['dodam', '다음에 또 같이 재 보자!'],
  ],
}

// 1400 → "1 L 400 mL", 200 → "200 mL", 2000 → "2 L"
export function fmtL(ml) {
  const l = Math.floor(ml / 1000), r = ml % 1000
  if (!l) return `${r} mL`
  return r ? `${l} L ${r} mL` : `${l} L`
}
// 1600 → "1 kg 600 g", 600 → "600 g", 2000 → "2 kg"
export function fmtG(g) {
  const kg = Math.floor(g / 1000), r = g % 1000
  if (!kg) return `${r} g`
  return r ? `${kg} kg ${r} g` : `${kg} kg`
}
// 눈금판에 적는 글자 (교과서처럼 1 kg 미만·사이 눈금은 g 으로)
export function dialLabel(g) {
  if (g === 0) return '0'
  return g % 1000 === 0 ? `${g / 1000} kg` : `${g} g`
}
