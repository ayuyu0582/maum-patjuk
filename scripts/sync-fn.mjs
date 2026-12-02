// AI 한마디 함수가 쓰는 글 사본을 src/data.js 에서 다시 뽑아요: npm run sync:fn
import { writeFileSync } from 'node:fs'
import { VISITORS, TOPPINGS, FEELINGS } from '../src/data.js'

const V = VISITORS.map(({ id, name, feeling, must, say, wish, words }) => ({ id, name, feeling, must, say, wish, words }))
const T = TOPPINGS.map(({ id, name, group, desc }) => ({ id, name, group, desc }))
const F = Object.fromEntries(Object.entries(FEELINGS).map(([k, v]) => [k, { word: v.word, need: v.need }]))
writeFileSync(new URL('../supabase/functions/patjuk-ai/data.ts', import.meta.url),
  '// src/data.js 에서 뽑아 낸 사본이에요. 글을 고치면 npm run sync:fn 으로 다시 만들어요.\n'
  + `export const VISITORS = ${JSON.stringify(V)}\nexport const TOPPINGS = ${JSON.stringify(T)}\n`
  + `export const FEELINGS: Record<string, { word: string; need: string }> = ${JSON.stringify(F)}\n`)
console.log('data.ts 를 다시 만들었어요')
