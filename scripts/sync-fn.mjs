// AI 함수가 쓰는 글 사본을 src/data.js 에서 다시 뽑아요: npm run sync:fn
import { writeFileSync } from 'node:fs'
import { VISITORS, TOPPINGS, FEELINGS, FAMILIES } from '../src/data.js'

const V = VISITORS.map(({ id, name, feel, must, say, wish, words }) => ({ id, name, feel, must, say, wish, words }))
const T = TOPPINGS.map(({ id, name, group, desc }) => ({ id, name, group, desc }))
writeFileSync(new URL('../supabase/functions/patjuk-ai/data.ts', import.meta.url),
  '// src/data.js 에서 뽑아 낸 사본이에요. 글을 고치면 npm run sync:fn 으로 다시 만들어요.\n'
  + `export const VISITORS = ${JSON.stringify(V)}\nexport const TOPPINGS = ${JSON.stringify(T)}\n`
  + `export const FEELINGS: Record<string, { word: string; family: string }> = ${JSON.stringify(FEELINGS)}\n`
  + `export const FAMILIES: Record<string, { need: string }> = ${JSON.stringify(FAMILIES)}\n`)
console.log('data.ts 를 다시 만들었어요')
