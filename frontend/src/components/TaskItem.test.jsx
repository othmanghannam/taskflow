import { fireEvent, render, screen } from '@testing-library/react'
import TaskItem from './TaskItem'

test('passe la tâche au statut suivant au clic', () => {
  const onUpdate = vi.fn().mockResolvedValue()
  const task = { id: 1, title: 'Réviser', status: 'TODO', dueDate: null }

  render(<TaskItem task={task} onUpdate={onUpdate} onDelete={() => {}} />)
  fireEvent.click(screen.getByText('À faire'))

  expect(onUpdate).toHaveBeenCalledWith(1, { ...task, status: 'IN_PROGRESS' })
})

test('affiche la date au format français', () => {
  const task = { id: 2, title: 'Rendu', status: 'TODO', dueDate: '2099-12-20' }
  render(<TaskItem task={task} onUpdate={() => {}} onDelete={() => {}} />)
  expect(screen.getByText('pour le 20/12/2099')).toBeInTheDocument()
})
