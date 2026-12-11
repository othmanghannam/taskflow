import { useCallback, useEffect, useState } from 'react'
import * as tasksApi from '../api/tasks'

export function useTasks(status) {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await tasksApi.getTasks({ status: status || undefined, size: 50 })
      setTasks(data.content)
    } catch {
      setError('Impossible de charger les tâches.')
    } finally {
      setLoading(false)
    }
  }, [status])

  useEffect(() => {
    load()
  }, [load])

  const add = async (task) => {
    const created = await tasksApi.createTask(task)
    // Si un filtre est actif et que la nouvelle tâche n'y correspond pas, on ne l'affiche pas
    if (!status || created.status === status) setTasks((t) => [created, ...t])
  }

  const update = async (id, task) => {
    const updated = await tasksApi.updateTask(id, task)
    setTasks((t) =>
      status && updated.status !== status
        ? t.filter((x) => x.id !== id)
        : t.map((x) => (x.id === id ? updated : x)),
    )
  }

  const remove = async (id) => {
    await tasksApi.deleteTask(id)
    setTasks((t) => t.filter((x) => x.id !== id))
  }

  return { tasks, loading, error, add, update, remove, reload: load }
}
