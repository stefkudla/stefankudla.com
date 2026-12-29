import type { Job } from './profile'

const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')

const parts = (month: string) => month.split('-').map(Number)
const written = (month: string) => {
  const [year, number] = parts(month)
  return `${MONTHS[number - 1]} ${year}`
}

/** "Sep 2024 to present" */
export const jobDates = ({ start, end }: Pick<Job, 'start' | 'end'>): string =>
  `${written(start)} to ${end ? written(end) : 'present'}`

/** Months at a job, counting the first and the last. */
export const jobMonths = (
  { start, end }: Pick<Job, 'start' | 'end'>,
  now = new Date()
): number => {
  const [fromYear, fromMonth] = parts(start)
  const [toYear, toMonth] = end
    ? parts(end)
    : [now.getUTCFullYear(), now.getUTCMonth() + 1]
  return Math.max(1, (toYear - fromYear) * 12 + toMonth - fromMonth + 1)
}
