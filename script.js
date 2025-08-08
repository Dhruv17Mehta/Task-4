// Simple ToDo App with localStorage persistence and nice UX
const STORAGE_KEY = "spark_tasks_v1";

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const remaining = document.getElementById("remaining");
const filterButtons = document.querySelectorAll(".filter-btn");
const clearCompletedBtn = document.getElementById("clearCompleted");

let tasks = []; // {id, text, done}

/* --- Helpers --- */
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,6);

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    tasks = raw ? JSON.parse(raw) : [];
  } catch (e) {
    tasks = [];
  }
}

function updateStats() {
  const left = tasks.filter(t => !t.done).length;
  remaining.textContent = left;
}

/* --- Render --- */
let activeFilter = "all";

function render() {
  // clear list
  taskList.innerHTML = "";
  const filtered = tasks.filter(task => {
    if (activeFilter === "active") return !task.done;
    if (activeFilter === "completed") return task.done;
    return true;
  });

  filtered.forEach(task => {
    const li = document.createElement("li");
    li.className = "task-item fade-in";
    li.dataset.id = task.id;

    // checkbox
    const cb = document.createElement("div");
    cb.className = "checkbox" + (task.done ? " checked" : "");
    cb.setAttribute("role", "button");
    cb.setAttribute("aria-pressed", String(task.done));
    cb.innerHTML = task.done ? "✓" : "";
    cb.addEventListener("click", () => toggleDone(task.id));

    // text
    const span = document.createElement("div");
    span.className = "task-text" + (task.done ? " completed" : "");
    span.textContent = task.text;
    span.title = "Double-click to edit";
    // toggle by tapping the text too
    span.addEventListener("click", () => toggleDone(task.id));
    // edit on dblclick
    span.addEventListener("dblclick", () => startEdit(task, li));

    // actions
    const actions = document.createElement("div");
    actions.className = "actions";

    const editBtn = document.createElement("button");
    editBtn.className = "icon-btn";
    editBtn.title = "Edit";
    editBtn.innerHTML = "✎";
    editBtn.addEventListener("click", () => startEdit(task, li));

    const delBtn = document.createElement("button");
    delBtn.className = "icon-btn delete";
    delBtn.title = "Delete";
    delBtn.innerHTML = "🗑";
    delBtn.addEventListener("click", () => removeTask(task.id, li));

    actions.append(editBtn, delBtn);
    li.append(cb, span, actions);
    taskList.appendChild(li);
  });

  updateStats();
}

/* --- CRUD operations --- */
function addTask(text) {
  const trimmed = text.trim();
  if (!trimmed) return;
  const newTask = { id: uid(), text: trimmed, done: false };
  tasks.unshift(newTask); // show newest on top
  save();
  render();
}

function toggleDone(id) {
  tasks = tasks.map(t => t.id === id ? { ...t, done: !t.done } : t);
  save();
  render();
}

function removeTask(id, liEl) {
  // animate removal
  liEl.classList.add("fade-out");
  setTimeout(() => {
    tasks = tasks.filter(t => t.id !== id);
    save();
    render();
  }, 240);
}

function startEdit(task, liEl) {
  // replace text with input
  const input = document.createElement("input");
  input.className = "edit-input";
  input.value = task.text;
  input.maxLength = 240;
  const textEl = liEl.querySelector(".task-text");
  liEl.replaceChild(input, textEl);
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);

  function commit() {
    const val = input.value.trim();
    if (val) {
      tasks = tasks.map(t => t.id === task.id ? { ...t, text: val } : t);
    }
    save();
    render();
  }
  function cancel() { render(); }

  input.addEventListener("blur", commit, { once: true });
  input.addEventListener("keydown", e => {
    if (e.key === "Enter") commit();
    if (e.key === "Escape") cancel();
  });
}

/* --- Filter controls --- */
filterButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    filterButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = btn.dataset.filter;
    render();
  });
});

/* --- Clear completed --- */
clearCompletedBtn.addEventListener("click", () => {
  tasks = tasks.filter(t => !t.done);
  save();
  render();
});

/* --- Form handling --- */
taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  addTask(taskInput.value);
  taskInput.value = "";
  taskInput.focus();
});

// add by pressing Enter in input (already handled by submit) but ensure mobile-friendly enter
taskInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    addTask(taskInput.value);
    taskInput.value = "";
  }
});

/* --- Initialize --- */
(function init() {
  load();
  render();

  // friendly UX: focus input on load for fast adding
  setTimeout(() => taskInput.focus(), 300);
})();

/* --- Theme Toggle --- */
const themeToggle = document.getElementById("themeToggle");

function applyTheme(theme) {
  if (theme === "dark") {
    document.body.classList.add("dark");
    themeToggle.textContent = "☀️";
  } else {
    document.body.classList.remove("dark");
    themeToggle.textContent = "🌙";
  }
  localStorage.setItem("theme", theme);
}

themeToggle.addEventListener("click", () => {
  const newTheme = document.body.classList.contains("dark") ? "light" : "dark";
  applyTheme(newTheme);
});

/* Load saved theme */
(function loadTheme() {
  const savedTheme = localStorage.getItem("theme") || "light";
  applyTheme(savedTheme);
})();
