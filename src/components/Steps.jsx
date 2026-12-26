// A thin line cut into one segment per lesson (or session), filled as you go.
function Steps({ total, done }) {
  return (
    <span className="steps" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <i className={i < done ? 'on' : ''} key={i} />
      ))}
    </span>
  )
}

export default Steps
