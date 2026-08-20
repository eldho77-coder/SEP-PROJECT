import { useEffect, useState, useCallback, useMemo } from "react";
import api from "./api";
import Auth from "./components/Auth";
import TaskForm from "./components/TaskForm";
import TaskItem from "./components/TaskItem";
import TaskFilters from "./components/TaskFilters";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return Boolean(localStorage.getItem("access_token"));
  });
  const [username, setUsername] = useState(() => {
    return localStorage.getItem("username") || "User";
  });
  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [taskError, setTaskError] = useState("");
  const [filter, setFilter] = useState("all");

  const getTasks = useCallback(async () => {
    if (!localStorage.getItem("access_token")) return;
    setLoadingTasks(true);
    setTaskError("");
    try {
      const response = await api.get("tasks/");
      setTasks(response.data);
    } catch (error) {
      console.error("Error loading tasks:", error);
      setTaskError("Failed to fetch tasks. Please try again.");
    } finally {
      setLoadingTasks(false);
    }
  }, []);

  useEffect(() => {
    const handleAuthChange = () => {
      const token = localStorage.getItem("access_token");
      setIsAuthenticated(Boolean(token));
      setUsername(localStorage.getItem("username") || "User");
      if (!token) {
        setTasks([]);
      }
    };

    window.addEventListener("auth-changed", handleAuthChange);
    return () => window.removeEventListener("auth-changed", handleAuthChange);
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      getTasks();
    }
  }, [isAuthenticated, getTasks]);

  const handleAuthSuccess = (loggedUsername) => {
    setIsAuthenticated(true);
    setUsername(loggedUsername);
    getTasks();
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("username");
    setIsAuthenticated(false);
    setTasks([]);
  };

  // CRUD Operations
  const handleAddTask = async (title) => {
    setTaskError("");
    try {
      const response = await api.post("tasks/", { title });
      setTasks((prev) => [response.data, ...prev]);
    } catch (error) {
      console.error("Error adding task:", error);
      setTaskError("Could not create task. Please try again.");
      throw error;
    }
  };

  const handleToggleTask = async (task) => {
    const nextCompleted = !task.is_completed;
    // Optimistic update
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, is_completed: nextCompleted } : t))
    );

    try {
      const response = await api.patch(`tasks/${task.id}/`, {
        is_completed: nextCompleted,
      });
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? response.data : t))
      );
    } catch (error) {
      console.error("Error updating task status:", error);
      setTaskError("Failed to update task status.");
      // Rollback on error
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, is_completed: task.is_completed } : t))
      );
    }
  };

  const handleUpdateTitle = async (id, title) => {
    try {
      const response = await api.patch(`tasks/${id}/`, { title });
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? response.data : t))
      );
    } catch (error) {
      console.error("Error renaming task:", error);
      setTaskError("Failed to rename task.");
      throw error;
    }
  };

  const handleDeleteTask = async (id) => {
    // Optimistic update
    const previousTasks = [...tasks];
    setTasks((prev) => prev.filter((t) => t.id !== id));

    try {
      await api.delete(`tasks/${id}/`);
    } catch (error) {
      console.error("Error deleting task:", error);
      setTaskError("Failed to delete task.");
      setTasks(previousTasks);
    }
  };

  // Filtered tasks and counts
  const totalCount = tasks.length;
  const completedCount = useMemo(() => tasks.filter((t) => t.is_completed).length, [tasks]);
  const activeCount = totalCount - completedCount;

  const filteredTasks = useMemo(() => {
    if (filter === "active") return tasks.filter((t) => !t.is_completed);
    if (filter === "completed") return tasks.filter((t) => t.is_completed);
    return tasks;
  }, [tasks, filter]);

  if (!isAuthenticated) {
    return <Auth onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="app-layout">
      <header className="app-header">
        <div className="header-brand">
          <div className="brand-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 11l3 3L22 4" />
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
            </svg>
          </div>
          <h1>TaskFlow</h1>
        </div>

        <div className="user-nav">
          <span className="user-greeting">
            Signed in as <strong>{username}</strong>
          </span>
          <button onClick={handleLogout} className="btn btn-secondary btn-sm" id="logout-btn">
            Sign Out
          </button>
        </div>
      </header>

      <main className="app-main">
        <div className="dashboard-container">
          <div className="dashboard-header">
            <h2>My Tasks</h2>
            <span className="task-count-pill">{totalCount} {totalCount === 1 ? "task" : "tasks"}</span>
          </div>

          <TaskForm onAddTask={handleAddTask} />

          {taskError && (
            <div className="alert-banner alert-error" role="alert">
              {taskError}
              <button
                type="button"
                className="alert-dismiss"
                onClick={() => setTaskError("")}
                aria-label="Dismiss error"
              >
                &times;
              </button>
            </div>
          )}

          {totalCount > 0 && (
            <TaskFilters
              filter={filter}
              onFilterChange={setFilter}
              totalCount={totalCount}
              activeCount={activeCount}
              completedCount={completedCount}
            />
          )}

          {loadingTasks ? (
            <div className="loading-state">
              <span className="spinner"></span>
              <p>Loading your tasks...</p>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="empty-state">
              {totalCount === 0 ? (
                <>
                  <div className="empty-icon">📝</div>
                  <p className="empty-title">You have no tasks yet</p>
                  <p className="empty-subtitle">Type a task above and press Enter or click Add Task.</p>
                </>
              ) : filter === "active" ? (
                <>
                  <div className="empty-icon">🎉</div>
                  <p className="empty-title">All caught up!</p>
                  <p className="empty-subtitle">No active tasks remaining. Great job!</p>
                </>
              ) : (
                <>
                  <div className="empty-icon">⏳</div>
                  <p className="empty-title">No completed tasks yet</p>
                  <p className="empty-subtitle">Mark tasks done using the checkboxes as you finish them.</p>
                </>
              )}
            </div>
          ) : (
            <ul className="task-list">
              {filteredTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onToggle={handleToggleTask}
                  onUpdate={handleUpdateTitle}
                  onDelete={handleDeleteTask}
                />
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;