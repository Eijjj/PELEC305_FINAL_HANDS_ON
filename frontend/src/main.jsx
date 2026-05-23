import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/tasks/';

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  async function fetchTasks() {
    try {
      setError('');
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error('Unable to load tasks.');
      }

      const data = await response.json();
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  async function addTask(event) {
    event.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      return;
    }

    try {
      setError('');
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: trimmedTitle,
          is_completed: false,
        }),
      });

      if (!response.ok) {
        throw new Error('Unable to add task.');
      }

      const newTask = await response.json();
      setTasks((currentTasks) => [newTask, ...currentTasks]);
      setTitle('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function markComplete(task) {
    try {
      setError('');
      const response = await fetch(`${API_URL}${task.id}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          is_completed: true,
        }),
      });

      if (!response.ok) {
        throw new Error('Unable to update task.');
      }

      const updatedTask = await response.json();
      setTasks((currentTasks) =>
        currentTasks.map((currentTask) =>
          currentTask.id === updatedTask.id ? updatedTask : currentTask
        )
      );
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    fetchTasks();
  }, []);

  return (
    <main className="app-shell">
      <section className="task-panel">
        <div className="panel-header">
          <h1>Task Management System</h1>
          <p>Simple task tracker using Django REST Framework and ReactJS</p>
        </div>

        <form className="task-form" onSubmit={addTask}>
          <input
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Enter a new task"
            aria-label="Task title"
          />
          <button type="submit">Add Task</button>
        </form>

        {error && <p className="status error">{error}</p>}
        {isLoading && <p className="status">Loading tasks...</p>}

        {!isLoading && (
          <ul className="task-list">
            {tasks.length === 0 ? (
              <li className="empty-state">No tasks yet. Add your first one above.</li>
            ) : (
              tasks.map((task) => (
                <li
                  key={task.id}
                  className={`task-item ${task.is_completed ? 'is-completed' : ''}`}
                >
                  <span>{task.title}</span>
                  {task.is_completed ? (
                    <small>Completed</small>
                  ) : (
                    <button type="button" onClick={() => markComplete(task)}>
                      Mark Complete
                    </button>
                  )}
                </li>
              ))
            )}
          </ul>
        )}
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
