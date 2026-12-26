import { useEffect, useRef, useState } from 'react'

// Counts up from zero the first time numbers appear after the app loads. On later visits
// they are simply there, and only count when the value itself changes.
let introPlayed = false

function CountUp({ value, duration = 600 }) {
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const [shown, setShown] = useState(reduce || introPlayed ? value : 0)
  const from = useRef(reduce || introPlayed ? value : 0)

  useEffect(() => {
    if (reduce) {
      setShown(value)
      return undefined
    }
    const start = performance.now()
    const begin = from.current
    let frame
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setShown(Math.round(begin + (value - begin) * eased))
      if (t < 1) frame = requestAnimationFrame(tick)
      else {
        from.current = value
        introPlayed = true
      }
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, duration, reduce])

  return shown
}

export default CountUp
