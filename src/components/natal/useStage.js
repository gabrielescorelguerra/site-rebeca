import { useEffect, useRef, useState } from 'react'

// A cena tem sempre 900 de altura e a largura acompanha a tela: nada é cortado, só reposicionado.
export function useStage() {
  const ref = useRef(null)
  const [width, setWidth] = useState(1440)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof ResizeObserver === 'undefined') return undefined
    const observer = new ResizeObserver(([entry]) => { const { width: w, height: h } = entry.contentRect; if (h) setWidth(Math.max(400, Math.round((w / h) * 900))) })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return { ref, width, narrow: width < 860 }
}
export const tap = action => ({ role: 'button', tabIndex: 0, onClick: action, onKeyDown: event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); action(event) } } })
