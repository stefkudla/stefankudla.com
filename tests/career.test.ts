import { describe, expect, it } from 'vitest'
import { jobDates, jobMonths } from '../src/lib/career'

describe('jobDates', () => {
  it('writes the months out', () => {
    expect(jobDates({ start: '2021-05', end: '2022-07' })).toBe(
      'May 2021 to Jul 2022'
    )
    expect(jobDates({ start: '2026-10' })).toBe('Oct 2026 to present')
  })
})

describe('jobMonths', () => {
  it('counts the first and last month', () => {
    expect(jobMonths({ start: '2021-05', end: '2022-07' })).toBe(15)
    expect(jobMonths({ start: '2024-01', end: '2024-01' })).toBe(1)
  })

  it('counts up to now for a job still going', () => {
    const now = new Date('2026-12-29')
    expect(jobMonths({ start: '2026-10' }, now)).toBe(3)
  })
})
