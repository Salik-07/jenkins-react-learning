import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App'

// Find elements the way a user does (labels, roles, text), not by CSS classes.
describe('App', () => {
  it('shows an empty state at first', () => {
    render(<App />)
    expect(screen.getByText('No tasks yet. Add one above.')).toBeInTheDocument()
  })

  it('adds, completes and deletes a task', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText('New task'), 'Learn Jenkins{Enter}')
    expect(screen.getByText('Learn Jenkins')).toBeInTheDocument()
    expect(screen.getByText('1 task left')).toBeInTheDocument()

    await user.click(screen.getByRole('checkbox', { name: 'Learn Jenkins' }))
    expect(screen.getByText('0 tasks left')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Delete Learn Jenkins' }))
    expect(screen.queryByText('Learn Jenkins')).not.toBeInTheDocument()
  })

  it('keeps tasks after a reload (localStorage)', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<App />)
    await user.type(screen.getByLabelText('New task'), 'Survive a reload{Enter}')

    unmount()
    render(<App />)
    expect(screen.getByText('Survive a reload')).toBeInTheDocument()
  })
})
