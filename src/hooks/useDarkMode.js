import { useEffect, useState } from 'react'

export function getInitialDarkMode() {
  const theme = localStorage.getItem('theme')
  return theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)
}

export function useDarkMode() {
  const [dark, setDark] = useState(getInitialDarkMode)

  useEffect(() => {
    const root = document.documentElement
    if (dark) {
      root.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      root.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }, [dark])

  return { dark, toggle: () => setDark(d => !d) }
}
