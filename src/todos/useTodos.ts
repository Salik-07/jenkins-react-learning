import { useEffect, useReducer } from 'react'
import { todosReducer, type Todo } from './todosReducer'

const STORAGE_KEY = 'task-tracker.todos'

function loadTodos(): Todo[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Todo[]) : []
  } catch {
    return []
  }
}

export function useTodos() {
  const [todos, dispatch] = useReducer(todosReducer, [], loadTodos)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  }, [todos])

  return {
    todos,
    remaining: todos.filter((t) => !t.completed).length,
    add: (title: string) => dispatch({ type: 'added', id: crypto.randomUUID(), title }),
    toggle: (id: string) => dispatch({ type: 'toggled', id }),
    remove: (id: string) => dispatch({ type: 'removed', id }),
    clearCompleted: () => dispatch({ type: 'clearedCompleted' }),
  }
}
