'use client'

import { useSyncExternalStore } from 'react'

const never = () => () => {}

/**
 * This year. The pages are built ahead of time, so they carry the year they
 * were `built` in until the browser says which one it is now.
 */
const Year: React.FC<{ built: number }> = ({ built }) =>
  useSyncExternalStore(
    never,
    () => new Date().getFullYear(),
    () => built
  )

export default Year
