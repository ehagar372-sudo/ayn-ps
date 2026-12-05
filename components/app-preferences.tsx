'use client'

import { Moon, Sun } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

const COOKIE = 'ain-theme'

export function AppPreferences() {
  const pathname = usePathname()
  const [dark, setDark] = useState(true)
  const position = pathname === '/report' ? 'top-24 end-4' : pathname === '/sign-in' || pathname === '/sign-up' ? 'top-4 end-4' : 'bottom-4 end-4'

  useEffect(() => {
    const stored = document.cookie.match(new RegExp(`(?:^|; )${COOKIE}=(dark|light)`))?.[1]
    const nextDark = stored !== 'light'
    setDark(nextDark)
    document.documentElement.classList.toggle('dark', nextDark)
  }, [])

  const toggleTheme = () => {
    const next = !dark
    setDark(next)
    document.cookie = `${COOKIE}=${next ? 'dark' : 'light'}; path=/; max-age=31536000; SameSite=Lax`
    document.documentElement.classList.toggle('dark', next)
  }

  return (
    <div className={`fixed ${position} z-[60]`}>
      <button
        type="button"
        onClick={toggleTheme}
        className="flex size-10 items-center justify-center rounded-xl border border-border bg-card/95 text-muted-foreground shadow-lg backdrop-blur transition-colors hover:border-cyan/40 hover:text-foreground focus-visible:ring-2 focus-visible:ring-cyan"
        aria-label={dark ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن'}
        title={dark ? 'الوضع الفاتح' : 'الوضع الداكن'}
      >
        {dark ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
      </button>
    </div>
  )
}
