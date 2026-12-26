import Brand, { LogoMark } from './Logo'

function AuthArt({ title, text }) {
  return (
    <section className="auth-art">
      <LogoMark className="poster-k" size={undefined} tone="red" />
      <Brand tone="red" />
      <h1>{title}</h1>
      <p>{text}</p>
    </section>
  )
}

export default AuthArt
