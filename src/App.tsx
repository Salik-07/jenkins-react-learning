import { useState, type FormEvent } from 'react'
import { useTodos } from './todos/useTodos'
import './App.css'

function App() {
  const { todos, remaining, add, toggle, remove, clearCompleted } = useTodos()
  const [title, setTitle] = useState('')

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    debugger
    add(title)
    setTitle('')
  }

  return (
    <main className="app">
      <h1>Task Tracker</h1>

      <form className="new-todo" onSubmit={handleSubmit}>
        <input
          aria-label="New task"
          placeholder="What needs to be done?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button type="submit">Add</button>
      </form>

      {todos.length === 0 ? (
        <p className="empty">No tasks yet. Add one above.</p>
      ) : (
        <ul className="todo-list">
          {todos.map((todo) => (
            <li key={todo.id} className={todo.completed ? 'done' : undefined}>
              <label>
                <input type="checkbox" checked={todo.completed} onChange={() => toggle(todo.id)} />
                {todo.title}
              </label>
              <button aria-label={`Delete ${todo.title}`} onClick={() => remove(todo.id)}>
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      <footer className="summary">
        <span>
          {remaining} {remaining === 1 ? 'task' : 'tasks'} left
        </span>
        {todos.length > remaining && <button onClick={clearCompleted}>Clear completed</button>}
      </footer>
    </main>
  )
}

export default App
