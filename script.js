const addBtn = document.getElementById("addBtn");
const taskInput = document.getElementById("taskInput");
const dueDateInput = document.getElementById("dueDate");
const categoryInput = document.getElementById("category");
const taskList = document.getElementById("tasklist");

window.addEventListener("load", loadTasks);

addBtn.addEventListener("click", () => {
    const text = taskInput.value.trim();
    const dueDate = dueDateInput.value;
    const category = categoryInput.value;

    if (!text) return;

    const task = {
        text,
        dueDate,
        category,
        completed: false
    };

    addTaskToDOM(task);
    saveTask(task);

    taskInput.value = "";
    dueDateInput.value = "";
    categoryInput.value = "";
});

function addTaskToDOM(task) {
    const li = document.createElement("li");

    const info = document.createElement("div");
    info.className = "task-info";
    info.innerHTML = `
        <strong>${task.text}</strong><br>
        <small>${task.category || "No category"} | ${task.dueDate || "No due date"}</small>
    `;

    if (task.completed) info.classList.add("completed");

    info.addEventListener("click", () => {
        task.completed = !task.completed;
        info.classList.toggle("completed");
        updateStorage();
    });

    const actions = document.createElement("div");
    actions.className = "actions";

    const editBtn = document.createElement("button");
    editBtn.textContent = "✏️";
    editBtn.onclick = () => {
        const newText = prompt("Edit task:", task.text);
        if (newText) {
            task.text = newText;
            updateStorage();
            loadUI();
        }
    };

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "❌";
    deleteBtn.onclick = () => {
        li.remove();
        removeTask(task);
    };

    actions.append(editBtn, deleteBtn);
    li.append(info, actions);
    taskList.appendChild(li);
}

/* -------- LOCAL STORAGE -------- */

function saveTask(task) {
    const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks.push(task);
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function loadTasks() {
    loadUI();
}

function loadUI() {
    taskList.innerHTML = "";
    const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks.forEach(addTaskToDOM);
}

function updateStorage() {
    const tasks = [];
    document.querySelectorAll(".task-info").forEach(info => {
        tasks.push({
            text: info.querySelector("strong").textContent,
            completed: info.classList.contains("completed")
        });
    });
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function removeTask(taskToRemove) {
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks = tasks.filter(t => t.text !== taskToRemove.text);
    localStorage.setItem("tasks", JSON.stringify(tasks));
}
