import { fireEvent, render, screen } from '@testing-library/react'
import TaskForm from './TaskForm'

test("refuse un titre vide sans appeler l'API", () => {
  const onSubmit = vi.fn()
  render(<TaskForm onSubmit={onSubmit} />)

  fireEvent.click(screen.getByText('Ajouter'))

  expect(screen.getByText('Le titre est obligatoire')).toBeInTheDocument()
  expect(onSubmit).not.toHaveBeenCalled()
})
