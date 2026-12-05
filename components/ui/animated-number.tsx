'use client'

import { useEffect, useState } from 'react'

type AnimatedNumberProps = {
  value: number
  className?: string
  duration?: number
  format?: (value: number) => string
}

export function AnimatedNumber({ value, className, duration = 650, format = String }: AnimatedNumberProps) {
  const [displayValue, setDisplayValue] = useState(value)

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion || value <= 0) {
      setDisplayValue(value)
      return
    }

    let frame = 0
    let startTime = 0
    let previous = -1
    setDisplayValue(0)

    const animate = (time: number) => {
      if (!startTime) startTime = time
      const progress = Math.min((time - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      const next = Math.round(value * eased)
      if (next !== previous) {
        previous = next
        setDisplayValue(next)
      }
      if (progress < 1) frame = window.requestAnimationFrame(animate)
    }

    frame = window.requestAnimationFrame(animate)
    return () => window.cancelAnimationFrame(frame)
  }, [duration, value])

  return (
    <>
      <span className={`${className ?? ''} animate-counter-pop`} aria-hidden="true">
        {format(displayValue)}
      </span>
      <span className="sr-only">{value}</span>
    </>
  )
}
