import { useState } from 'react'

export default function TaskForm({ onSubmit }) {
  const [title, setTitle] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault() // empêche le rechargement de la page
    if (!title.trim()) {
      setErrors({ title: 'Le titre est obligatoire' })
      return
    }
    setSending(true)
    try {
      await onSubmit({ title, dueDate: dueDate || null })
      setTitle('')
      setDueDate('')
      setErrors({})
    } catch (err) {
      // Erreurs renvoyées par l'API : { errors: { title: "...", dueDate: "..." } }
      setErrors(err.response?.data?.errors ?? { global: "Erreur pendant l'ajout, réessaie." })
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="task-form" noValidate>
      <div className="field grow">
        <label htmlFor="task-title">Nouvelle tâche</label>
        <input
          id="task-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Par exemple : réviser les hooks React"
          maxLength={100}
        />
        {errors.title && <p className="error">{errors.title}</p>}
      </div>
      <div className="field">
        <label htmlFor="task-due">Échéance</label>
        <input id="task-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        {errors.dueDate && <p className="error">{errors.dueDate}</p>}
      </div>
      <button className="primary" disabled={sending}>
        {sending ? 'Ajout…' : 'Ajouter'}
      </button>
      {errors.global && <p className="error full">{errors.global}</p>}
    </form>
  )
}
