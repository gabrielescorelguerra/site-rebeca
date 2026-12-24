// Bonequinhos: cabeça grande, poucos detalhes, traço fino. Origem no pescoço (0,0); a cabeça fica acima.
const INK = '#6d4a55'
const line = { stroke: INK, strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' }

export function HimHead({ look = 'down' }) {
  const dy = look === 'down' ? 5 : 0
  return <g className="nv-head">
    <path d="M-52-44C-62-48-62-28-50-28M52-44C62-48 62-28 50-28" fill="#f3cfba" {...line} />
    <path d="M-52-50C-54-88-30-104 0-104C30-104 54-88 52-50C52-14 30 2 0 2C-30 2-52-14-52-50Z" fill="#f8dccb" {...line} />
    <path d="M-54-50C-62-92-38-116-4-116C34-118 60-94 54-50C50-58 48-66 46-74C34-70 22-74 14-82C6-72-14-68-34-74C-42-70-48-60-54-50Z" fill="#7b5240" {...line} />
    <path d="M-20-112C-14-122 0-124 8-118" fill="none" {...line} />
    <g className="nv-eyes"><ellipse cx="-20" cy={-40 + dy} rx="3.6" ry="4.8" fill={INK} /><ellipse cx="20" cy={-40 + dy} rx="3.6" ry="4.8" fill={INK} /></g>
    <g fill="#fff" fillOpacity=".28" stroke="#4d3640" strokeWidth="3"><circle cx="-20" cy="-39" r="15" /><circle cx="20" cy="-39" r="15" /><path d="M-5-41Q0-45 5-41M-35-42L-50-46M35-42L50-46" fill="none" /></g>
    <ellipse cx="-33" cy="-19" rx="7" ry="4.5" fill="#eeb0ae" /><ellipse cx="33" cy="-19" rx="7" ry="4.5" fill="#eeb0ae" /><path d="M-7-17Q0-10 7-17" fill="none" {...line} />
  </g>
}
export function HerHead({ happy }) {
  return <g className="nv-head">
    <path d="M-56-46C-64-96-36-120 0-120C38-120 64-96 57-46C54-16 62 10 66 34C46 46 30 40 22 32H-24C-32 42-48 46-66 34C-60 10-54-16-56-46Z" fill="#2c2529" {...line} />
    <path d="M-48-50C-50-84-28-98 0-98C28-98 50-84 48-50C48-14 28 2 0 2C-28 2-48-14-48-50Z" fill="#c98f6c" {...line} />
    <path d="M-52-46C-56-92-30-114 2-114C36-114 58-90 52-46C44-58 36-74 26-88C8-72-26-66-52-46Z" fill="#2c2529" {...line} /><path d="M-30-100C-20-108-8-110 4-108" fill="none" stroke="#6b5a62" strokeWidth="2" strokeLinecap="round" />
    {happy ? <path d="M-28-36Q-20-46-12-36M12-36Q20-46 28-36" fill="none" {...line} strokeWidth="3" /> : <g className="nv-eyes"><ellipse cx="-20" cy="-38" rx="4.4" ry="6" fill="#3a272e" /><ellipse cx="20" cy="-38" rx="4.4" ry="6" fill="#3a272e" /><circle cx="-18.5" cy="-40" r="1.5" fill="#fff" /><circle cx="21.5" cy="-40" r="1.5" fill="#fff" /></g>}
    <ellipse cx="-32" cy="-21" rx="8" ry="5" fill="#d9786f" opacity=".6" /><ellipse cx="32" cy="-21" rx="8" ry="5" fill="#d9786f" opacity=".6" />
    {happy ? <path d="M-10-20Q0-2 10-20Z" fill="#8e3042" {...line} /> : <path d="M-7-17Q0-10 7-17" fill="none" {...line} />}
  </g>
}
export function Her({ happy, holding }) {
  return <g>
    <path d="M-15 82V136M15 82V136" stroke={INK} strokeWidth="17" strokeLinecap="round" /><path d="M-15 82V136M15 82V136" stroke="#c98f6c" strokeWidth="13" strokeLinecap="round" />
    <HerHead happy={happy} />
    <path d="M-20 0C-30 30-38 60-46 92Q0 106 46 92C38 60 30 30 20 0Z" fill="#e6a9b7" {...line} /><path d="M-20 0Q0 14 20 0" fill="none" {...line} /><path d="M-41 77Q0 90 41 77" fill="none" stroke="#fff3ec" strokeWidth="4" />
    {[-1, 1].map(side => <g key={side} transform={`scale(${side} 1)`}><path d={holding ? 'M22 12C42 24 34 44 16 46' : 'M22 12C44 6 58-12 64-32'} fill="none" stroke={INK} strokeWidth="16" strokeLinecap="round" /><path d={holding ? 'M22 12C42 24 34 44 16 46' : 'M22 12C44 6 58-12 64-32'} fill="none" stroke="#c98f6c" strokeWidth="12" strokeLinecap="round" /></g>)}
  </g>
}
export function Envelope({ wings, scale = 1 }) {
  return <g transform={`scale(${scale})`}>
    {wings && <><path className="nv-wing" d="M-34-6C-52-44-88-44-92-26C-78-28-76-18-84-10C-70-12-60 0-34 8Z" fill="#fffaf4" {...line} /><path className="nv-wing is-right" d="M34-6C52-44 88-44 92-26C78-28 76-18 84-10C70-12 60 0 34 8Z" fill="#fffaf4" {...line} /></>}
    <rect x="-42" y="-28" width="84" height="56" rx="5" fill="#fff5ea" {...line} /><path d="M-41 26L-8-1M41 26L8-1M-41-26L0 6 41-26" fill="none" {...line} />
    <path transform="translate(0 6)" d="M0 10C-15 0-13-10-6-10-3-10-1-8 0-5 1-8 3-10 6-10 13-10 15 0 0 10Z" fill="#c4596f" {...line} />
  </g>
}
export function Gift({ tone, open }) {
  return <g className={`nv-gift ${open ? 'is-open' : ''}`}>
    <ellipse cy="2" rx="44" ry="7" fill="#6d4a55" opacity=".16" /><rect x="-34" y="-52" width="68" height="52" rx="3" fill={tone.box} {...line} /><rect x="-7" y="-51" width="14" height="50" fill={tone.ribbon} />
    <g className="nv-lid"><rect x="-39" y="-68" width="78" height="18" rx="4" fill={tone.box} {...line} /><rect x="-7" y="-67" width="14" height="16" fill={tone.ribbon} /><path d="M0-68C-10-92-36-88-28-74C-24-67-10-67 0-68C10-67 24-67 28-74C36-88 10-92 0-68Z" fill={tone.ribbon} {...line} /></g>
    <rect x="-46" y="-100" width="92" height="106" fill="transparent" />
  </g>
}
