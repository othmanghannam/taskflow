import { useState } from 'react'

const NEXT = { TODO: 'IN_PROGRESS', IN_PROGRESS: 'DONE', DONE: 'TODO' }
const LABEL = { TODO: 'À faire', IN_PROGRESS: 'En cours', DONE: 'Terminée' }

// "2026-12-20" → "20/12/2026" sans passer par Date (évite les décalages de fuseau horaire)
const formatDate = (iso) => iso.split('-').reverse().join('/')

function isOverdue(task) {
  if (!task.dueDate || task.status === 'DONE') return false
  const d = new Date()
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  return task.dueDate < today
}

export default function TaskItem({ task, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(task.title)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const run = async (action) => {
    setBusy(true)
    setError('')
    try {
      await action()
      return true
    } catch (err) {
      const data = err.response?.data
      setError(data?.errors?.title ?? data?.message ?? 'Action impossible')
      return false
    } finally {
      setBusy(false)
    }
  }

  const changeStatus = () => run(() => onUpdate(task.id, { ...task, status: NEXT[task.status] }))

  const saveTitle = async (e) => {
    e.preventDefault()
    const ok = await run(() => onUpdate(task.id, { ...task, title }))
    if (ok) setEditing(false)
  }

  const remove = () => {
    if (window.confirm(`Supprimer « ${task.title} » ?`)) run(() => onDelete(task.id))
  }

  return (
    <li className={`task task--${task.status.toLowerCase()}`}>
      {editing ? (
        <form className="task__edit" onSubmit={saveTitle}>
          <input value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Nouveau titre" autoFocus />
          <button className="primary" disabled={busy}>Enregistrer</button>
          <button type="button" onClick={() => { setEditing(false); setTitle(task.title); setError('') }}>
            Annuler
          </button>
        </form>
      ) : (
        <div className="task__main">
          <span className="task__title">{task.title}</span>
          {task.dueDate && (
            <small className={isOverdue(task) ? 'late' : ''}>
              {isOverdue(task) ? 'En retard, ' : ''}pour le {formatDate(task.dueDate)}
            </small>
          )}
        </div>
      )}
      {!editing && (
        <div className="task__actions">
          <button className={`status status--${task.status.toLowerCase()}`} onClick={changeStatus} disabled={busy}
                  title="Cliquer pour passer au statut suivant">
            {LABEL[task.status]}
          </button>
          <button onClick={() => setEditing(true)} disabled={busy}>Modifier</button>
          <button className="danger" onClick={remove} disabled={busy} aria-label={`Supprimer ${task.title}`}>
            Supprimer
          </button>
        </div>
      )}
      {error && <p className="error full">{error}</p>}
    </li>
  )
}
