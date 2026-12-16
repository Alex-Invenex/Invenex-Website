import { describe, it, expect } from 'vitest'
import * as data from './home-data'
import { HERO_SETS, GOOGLE_REVIEWS, GOOGLE_RATING, VOICES, WORK } from './home-data'

describe('home data', () => {
  it('lists the five hero clients in order', () => {
    expect(HERO_SETS.map((s) => s.key)).toEqual(['grabtogo', 'lamirage', 'alshahama', 'sebans', 'ziera'])
  })
  it('keeps the five Google reviews and the real rating', () => {
    expect(GOOGLE_REVIEWS.length).toBe(5)
    expect(GOOGLE_RATING).toEqual({ score: 5, count: 12, url: 'https://maps.google.com/?cid=18255033184029148284' })
  })
  it('has four testimonials and thirteen projects', () => {
    expect(VOICES.length).toBe(4)
    expect(WORK.length).toBe(13)
  })
  it('shows no prices anywhere', () => {
    expect(JSON.stringify(data)).not.toMatch(/₹|AED|\$\d/)
  })
})
