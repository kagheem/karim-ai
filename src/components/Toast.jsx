import { useStore } from '../store'

function Toast() {
  const { toast } = useStore()
  if (!toast) return null

  return (
    <div className="toast" role="status" key={toast.id}>
      {toast.text}
    </div>
  )
}

export default Toast
