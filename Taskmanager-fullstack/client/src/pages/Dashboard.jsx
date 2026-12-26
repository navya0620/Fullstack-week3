import { useCallback, useEffect, useRef, useState } from "react";
import api from "../api";
import TaskForm from "../components/TaskForm.jsx";
import TaskFilters from "../components/TaskFilters.jsx";
import TaskItem from "../components/TaskItem.jsx";

const DEFAULT_FILTERS = { status: "all", priority: "all", sort: "newest" };

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const latestRequest = useRef(0); // ignore responses that arrive out of order

  // Wait 300 ms after typing stops before searching
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // READ: ask the server for the tasks that match the current filters
  const loadTasks = useCallback(async () => {
    const requestId = ++latestRequest.current;
    try {
      const params = { status: filters.status, priority: filters.priority, sort: filters.sort };
      if (debouncedSearch) params.search = debouncedSearch;
      const { data } = await api.get("/tasks", { params });
      if (requestId !== latestRequest.current) return;
      setTasks(data);
      setError("");
    } catch (err) {
      if (requestId !== latestRequest.current) return;
      setError(err.response?.data?.message || "Could not load tasks.");
    } finally {
      if (requestId === latestRequest.current) setLoaded(true);
    }
  }, [filters, debouncedSearch]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const changeFilter = (name, value) => setFilters((current) => ({ ...current, [name]: value }));

  const clearFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setSearch("");
    setDebouncedSearch("");
  };

  const hasActiveFilters =
    filters.status !== "all" || filters.priority !== "all" || filters.sort !== "newest" || search !== "";

  // CREATE, UPDATE, DELETE: call the API, then reload so the list always matches the filters
  const addTask = async (taskData) => {
    try {
      await api.post("/tasks", taskData);
      await loadTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Could not add the task.");
    }
  };

  const updateTask = async (id, updates) => {
    try {
      await api.put(`/tasks/${id}`, updates);
      await loadTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update the task.");
    }
  };

  const toggleTask = (task) => updateTask(task._id, { completed: !task.completed });

  const deleteTask = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      await loadTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete the task.");
    }
  };

  const doneCount = tasks.filter((t) => t.completed).length;

  return (
    <div className="dashboard">
      <h2>My tasks</h2>
      <TaskForm onAdd={addTask} />

      <TaskFilters
        filters={filters}
        search={search}
        onFilterChange={changeFilter}
        onSearchChange={setSearch}
        onClear={clearFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {error && <p className="error">{error}</p>}

      {!loaded ? (
        <p className="muted">Loading tasks...</p>
      ) : tasks.length === 0 ? (
        <p className="empty">
          {hasActiveFilters ? "No tasks match your filters." : "No tasks yet. Add your first one above."}
        </p>
      ) : (
        <>
          <p className="muted">
            Showing {tasks.length} {tasks.length === 1 ? "task" : "tasks"} ({doneCount} completed)
          </p>
          <ul className="task-list">
            {tasks.map((task) => (
              <TaskItem
                key={task._id}
                task={task}
                onToggle={toggleTask}
                onUpdate={updateTask}
                onDelete={deleteTask}
              />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export default Dashboard;