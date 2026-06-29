const STORAGE_KEY = "taskLedgerEntries";

const entriesEl = document.getElementById("entries");
const emptyStateEl = document.getElementById("emptyState");
const counterEl = document.getElementById("counter");
const composerEl = document.getElementById("composer");
const inputEl = document.getElementById("taskInput");
const clearDoneBtn = document.getElementById("clearDone");
const todayEl = document.getElementById("today");

// Set the date banner
todayEl.textContent = new Date().toLocaleDateString("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Could not read saved tasks:", e);
    return [];
  }
}

function saveTasks(tasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (e) {
    console.error("Could not save tasks:", e);
  }
}

let tasks = loadTasks();

function render() {
  entriesEl.innerHTML = "";

  if (tasks.length === 0) {
    emptyStateEl.hidden = false;
  } else {
    emptyStateEl.hidden = true;
    tasks.forEach((task) => {
      const li = document.createElement("li");
      li.className = "entry" + (task.completed ? " done" : "");
      li.dataset.id = task.id;

      li.innerHTML = `
        <input type="checkbox" class="check" ${task.completed ? "checked" : ""} aria-label="Mark task complete">
        <span class="task-text">${escapeHtml(task.text)}</span>
        <span class="stamp">DONE</span>
        <button type="button" class="delete-btn" aria-label="Delete task">&times;</button>
      `;
      entriesEl.appendChild(li);
    });
  }

  const remaining = tasks.filter((t) => !t.completed).length;
  counterEl.textContent =
    tasks.length === 0
      ? "0 entries"
      : `${remaining} of ${tasks.length} remaining`;

  const hasCompleted = tasks.some((t) => t.completed);
  clearDoneBtn.disabled = !hasCompleted;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function addTask(text) {
  const trimmed = text.trim();
  if (!trimmed) return;
  tasks.push({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    text: trimmed,
    completed: false,
  });
  saveTasks(tasks);
  render();
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks(tasks);
  render();
}

function toggleTask(id) {
  tasks = tasks.map((t) =>
    t.id === id ? { ...t, completed: !t.completed } : t,
  );
  saveTasks(tasks);
  render();
}

function clearCompleted() {
  tasks = tasks.filter((t) => !t.completed);
  saveTasks(tasks);
  render();
}

composerEl.addEventListener("submit", (e) => {
  e.preventDefault();
  addTask(inputEl.value);
  inputEl.value = "";
  inputEl.focus();
});

entriesEl.addEventListener("click", (e) => {
  const li = e.target.closest(".entry");
  if (!li) return;
  const id = li.dataset.id;

  if (e.target.classList.contains("delete-btn")) {
    deleteTask(id);
  } else if (e.target.classList.contains("check")) {
    toggleTask(id);
  }
});

clearDoneBtn.addEventListener("click", clearCompleted);

// Initial application render
render();
