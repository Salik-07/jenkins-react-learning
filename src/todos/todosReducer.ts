export type Todo = {
  id: string
  title: string
  completed: boolean
}

export type TodoAction =
  | { type: 'added'; id: string; title: string }
  | { type: 'toggled'; id: string }
  | { type: 'removed'; id: string }
  | { type: 'clearedCompleted' }

// Pure function: same input -> same output, no side effects. Easy to unit-test in CI.
export function todosReducer(todos: Todo[], action: TodoAction): Todo[] {
  switch (action.type) {
    case 'added': {
      const title = action.title.trim()
      if (!title) return todos
      return [...todos, { id: action.id, title, completed: false }]
    }
    case 'toggled':
      return todos.map((t) => (t.id === action.id ? { ...t, completed: !t.completed } : t))
    case 'removed':
      debugger
      return todos.filter((t) => t.id !== action.id)
    case 'clearedCompleted':
      return todos.filter((t) => !t.completed)
  }
}
