import { useEffect, useMemo, useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000";

function App() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTodos = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/todos`);
        if (!response.ok) {
          throw new Error("Failed to load todos");
        }
        const data = await response.json();
        setTodos(data);
      } catch (err) {
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchTodos();
  }, []);

  const remaining = useMemo(
    () => todos.filter((todo) => !todo.done).length,
    [todos],
  );

  const handleAdd = async (event) => {
    event.preventDefault();
    const value = text.trim();
    if (!value) {
      return;
    }
    setError("");
    try {
      const response = await fetch(`${API_BASE}/api/todos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: value }),
      });
      if (!response.ok) {
        throw new Error("Failed to create todo");
      }
      const created = await response.json();
      setTodos((current) => [created, ...current]);
      setText("");
    } catch (err) {
      setError(err.message || "Something went wrong");
    }
  };

  const handleToggle = async (todo) => {
    setError("");
    try {
      const response = await fetch(`${API_BASE}/api/todos/${todo._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ done: !todo.done }),
      });
      if (!response.ok) {
        throw new Error("Failed to update todo");
      }
      const updated = await response.json();
      setTodos((current) =>
        current.map((item) => (item._id === updated._id ? updated : item)),
      );
    } catch (err) {
      setError(err.message || "Something went wrong");
    }
  };

  const handleDelete = async (todo) => {
    setError("");
    try {
      const response = await fetch(`${API_BASE}/api/todos/${todo._id}`, {
        method: "DELETE",
      });
      if (!response.ok && response.status !== 204) {
        throw new Error("Failed to delete todo");
      }
      setTodos((current) => current.filter((item) => item._id !== todo._id));
    } catch (err) {
      setError(err.message || "Something went wrong");
    }
  };

  const handleClear = async () => {
    setError("");
    try {
      const response = await fetch(`${API_BASE}/api/todos?done=true`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error("Failed to clear completed todos");
      }
      setTodos((current) => current.filter((todo) => !todo.done));
    } catch (err) {
      setError(err.message || "Something went wrong");
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <div className="mx-auto flex max-w-3xl flex-col gap-8 px-6 pb-16 pt-14">
        <header className="flex flex-col gap-2">
          <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
            Todo
          </p>
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
            Deployment checklist
          </h1>
          <p className="max-w-xl text-sm text-slate-500">
            Simple, focused tasks with just enough structure.
          </p>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <form
            onSubmit={handleAdd}
            className="flex flex-col gap-3 md:flex-row"
          >
            <div className="flex-1">
              <label className="text-xs text-slate-500" htmlFor="todo">
                New task
              </label>
              <input
                id="todo"
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="Add a task"
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
            >
              Add
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500">
            <span>{remaining} remaining</span>
            <button
              type="button"
              onClick={handleClear}
              className="rounded-full border border-slate-200 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-slate-500 transition hover:border-slate-300 hover:text-slate-900"
            >
              Clear done
            </button>
          </div>
          {error ? (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
              {error}
            </div>
          ) : null}
        </section>

        <section className="space-y-2">
          {loading ? (
            <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
              Loading tasks...
            </div>
          ) : todos.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
              All clear. Add a task to get started.
            </div>
          ) : (
            todos.map((todo) => (
              <article
                key={todo._id}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-4 py-3 transition hover:border-slate-300"
              >
                <label className="flex flex-1 items-center gap-3">
                  <input
                    type="checkbox"
                    checked={todo.done}
                    onChange={() => handleToggle(todo)}
                    className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-300"
                  />
                  <span
                    className={`text-sm transition ${
                      todo.done
                        ? "text-slate-400 line-through"
                        : "text-slate-900"
                    }`}
                  >
                    {todo.text}
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() => handleDelete(todo)}
                  className="rounded-full border border-transparent px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-slate-400 transition hover:border-slate-200 hover:text-slate-900"
                >
                  Remove
                </button>
              </article>
            ))
          )}
        </section>
      </div>
    </div>
  );
}

export default App;
