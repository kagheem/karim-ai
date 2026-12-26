import { useState } from 'react'
import { useStore } from '../store'

function Toast() {
  const { toast } = useStore()
  // Keep the last message so it is still readable while the toast slides away.
  const [last, setLast] = useState(null)
  if (toast && toast !== last) setLast(toast)

  return (
    <div role="status">
      <div className="toast" data-open={Boolean(toast)}>
        {last?.text}
      </div>
    </div>
  )
}

export default Toast
