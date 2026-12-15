function Brand({ onClick }) {
  return (
    <button className="brand" onClick={onClick} type="button" aria-label="Karim.ai home">
      <span className="brand-mark">K</span>
      <span>
        Karim<em>.ai</em>
      </span>
    </button>
  )
}

export default Brand
