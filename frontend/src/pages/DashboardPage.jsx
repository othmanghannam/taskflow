import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useTasks } from '../hooks/useTasks'
import TaskForm from '../components/TaskForm'
import TaskList from '../components/TaskList'

const FILTERS = [
  { value: '', label: 'Toutes' },
  { value: 'TODO', label: 'À faire' },
  { value: 'IN_PROGRESS', label: 'En cours' },
  { value: 'DONE', label: 'Terminées' },
]

export default function DashboardPage() {
  const { user, logout } = useAuth()
  const [status, setStatus] = useState('')
  const { tasks, loading, error, add, update, remove, reload } = useTasks(status)

  return (
    <>
      <header className="topbar">
        <span className="logo">TaskFlow</span>
        <span className="muted">{user.fullName}</span>
        <button onClick={logout}>Se déconnecter</button>
      </header>

      <main className="dashboard">
        <h1>Bonjour {user.fullName.split(' ')[0]}</h1>
        <TaskForm onSubmit={add} />

        <div className="filters" role="group" aria-label="Filtrer par statut">
          {FILTERS.map((f) => (
            <button key={f.value} className={status === f.value ? 'active' : ''} onClick={() => setStatus(f.value)}>
              {f.label}
            </button>
          ))}
        </div>

        {loading && <p className="muted">Chargement des tâches…</p>}
        {error && (
          <p className="error">
            {error} <button onClick={reload}>Réessayer</button>
          </p>
        )}
        {!loading && !error && (
          <>
            <p className="muted">{tasks.length} tâche{tasks.length > 1 ? 's' : ''}</p>
            <TaskList tasks={tasks} onUpdate={update} onDelete={remove} />
          </>
        )}
      </main>
    </>
  )
}
