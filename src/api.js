// 수파베이스와는 함수(RPC)로만 주고받아요. 표를 직접 열지 않아요.
const URL = import.meta.env.VITE_SUPABASE_URL
const KEY = import.meta.env.VITE_SUPABASE_KEY

export const hasServer = Boolean(URL && KEY)

export async function rpc(fn, body, { keepalive = false, timeout = 12000 } = {}) {
  if (!hasServer) throw new Error('NO_SERVER')
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), timeout)
  try {
    const res = await fetch(`${URL}/rest/v1/rpc/${fn}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: `Bearer ${KEY}` },
      body: JSON.stringify(body),
      keepalive,
      signal: keepalive ? undefined : ctrl.signal,
    })
    if (!res.ok) throw new Error('HTTP_' + res.status)
    return await res.json()
  } finally {
    clearTimeout(timer)
  }
}

export const ERROR_TEXT = {
  WRONG_PIN: '비밀번호가 달라요. 다시 적어 봐요.',
  LOCKED: '여러 번 틀려서 잠깐 잠겼어요. 1분 뒤에 다시 해 봐요.',
  BAD_PIN: '비밀번호는 숫자 4자리로 적어요.',
  BAD_NAME: '이름을 1~20자로 적어요.',
  NO_STUDENT: '이 이름으로 등록된 학생이 없어요.',
  FULL: '등록할 수 있는 학생 수가 찼어요. 선생님께 말씀드려요.',
  NO_SERVER: '서버 주소가 없어요. 이 기기에만 저장돼요.',
}
export const errorText = (code) => ERROR_TEXT[code] || '연결이 잘 안 돼요. 인터넷을 확인하고 다시 해 봐요.'
