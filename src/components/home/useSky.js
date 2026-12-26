import { useEffect, useMemo, useState } from 'react'
import { hourFor, skyAt } from '../../utils/pampaSky'

// Luz da hora para as páginas em volta da cena; mode é 'real' ou uma hora fixa.
export function useSky(mode) {
  const [hour, setHour] = useState(() => hourFor(mode, 0))
  useEffect(() => { const timer = window.setInterval(() => setHour(hourFor(mode, 0)), 60000); return () => window.clearInterval(timer) }, [mode])
  return useMemo(() => skyAt(hour), [hour])
}
