import React, {StrictMode, useEffect, useMemo, useState} from 'react';
import {createRoot} from 'react-dom/client';
import './styles.css';

const STORAGE_KEY = 'vladimirova_lab5_todos';

const FILTERS = [
  {id: 'all', label: 'Все'},
  {id: 'active', label: 'Активные'},
  {id: 'completed', label: 'Выполненные'},
];

function loadTodos() {
  try {
    const storedTodos = localStorage.getItem(STORAGE_KEY);
    const parsedTodos = storedTodos ? JSON.parse(storedTodos) : [];
    return Array.isArray(parsedTodos) ? parsedTodos : [];
  } catch {
    return [];
  }
}

function getTaskWord(count) {
  const lastDigit = count % 10;
  const lastTwoDigits = count % 100;

  if (lastDigit === 1 && lastTwoDigits !== 11) {
    return 'задача';
  }
  if (
    lastDigit >= 2 &&
    lastDigit <= 4 &&
    (lastTwoDigits < 12 || lastTwoDigits > 14)
  ) {
    return 'задачи';
  }
  return 'задач';
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m5 12.5 4.2 4.2L19 7" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16M9 7V4h6v3m3 0-.8 13H6.8L6 7m4 4v5m4-5v5" />
    </svg>
  );
}

function App() {
  const [todos, setTodos] = useState(loadTodos);
  const [filter, setFilter] = useState('all');
  const [draft, setDraft] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos]);

  const counts = useMemo(() => {
    const completed = todos.filter((todo) => todo.completed).length;
    return {
      all: todos.length,
      completed,
      active: todos.length - completed,
    };
  }, [todos]);

  const visibleTodos = useMemo(() => {
    if (filter === 'active') {
      return todos.filter((todo) => !todo.completed);
    }
    if (filter === 'completed') {
      return todos.filter((todo) => todo.completed);
    }
    return todos;
  }, [filter, todos]);

  function addTodo(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) {
      return;
    }

    const id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random()}`;

    setTodos((currentTodos) => [
      {id, text, completed: false, createdAt: Date.now()},
      ...currentTodos,
    ]);
    setDraft('');
  }

  function toggleTodo(id) {
    setTodos((currentTodos) =>
      currentTodos.map((todo) =>
        todo.id === id ? {...todo, completed: !todo.completed} : todo,
      ),
    );
  }

  function deleteTodo(id) {
    setTodos((currentTodos) => currentTodos.filter((todo) => todo.id !== id));
  }

  function clearCompleted() {
    setTodos((currentTodos) => currentTodos.filter((todo) => !todo.completed));
  }

  const progress =
    counts.all === 0 ? 0 : Math.round((counts.completed / counts.all) * 100);

  return (
    <div className="app-shell">
      <header className="hero">
        <div className="hero-topline">
          <a
            className="brand"
            href="#top"
            aria-label="Список задач, на главную"
          >
            <span className="brand-mark">
              <CheckIcon />
            </span>
            <span>лист дел</span>
          </a>
          <span className="hero-date">МОЙ ПЛАН НА ДЕНЬ</span>
        </div>

        <div className="hero-content" id="top">
          <div className="hero-copy">
            <p className="eyebrow">МЕНЬШЕ ШУМА, БОЛЬШЕ ЯСНОСТИ</p>
            <h1>
              Дела под <span>контролем.</span>
            </h1>
            <p className="hero-description">
              Записывайте важное, отмечайте сделанное и двигайтесь дальше в
              своём темпе.
            </p>
          </div>
          <div
            className="progress-card"
            aria-label={`Выполнено ${progress}% задач`}
          >
            <div
              className="progress-orbit"
              style={{'--progress': `${progress}%`}}
            >
              <div className="progress-center">
                <strong>{progress}%</strong>
                <span>готово</span>
              </div>
            </div>
            <p>Ваш сегодняшний прогресс</p>
          </div>
        </div>

        <div className="hero-decoration hero-decoration-one" />
        <div className="hero-decoration hero-decoration-two" />
      </header>

      <div className="workspace">
        <section className="stats" aria-label="Сводка задач">
          <article className="stat-card stat-card-total">
            <span className="stat-icon stat-icon-total">◎</span>
            <div>
              <span className="stat-label">Всего задач</span>
              <strong>{counts.all}</strong>
            </div>
          </article>
          <article className="stat-card">
            <span className="stat-icon stat-icon-active">◷</span>
            <div>
              <span className="stat-label">В процессе</span>
              <strong>{counts.active}</strong>
            </div>
          </article>
          <article className="stat-card">
            <span className="stat-icon stat-icon-completed">✓</span>
            <div>
              <span className="stat-label">Выполнено</span>
              <strong>{counts.completed}</strong>
            </div>
          </article>
        </section>

        <section className="todo-panel" aria-labelledby="todo-heading">
          <div className="panel-heading">
            <div>
              <p className="section-kicker">ВАШ СПИСОК</p>
              <h2 id="todo-heading">Что нужно сделать?</h2>
            </div>
            {counts.completed > 0 && (
              <button
                className="text-button"
                type="button"
                onClick={clearCompleted}
              >
                Очистить выполненные
              </button>
            )}
          </div>

          <form className="todo-form" onSubmit={addTodo}>
            <label className="visually-hidden" htmlFor="todo-input">
              Новая задача
            </label>
            <input
              id="todo-input"
              data-testid="todo-input"
              type="text"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Например, подготовить презентацию"
              autoComplete="off"
              maxLength={160}
              required
            />
            <button
              className="add-button"
              data-testid="todo-add"
              type="submit"
              disabled={!draft.trim()}
            >
              <PlusIcon />
              <span>Добавить задачу</span>
            </button>
          </form>

          <div className="list-toolbar">
            <div className="filters" role="group" aria-label="Фильтр задач">
              {FILTERS.map((item) => (
                <button
                  className={`filter-button${filter === item.id ? ' is-selected' : ''}`}
                  data-testid="todo-filter"
                  type="button"
                  key={item.id}
                  aria-pressed={filter === item.id}
                  onClick={() => setFilter(item.id)}
                >
                  {item.label}
                  <span>{counts[item.id]}</span>
                </button>
              ))}
            </div>
            <span className="list-count">
              {visibleTodos.length} {getTaskWord(visibleTodos.length)}
            </span>
          </div>

          <ul className="todo-list" data-testid="todo-list">
            {visibleTodos.length > 0 ? (
              visibleTodos.map((todo) => (
                <li
                  className={`todo-item${todo.completed ? ' is-completed' : ''}`}
                  data-testid="todo-item"
                  key={todo.id}
                >
                  <button
                    className="complete-button"
                    type="button"
                    aria-label={
                      todo.completed
                        ? `Вернуть задачу «${todo.text}» в активные`
                        : `Отметить задачу «${todo.text}» выполненной`
                    }
                    aria-pressed={todo.completed}
                    onClick={() => toggleTodo(todo.id)}
                  >
                    {todo.completed && <CheckIcon />}
                  </button>
                  <span className="todo-text">{todo.text}</span>
                  <span className="task-state">
                    {todo.completed ? 'Готово' : 'Активна'}
                  </span>
                  <button
                    className="delete-button"
                    type="button"
                    aria-label={`Удалить задачу «${todo.text}»`}
                    onClick={() => deleteTodo(todo.id)}
                  >
                    <TrashIcon />
                  </button>
                </li>
              ))
            ) : (
              <li className="empty-state" data-testid="todo-empty">
                <span className="empty-icon">✳</span>
                <strong>
                  {filter === 'completed'
                    ? 'Пока нет выполненных задач'
                    : filter === 'active'
                      ? 'Все задачи выполнены'
                      : 'Список пока пуст'}
                </strong>
                <span>
                  {filter === 'all'
                    ? 'Добавьте первую задачу — она появится здесь.'
                    : 'Попробуйте выбрать другой фильтр.'}
                </span>
              </li>
            )}
          </ul>

          <footer className="panel-footer">
            <span className="footer-dot" />
            <span>Ваш список сохраняется автоматически</span>
            <span className="footer-shortcut">
              СДЕЛАНО С ЗАБОТОЙ О ВАШЕМ ВРЕМЕНИ
            </span>
          </footer>
        </section>

        <footer className="page-footer">
          <span>один шаг за раз — тоже движение</span>
          <span className="page-footer-variant">LAB 05 · ВАРИАНТ 29</span>
        </footer>
      </div>
    </div>
  );
}

const rootElement = document.querySelector('[data-testid="app"]');

if (!rootElement) {
  throw new Error('Корневой элемент приложения не найден.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
