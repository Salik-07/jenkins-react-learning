import { describe, expect, it } from 'vitest'
import { todosReducer, type Todo } from './todosReducer'

const todo = (id: string, completed = false): Todo => ({ id, title: `Task ${id}`, completed })

describe('todosReducer', () => {
  it('adds a todo with a trimmed title', () => {
    const result = todosReducer([], { type: 'added', id: '1', title: '  Write Jenkinsfile  ' })
    expect(result).toEqual([{ id: '1', title: 'Write Jenkinsfile', completed: false }])
  })

  it('ignores an empty title', () => {
    const state = [todo('1')]
    expect(todosReducer(state, { type: 'added', id: '2', title: '   ' })).toBe(state)
  })

  it('toggles only the matching todo', () => {
    const result = todosReducer([todo('1'), todo('2')], { type: 'toggled', id: '2' })
    expect(result.map((t) => t.completed)).toEqual([false, true])
  })

  it('removes a todo', () => {
    const result = todosReducer([todo('1'), todo('2')], { type: 'removed', id: '1' })
    expect(result.map((t) => t.id)).toEqual(['2'])
  })

  it.skip('clears completed todos', () => {
    const result = todosReducer([todo('1', true), todo('2')], { type: 'clearedCompleted' })
    expect(result.map((t) => t.id)).toEqual(['2'])
  })
})
