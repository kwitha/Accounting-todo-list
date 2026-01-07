import { useEffect, useRef, useState } from "react";
import { Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from "chart.js";
import "./App.css";

ChartJS.register(ArcElement, Tooltip, Legend);

const categoryColors = {
  Invoice: "#4caf50",
  Tax: "#f39c12",
  Payroll: "#3498db"
};

function App() {
  const hasMounted = useRef(false);

  const [tasks, setTasks] = useState(() => {
    const stored = localStorage.getItem("tasks");
    return stored ? JSON.parse(stored) : [];
  });

  const [text, setText] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [category, setCategory] = useState("Invoice");

  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [editDueDate, setEditDueDate] = useState("");

  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  function addTask() {
    if (!text || !dueDate) return;

    setTasks(prev => [
      ...prev,
      {
        id: Date.now(),
        text,
        dueDate,
        category,
        completed: false
      }
    ]);

    setText("");
    setDueDate("");
  }

  function toggleComplete(id) {
    setTasks(prev =>
      prev.map(task =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  }

  function deleteTask(id) {
    setTasks(prev => prev.filter(task => task.id !== id));
  }

  function saveEdit(id) {
    setTasks(prev =>
      prev.map(task =>
        task.id === id
          ? { ...task, text: editText, dueDate: editDueDate }
          : task
      )
    );
    setEditingId(null);
  }

  const today = new Date().toISOString().split("T")[0];

  function isOverdue(task) {
    return !task.completed && task.dueDate < today;
  }

  const filteredTasks = tasks.filter(task => {
    if (filter === "completed") return task.completed;
    if (filter === "overdue") return !task.completed && task.dueDate < today;
    if (filter === "today") return task.dueDate === today;
    return true;
  });

  // --- DASHBOARD DATA ---
  const categoryCounts = {
    Invoice: 0,
    Tax: 0,
    Payroll: 0
  };

  let completedCount = 0;
  let overdueCount = 0;
  let todayCount = 0;

  tasks.forEach(task => {
    categoryCounts[task.category]++;
    if (task.completed) completedCount++;
    if (!task.completed && task.dueDate < today) overdueCount++;
    if (task.dueDate === today) todayCount++;
  });

  const categoryData = {
    labels: ["Invoice", "Tax", "Payroll"],
    datasets: [
      {
        label: "# of Tasks",
        data: [categoryCounts.Invoice, categoryCounts.Tax, categoryCounts.Payroll],
        backgroundColor: [categoryColors.Invoice, categoryColors.Tax, categoryColors.Payroll],
      }
    ]
  };

  const statusData = {
    labels: ["Completed", "Overdue", "Today"],
    datasets: [
      {
        label: "# of Tasks",
        data: [completedCount, overdueCount, todayCount],
        backgroundColor: ["#808080", "#e74c3c", "#f1c40f"]
      }
    ]
  };

  return (
    <div className="container">
      <h1>Accounting Todo List</h1>

      {/* Dashboard Charts */}
      <div className="dashboard">
        <div className="chart">
          <h3>Tasks by Category</h3>
          <Pie data={categoryData} />
        </div>
        <div className="chart">
          <h3>Task Status</h3>
          <Pie data={statusData} />
        </div>
      </div>

      {/* Add Task */}
      <div className="input-group">
        <input
          type="text"
          placeholder="Task name"
          value={text}
          onChange={e => setText(e.target.value)}
        />
        <input
          type="date"
          value={dueDate}
          onChange={e => setDueDate(e.target.value)}
        />
        <select value={category} onChange={e => setCategory(e.target.value)}>
          <option>Invoice</option>
          <option>Tax</option>
          <option>Payroll</option>
        </select>
        <button onClick={addTask}>Add Task</button>
      </div>

      {/* Filters */}
      <div className="filters">
        <button onClick={() => setFilter("all")}>All</button>
        <button onClick={() => setFilter("today")}>Today</button>
        <button onClick={() => setFilter("overdue")}>Overdue</button>
        <button onClick={() => setFilter("completed")}>Completed</button>
      </div>

      {/* Task List */}
      <ul>
        {filteredTasks.map(task => (
          <li
            key={task.id}
            className={`${isOverdue(task) ? "overdue" : ""} ${
              task.completed ? "completed" : ""
            }`}
          >
            {editingId === task.id ? (
              <>
                <input
                  type="text"
                  value={editText}
                  onChange={e => setEditText(e.target.value)}
                />
                <input
                  type="date"
                  value={editDueDate}
                  onChange={e => setEditDueDate(e.target.value)}
                />
                <button onClick={() => saveEdit(task.id)}>Save</button>
                <button onClick={() => setEditingId(null)}>Cancel</button>
              </>
            ) : (
              <>
                <span
                  onClick={() => toggleComplete(task.id)}
                  style={{
                    color: task.completed ? "gray" : categoryColors[task.category],
                    textDecoration: task.completed ? "line-through" : "none",
                    cursor: "pointer"
                  }}
                >
                  {task.text} — {task.category} — {task.dueDate}
                </span>
                <button
                  onClick={() => {
                    setEditingId(task.id);
                    setEditText(task.text);
                    setEditDueDate(task.dueDate);
                  }}
                >
                  ✏️
                </button>
                <button onClick={() => deleteTask(task.id)}>❌</button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
