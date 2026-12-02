// 「보글보글 마음 팥죽」 AI 한마디. 열쇠(ANTHROPIC_API_KEY)는 수파베이스 비밀 값에만 두어요.
// 학생 이름은 받지 않아요. 고른 것의 번호만 받아서 글은 여기서 직접 만들어요.
import Anthropic from 'npm:@anthropic-ai/sdk@1.16.0'
import { FEELINGS, TOPPINGS, VISITORS } from './data.ts'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'content-type, authorization, apikey, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } })

const SYSTEM = `너는 한국 전래동화 「팥죽 할멈과 호랑이」에 나오는 인물이 되어, 방금 팥죽을 대접받고 초등학생에게 건네는 한마디를 써.
읽는 사람은 초등 1~4학년이야. 아이가 자기 선택이 손님 마음에 어떤 힘이 되었는지 느끼게 하는 것이 목적이야.
- 그 인물의 말투로, 다정한 반말 한두 문장. 모두 합쳐 60자 안쪽.
- 아이가 실제로 한 선택(고른 고명, 건넨 말) 가운데 하나를 짚어서 말해. 지어내지 마.
- 별이 적을 때는 꾸짖지 말고, 무엇이 있었으면 마음이 더 놓였을지 살짝 알려 줘.
- 쉬운 낱말만 쓰고, 그림말·따옴표·설명 없이 한마디만 써.`

// deno-lint-ignore no-explicit-any
function buildFacts(body: any): string | null {
  const v = VISITORS.find((x) => x.id === body?.visitor)
  const tops: string[] | null = Array.isArray(body?.toppings) ? body.toppings : null
  if (!v || !tops || tops.length > 3 || new Set(tops).size !== tops.length) return null
  const picked = tops.map((id) => TOPPINGS.find((t) => t.id === id))
  if (picked.some((t) => !t)) return null
  if (typeof body.feeling !== 'string' || !(body.feeling in FEELINGS) || ![0, 1, 2].includes(body.word)) return null
  const same = picked.filter((t) => t!.group === v.feeling).length
  const stars = [true, body.feeling === v.feeling, tops.includes(v.must), same >= 2 && same === tops.length, body.word === 0].filter(Boolean).length
  return [
    `인물: ${v.name}`,
    `인물의 사정: ${v.say} ${v.wish.replaceAll('*', '')}`,
    `인물의 진짜 마음: ${FEELINGS[v.feeling].word} (필요한 것: ${FEELINGS[v.feeling].need})`,
    `아이가 짐작한 마음: ${FEELINGS[body.feeling].word}`,
    `아이가 넣은 고명: ${picked.map((t) => `${t!.name}(${t!.desc})`).join(', ') || '없음'}`,
    `아이가 건넨 말: ${v.words[body.word]}`,
    `받은 별: 5개 가운데 ${stars}개`,
  ].join('\n')
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') return json(405, { ok: false, error: 'METHOD' })
  let body: unknown = null
  try { body = await req.json() } catch { /* 아래에서 걸러요 */ }
  const facts = buildFacts(body)
  if (!facts) return json(400, { ok: false, error: 'BAD_INPUT' })
  const key = Deno.env.get('ANTHROPIC_API_KEY')
  if (!key) return json(503, { ok: false, error: 'NO_KEY' })
  const client = new Anthropic({ apiKey: key, timeout: 12000, maxRetries: 0 })
  try {
    const msg = await client.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 2000,
      output_config: { effort: 'low' },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: SYSTEM,
      messages: [{ role: 'user', content: facts }],
      // deno-lint-ignore no-explicit-any
    } as any)
    if (msg.stop_reason === 'refusal') return json(200, { ok: false, error: 'REFUSED' })
    const text = msg.content.filter((b) => b.type === 'text').map((b) => (b as { text: string }).text).join(' ')
      .replace(/["“”]/g, '').replace(/\s+/g, ' ').trim()
    if (!text || text.length > 140) return json(200, { ok: false, error: 'BAD_OUTPUT' })
    return json(200, { ok: true, text })
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) return json(503, { ok: false, error: 'NO_KEY' })
    if (error instanceof Anthropic.RateLimitError) return json(429, { ok: false, error: 'BUSY' })
    if (error instanceof Anthropic.APIError) return json(502, { ok: false, error: 'AI_' + (error.status || 'ERR') })
    return json(502, { ok: false, error: 'AI_ERR' })
  }
})
