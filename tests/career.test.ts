import { describe, expect, it } from 'vitest'
import { jobDates } from '../src/lib/career'

describe('jobDates', () => {
  it('writes the months out', () => {
    expect(jobDates({ start: '2021-05', end: '2022-07' })).toBe(
      'May 2021 to Jul 2022'
    )
    expect(jobDates({ start: '2026-10' })).toBe('Oct 2026 to present')
  })
})
