// 글과 문제. 글만 고칠 때는 이 파일만 보면 돼요.
export const TITLE = '흥부네 저울로 고고~!'
export const SUBTITLE = '3학년 2학기 수학 5단원 무게와 들이'

export const WHO = { haneul: '하늘', dodam: '도담', heungbu: '흥부', granny: '이웃 할머니', uncle: '이웃 아저씨', kid: '이웃 아이' }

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
