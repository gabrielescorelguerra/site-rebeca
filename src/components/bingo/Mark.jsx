// O coração que marca a cartela: sólido, na cor de quem joga, com a palavra em branco por cima.
export default function Mark({ tilt = 0, small = false }) {
  return <svg className={`bg-mark ${small ? 'is-small' : ''}`} viewBox="0 0 48 48" style={{ '--r': `${tilt}deg` }} aria-hidden="true"><path d="M24 46C9 36 0 27 1 15C2 2 18-1 24 10C30-1 46 2 47 15C48 27 39 36 24 46Z" /></svg>
}
