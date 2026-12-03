// 글과 문제. 글만 고칠 때는 이 파일만 보면 돼요.
export const TITLE = '흥부네 저울로 고고~!'
export const SUBTITLE = '3학년 2학기 수학 5단원 무게와 들이'

export const WHO = { haneul: '하늘', dodam: '도담', heungbu: '흥부' }

// 첫 화면에서 번갈아 나오는 말
export const TITLE_LINES = [
  ['haneul', '흥부네 박에서 쌀이 와르르 쏟아졌대!'],
  ['dodam', '얼마나 되는지 저울로 재 보자.'],
]

// 저울: max = 한 바퀴(g), minor = 작은 눈금 한 칸(g), major = 숫자가 적힌 큰 눈금(g)
export const DIALS = {
  two: { max: 2000, minor: 100, major: 500 },
  four: { max: 4000, minor: 200, major: 1000 },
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
