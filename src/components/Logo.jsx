// The K: a heavy stem, one arm up, and one leg striding forward in red.
const tones = {
  light: { body: '#0a0a0a', leg: '#e30613' },
  dark: { body: '#fff', leg: '#e30613' },
  red: { body: '#0a0a0a', leg: '#fff' },
}

export function LogoMark({ size = 36, tone = 'light', className = 'logo-mark' }) {
  const { body, leg } = tones[tone]
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 48 48" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
      <path fill={body} d="M2 0h15v48H2zM19 23 30 0h16L35 23z" />
      <path className="leg" fill={leg} d="M19 25h16l11 23H30z" />
    </svg>
  )
}

function Brand({ onClick, tone = 'light' }) {
  return (
    <button className={`brand ${tone === 'light' ? '' : 'inverted'}`} onClick={onClick} type="button" aria-label="Karim.ai home">
      <LogoMark size={32} tone={tone} />
      <span className="wordmark">Karim.ai</span>
    </button>
  )
}

export default Brand
