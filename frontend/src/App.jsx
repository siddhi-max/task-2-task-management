import { useEffect, useMemo, useState } from "react";
import api, { setAuthToken } from "./api";

const initialTask = { title: "", description: "", status: "Pending" };

function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("task_user") || "null"));
  const [token, setToken] = useState(() => localStorage.getItem("task_token"));
  const [page, setPage] = useState(() => (localStorage.getItem("task_token") ? "dashboard" : "login"));

  useEffect(() => {
    setAuthToken(token);
  }, [token]);

  function handleAuth(data) {
    localStorage.setItem("task_token", data.token);
    localStorage.setItem("task_user", JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    setPage("dashboard");
  }

  function logout() {
    localStorage.removeItem("task_token");
    localStorage.removeItem("task_user");
    setToken(null);
    setUser(null);
    setPage("login");
  }

  if (!token || !user) {
    return page === "register"
      ? <AuthPage mode="register" onSuccess={handleAuth} onSwitch={() => setPage("login")} />
      : <AuthPage mode="login" onSuccess={handleAuth} onSwitch={() => setPage("register")} />;
  }

  return <Dashboard user={user} onLogout={logout} />;
}

function AuthPage({ mode, onSuccess, onSwitch }) {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isRegister = mode === "register";

  async function submit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = isRegister ? "/auth/register" : "/auth/login";
      const { data } = await api.post(endpoint, form);
      onSuccess(data);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="brand">Task<span>Flow</span></div>
        <p className="eyebrow">TASK MANAGEMENT APPLICATION</p>
        <h1>{isRegister ? "Create your account" : "Welcome back"}</h1>
        <p className="muted">
          {isRegister ? "Organize your work and track progress." : "Sign in to manage your tasks."}
        </p>

        {error && <div className="alert">{error}</div>}

        <form onSubmit={submit}>
          {isRegister && (
            <label>
              Full name
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your name"
              />
            </label>
          )}

          <label>
            Email
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
            />
          </label>

          <label>
            Password
            <input
              required
              minLength={6}
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Minimum 6 characters"
            />
          </label>

          <button className="primary full" disabled={loading}>
            {loading ? "Please wait..." : isRegister ? "Create Account" : "Login"}
          </button>
        </form>

        <p className="switch-text">
          {isRegister ? "Already have an account?" : "Don't have an account?"}
          <button className="link-button" onClick={onSwitch}>
            {isRegister ? "Login" : "Register"}
          </button>
        </p>
      </div>
    </div>
  );
}

function Dashboard({ user, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(initialTask);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function loadTasks() {
    setLoading(true);
    try {
      const params = {};
      if (filter !== "All") params.status = filter;
      if (search.trim()) params.search = search.trim();
      const { data } = await api.get("/tasks", { params });
      setTasks(data);
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not load tasks");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(loadTasks, 250);
    return () => clearTimeout(timer);
  }, [filter, search]);

  async function saveTask(e) {
    e.preventDefault();
    setMessage("");
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/tasks/${editingId}`, form);
        setMessage("Task updated successfully.");
      } else {
        await api.post("/tasks", form);
        setMessage("Task created successfully.");
      }
      setForm(initialTask);
      setEditingId(null);
      await loadTasks();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not save task");
    } finally {
      setSaving(false);
    }
  }

  function editTask(task) {
    setEditingId(task._id);
    setForm({
      title: task.title,
      description: task.description,
      status: task.status
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteTask(id) {
    if (!window.confirm("Delete this task?")) return;
    try {
      await api.delete(`/tasks/${id}`);
      setMessage("Task deleted successfully.");
      await loadTasks();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not delete task");
    }
  }

  const stats = useMemo(() => ({
    total: tasks.length,
    pending: tasks.filter(t => t.status === "Pending").length,
    progress: tasks.filter(t => t.status === "In Progress").length,
    completed: tasks.filter(t => t.status === "Completed").length
  }), [tasks]);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">Task<span>Flow</span></div>
        <div className="user-area">
          <div className="avatar">{user.name.charAt(0).toUpperCase()}</div>
          <div className="user-name">{user.name}</div>
          <button className="logout" onClick={onLogout}>Logout</button>
        </div>
      </header>

      <main className="container">
        <section className="hero">
          <div>
            <p className="eyebrow">MY WORKSPACE</p>
            <h1>Task Management</h1>
            <p className="muted">Create, organize, update and track your tasks.</p>
          </div>
          <div className="hero-badge">✓ Secure workspace</div>
        </section>

        <div className="stats-grid">
          <Stat title="Total Tasks" value={stats.total} />
          <Stat title="Pending" value={stats.pending} />
          <Stat title="In Progress" value={stats.progress} />
          <Stat title="Completed" value={stats.completed} />
        </div>

        {message && <div className="success">{message}</div>}

        <section className="panel form-panel">
          <div className="panel-title">
            <div>
              <p className="eyebrow">{editingId ? "UPDATE TASK" : "NEW TASK"}</p>
              <h2>{editingId ? "Edit task" : "Add a task"}</h2>
            </div>
            {editingId && (
              <button className="secondary" onClick={() => { setEditingId(null); setForm(initialTask); }}>
                Cancel
              </button>
            )}
          </div>

          <form className="task-form" onSubmit={saveTask}>
            <label>
              Title
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Finish portfolio project"
              />
            </label>

            <label>
              Description
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Add details about this task..."
                rows="4"
              />
            </label>

            <label>
              Status
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option>Pending</option>
                <option>In Progress</option>
                <option>Completed</option>
              </select>
            </label>

            <button className="primary" disabled={saving}>
              {saving ? "Saving..." : editingId ? "Update Task" : "Create Task"}
            </button>
          </form>
        </section>

        <section className="panel">
          <div className="list-toolbar">
            <div>
              <p className="eyebrow">TASK LIST</p>
              <h2>Your tasks</h2>
            </div>
            <div className="filters">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks..."
              />
              <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option>All</option>
                <option>Pending</option>
                <option>In Progress</option>
                <option>Completed</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="empty">Loading tasks...</div>
          ) : tasks.length === 0 ? (
            <div className="empty">
              <div className="empty-icon">✓</div>
              <h3>No tasks found</h3>
              <p>Create your first task using the form above.</p>
            </div>
          ) : (
            <div className="task-list">
              {tasks.map(task => (
                <article className="task-card" key={task._id}>
                  <div className="task-main">
                    <div className="task-heading">
                      <h3>{task.title}</h3>
                      <StatusBadge status={task.status} />
                    </div>
                    <p>{task.description || "No description added."}</p>
                    <small>Created {new Date(task.createdAt).toLocaleString()}</small>
                  </div>
                  <div className="task-actions">
                    <button className="secondary" onClick={() => editTask(task)}>Edit</button>
                    <button className="danger" onClick={() => deleteTask(task._id)}>Delete</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer>TaskFlow • Full-stack Task Management Application</footer>
    </div>
  );
}

function Stat({ title, value }) {
  return (
    <div className="stat-card">
      <span>{title}</span>
      <strong>{value}</strong>
    </div>
  );
}

function StatusBadge({ status }) {
  const cls = status.toLowerCase().replace(" ", "-");
  return <span className={`status ${cls}`}>{status}</span>;
}

export default App;
