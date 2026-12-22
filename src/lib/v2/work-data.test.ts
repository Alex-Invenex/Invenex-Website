import { test, expect } from 'vitest'
import { existsSync } from 'node:fs'
import { WORK_CASES, caseByKey, caseBySlug, nextCase, heroShot } from './work-data'
import { WORK, VOICES } from './home-data'

const SHORT = ['belljem','rootmade','sebans','lamirage','cooltech','babbage','alshahama','ahazz','emergence']
const QUOTED = ['grabtogo','lamirage','cooltech']

test('12 cases in homepage order, unique slugs, none of the removed projects', () => {
  expect(WORK_CASES.map(c => c.key)).toEqual(WORK.map(w => w.key))
  expect(new Set(WORK_CASES.map(c => c.slug)).size).toBe(12)
  for (const s of ['easemyfly', 'onmyway-ai', 'aa-rentacar', 'ginger-designs', 'q-by-rayeesa']) expect(caseBySlug(s)).toBeUndefined()
})
test('the nine short pages carry no old case text', () => {
  for (const c of WORK_CASES) {
    expect(c.full).toBe(!SHORT.includes(c.key))
    if (!c.full) expect([c.challenge, c.solution, c.tech]).toEqual([undefined, undefined, undefined])
    else expect(c.challenge && c.solution).toBeTruthy()
  }
  const text = JSON.stringify(WORK_CASES)
  // no result numbers until a client backs them up
  expect(text).not.toMatch(/"results"|\d+(%|x |K?\+)|\d+ cities/)
  for (const bad of ['AA Rent A Car', 'logistics', 'fine dining', 'consulting firm', 'TensorFlow']) expect(text).not.toContain(bad)
})
test('quotes only where approved, word for word with the homepage', () => {
  expect(WORK_CASES.filter(c => c.quote).map(c => c.key).sort()).toEqual([...QUOTED].sort())
  for (const v of VOICES) {                         // VOICES: { key, quote, name, company }
    const c = WORK_CASES.find(c => c.key === v.key)
    if (c?.quote) expect(c.quote.quote).toBe(v.quote)
  }
})
test('next wraps, and every picture exists on disk', () => {
  expect(nextCase(WORK_CASES[WORK_CASES.length - 1].slug).key).toBe(WORK_CASES[0].key)
  for (const c of WORK_CASES) for (const p of [heroShot(c), `/home/work/${c.key}-s.jpg`, ...c.gallery]) expect(existsSync('public' + p)).toBe(true)
})
test('every case has an excerpt, Sebans exactly as approved', () => {
  for (const c of WORK_CASES) expect(c.excerpt.length).toBeGreaterThan(0)
  expect(caseByKey('sebans').excerpt).toBe('The website for Sebans, an MEP contractor in Abu Dhabi.')
})
