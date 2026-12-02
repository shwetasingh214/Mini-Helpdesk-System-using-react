


import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "http://localhost:3000/tasks";

function App() {
  const [tasks, setTasks] = useState([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [userName, setUserName] = useState("");
  const [status, setStatus] = useState("Open");
  const [priority, setPriority] = useState("Medium");

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterPriority, setFilterPriority] = useState("All");

  const [loading, setLoading] = useState(true);

  // Fetch tasks from MySQL database
  async function fetchTasks() {
    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Failed to fetch tasks");
      }

      const data = await response.json();
      setTasks(data);

    } catch (error) {
      console.error("Error fetching tasks:", error);
      alert("Could not load tasks from database");
    } finally {
      setLoading(false);
    }
  }

  // Load tasks when React application starts
  useEffect(() => {
    fetchTasks();
  }, []);

  // Create new task in MySQL
  async function handleSubmit(e) {
    e.preventDefault();

    if (!title.trim() || !userName.trim()) {
      alert("Please enter user name and task title");
      return;
    }

    const newTask = {
      title: title.trim(),
      description,
      user_name: userName.trim(),
      status,
      priority
    };

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(newTask)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Task could not be created");
      }

      alert("Task created successfully!");

      setTitle("");
      setDescription("");
      setUserName("");
      setStatus("Open");
      setPriority("Medium");

      // Refresh task list from database
      fetchTasks();

    } catch (error) {
      console.error("Error creating task:", error);
      alert(error.message);
    }
  }

  // Delete task from MySQL
  async function deleteTask(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Task could not be deleted");
      }

      alert("Task deleted successfully!");

      fetchTasks();

    } catch (error) {
      console.error("Error deleting task:", error);
      alert(error.message);
    }
  }

  // Search and filter tasks
  const filteredTasks = tasks.filter((task) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (task.title || "").toLowerCase().includes(searchText) ||
      (task.user_name || "").toLowerCase().includes(searchText) ||
      (task.description || "").toLowerCase().includes(searchText);

    const matchesStatus =
      filterStatus === "All" || task.status === filterStatus;

    const matchesPriority =
      filterPriority === "All" || task.priority === filterPriority;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  // Dashboard statistics
  const totalTasks = tasks.length;

  const openTasks = tasks.filter(
    (task) => task.status === "Open"
  ).length;

  const progressTasks = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  return (
    <div className="app">

      {/* Header */}
      <header className="header">
        <h1>Mini Helpdesk</h1>
        <p>Task Management System</p>
      </header>

      <main className="container">

        {/* Dashboard Statistics */}
        <section className="stats-section">

          <div className="stat-card">
            <h3>Total Tasks</h3>
            <p>{totalTasks}</p>
          </div>

          <div className="stat-card">
            <h3>Open Tasks</h3>
            <p>{openTasks}</p>
          </div>

          <div className="stat-card">
            <h3>In Progress</h3>
            <p>{progressTasks}</p>
          </div>

          <div className="stat-card">
            <h3>Completed</h3>
            <p>{completedTasks}</p>
          </div>

        </section>

        {/* Create Task Form */}
        <section className="form-section">

          <h2>Create New Task</h2>

          <form onSubmit={handleSubmit}>

            {/* User Name Field */}
            <label>User Name (Issue Raised By)</label>
            <input
              type="text"
              placeholder="Enter user's name"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              required
            />

            {/* Task Title Field */}
            <label>Task Title</label>
            <input
              type="text"
              placeholder="Enter task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            {/* Description */}
            <label>Description</label>
            <textarea
              placeholder="Enter task description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            {/* Status */}
            <label>Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option>Open</option>
              <option>In Progress</option>
              <option>On Hold</option>
              <option>Completed</option>
            </select>

            {/* Priority */}
            <label>Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
              <option>Critical</option>
            </select>

            <button type="submit">Create Task</button>

          </form>

        </section>

        {/* Task List */}
        <section className="tasks-section">

          <h2>My Tasks ({filteredTasks.length})</h2>

          {/* Search and Filters */}
          <div className="filter-section">

            <input
              type="text"
              placeholder="Search by title, user name or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="On Hold">On Hold</option>
              <option value="Completed">Completed</option>
            </select>

            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
            >
              <option value="All">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>

          </div>

          {/* Display Tasks */}
          {loading ? (
            <p>Loading tasks...</p>
          ) : filteredTasks.length === 0 ? (
            <p>No matching tasks found.</p>
          ) : (
            filteredTasks.map((task) => (
              <div className="task-card" key={task.id}>

                <h3>{task.title}</h3>

                <p>
                  <strong>Issue Raised By:</strong>{" "}
                  {task.user_name || "Not provided"}
                </p>

                <p>{task.description}</p>

                <p>Status: {task.status}</p>

                <p>Priority: {task.priority}</p>

                <button onClick={() => deleteTask(task.id)}>
                  Delete
                </button>

              </div>
            ))
          )}

        </section>

      </main>
    </div>
  );
}

export default App;
