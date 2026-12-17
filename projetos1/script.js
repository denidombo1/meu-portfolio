
/* TASKFLOW - SISTEMA DE TAREFAS */

const form = document.getElementById("task-form");
const titleInput = document.getElementById("task-title");
const priorityInput = document.getElementById("task-priority");
const dateInput = document.getElementById("task-date");

const taskList = document.getElementById("task-list");
const searchInput = document.getElementById("search-task");

const totalElement = document.getElementById("total-tasks");
const completedElement = document.getElementById("completed-tasks");
const pendingElement = document.getElementById("pending-tasks");
const progressElement = document.getElementById("progress");
const progressText = document.getElementById("progress-text");

let tasks = [];
let currentFilter = "all";
let searchTerm = "";

// Carregar tarefas guardadas
try {
  const savedTasks = JSON.parse(
    localStorage.getItem("taskflow_tasks")
  );

  if (Array.isArray(savedTasks)) {
    tasks = savedTasks.filter(task =>
      task &&
      typeof task.id === "number" &&
      typeof task.title === "string" &&
      typeof task.completed === "boolean"
    );
  }
} catch (error) {
  tasks = [];
}

// Guardar tarefas
function saveTasks() {
  localStorage.setItem(
    "taskflow_tasks",
    JSON.stringify(tasks)
  );
}

// Atualizar estatísticas
function updateStats() {
  const total = tasks.length;

  const completed = tasks.filter(
    task => task.completed
  ).length;

  const pending = total - completed;

  const progress = total === 0
    ? 0
    : Math.round((completed / total) * 100);

  totalElement.textContent = total;
  completedElement.textContent = completed;
  pendingElement.textContent = pending;

  progressElement.textContent = progress + "%";

  if (total === 0) {
    progressText.textContent =
      "Começa por adicionar uma tarefa.";
  } else if (progress === 100) {
    progressText.textContent =
      "Excelente! Concluíste todas as tarefas.";
  } else {
    progressText.textContent =
      `${completed} de ${total} tarefas concluídas.`;
  }
}

// Adicionar tarefa
form.addEventListener("submit", function(event) {
  event.preventDefault();

  const title = titleInput.value.trim();

  if (!title) {
    alert("Escreve o nome da tarefa.");
    return;
  }

  const newTask = {
    id: Date.now() + Math.random(),
    title: title,
    priority: priorityInput.value,
    date: dateInput.value,
    completed: false
  };

  tasks.push(newTask);

  saveTasks();
  updateApp();

  form.reset();
  priorityInput.value = "medium";

  titleInput.focus();
});

// Mostrar tarefas
function renderTasks() {
  taskList.replaceChildren();

  let filteredTasks = [...tasks];

  // Filtrar por estado
  if (currentFilter === "pending") {
    filteredTasks = filteredTasks.filter(
      task => !task.completed
    );
  }

  if (currentFilter === "completed") {
    filteredTasks = filteredTasks.filter(
      task => task.completed
    );
  }

  // Pesquisar
  filteredTasks = filteredTasks.filter(task =>
    task.title.toLowerCase().includes(searchTerm)
  );

  if (filteredTasks.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = tasks.length === 0
      ? "Ainda não tens tarefas. Adiciona a primeira!"
      : "Nenhuma tarefa encontrada.";

    taskList.appendChild(empty);
    return;
  }

  filteredTasks.reverse().forEach(task => {
    const item = document.createElement("article");
    item.className = "task-item";

    if (task.completed) {
      item.classList.add("completed");
    }

    const info = document.createElement("div");
    info.className = "task-info";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute(
      "aria-label",
      "Marcar tarefa como concluída"
    );

    checkbox.addEventListener("change", () => {
      toggleTask(task.id);
    });

    const details = document.createElement("div");
    details.className = "task-details";

    const title = document.createElement("h4");
    title.textContent = task.title;

    const date = document.createElement("p");
    date.textContent = task.date
      ? "Data limite: " + task.date
      : "Sem data limite";

    const priority = document.createElement("span");
    priority.className = "priority " + task.priority;

    const priorityNames = {
      low: "Prioridade baixa",
      medium: "Prioridade média",
      high: "Prioridade alta"
    };

    priority.textContent =
      priorityNames[task.priority] || "Prioridade média";

    details.append(title, date, priority);
    info.append(checkbox, details);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editButton = document.createElement("button");
    editButton.className = "edit-btn";
    editButton.textContent = "Editar";
    editButton.type = "button";
    editButton.addEventListener("click", () => {
      editTask(task.id);
    });

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Apagar";
    deleteButton.type = "button";
    deleteButton.addEventListener("click", () => {
      deleteTask(task.id);
    });

    actions.append(editButton, deleteButton);

    item.append(info, actions);
    taskList.appendChild(item);
  });
}

// Concluir ou reabrir tarefa
function toggleTask(id) {
  tasks = tasks.map(task =>
    task.id === id
      ? { ...task, completed: !task.completed }
      : task
  );

  saveTasks();
  updateApp();
}

// Editar tarefa
function editTask(id) {
  const task = tasks.find(task => task.id === id);

  if (!task) return;

  const newTitle = prompt(
    "Editar tarefa:",
    task.title
  );

  if (newTitle === null) return;

  const cleanTitle = newTitle.trim();

  if (!cleanTitle) {
    alert("O nome da tarefa não pode ficar vazio.");
    return;
  }

  task.title = cleanTitle;

  saveTasks();
  updateApp();
}

// Eliminar tarefa
function deleteTask(id) {
  const confirmed = confirm(
    "Tens a certeza que queres apagar esta tarefa?"
  );

  if (!confirmed) return;

  tasks = tasks.filter(task => task.id !== id);

  saveTasks();
  updateApp();
}

// Filtros
document.querySelectorAll(".filter-btn").forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;

    document.querySelectorAll(".filter-btn")
      .forEach(btn => btn.classList.remove("active"));

    button.classList.add("active");

    renderTasks();
  });
});

// Pesquisa
searchInput.addEventListener("input", () => {
  searchTerm = searchInput.value
    .trim()
    .toLowerCase();

  renderTasks();
});

// Atualizar aplicação
function updateApp() {
  updateStats();
  renderTasks();
}

// Iniciar
updateApp();
