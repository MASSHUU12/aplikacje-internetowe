class Todo {
  tasks = [];
  tasksContainer = null;
  searchQuery = "";

  constructor() {
    this.tasksContainer = document.getElementById("todo-tasks");
    this.restoreState();
    this.setupEventListeners();
    this.draw();
  }

  setupEventListeners() {
    const searchInput = document.getElementById("search");
    searchInput.addEventListener("input", (e) => {
      this.searchQuery = e.target.value.toLowerCase();
      this.draw();
    });
  }

  validateTask(content, date) {
    const errors = [];

    if (!content || content.trim().length < 3) {
      errors.push("Treść zadania musi mieć co najmniej 3 znaki");
    }
    if (content && content.length > 255) {
      errors.push("Treść zadania nie może przekraczać 255 znaków");
    }

    if (date) {
      const selectedDate = new Date(date);
      const now = new Date();
      if (selectedDate <= now) {
        errors.push("Data musi być w przyszłości");
      }
    }

    return errors;
  }

  addTask(content, date) {
    const errors = this.validateTask(content, date);

    if (errors.length > 0) {
      this.showError(errors.join(". "));
      return false;
    }

    this.tasks.push({
      content: content.trim(),
      date: date || null,
      completed: false,
      id: Date.now() + Math.random(),
    });

    this.saveState();
    this.draw();
    this.showError("");
    return true;
  }

  removeTask(id) {
    this.tasks = this.tasks.filter((task) => task.id !== id);
    this.saveState();
    this.draw();
  }

  editTask(id, content, date) {
    const errors = this.validateTask(content, date);

    if (errors.length > 0) {
      this.showError(errors.join(". "));
      return false;
    }

    const taskIndex = this.tasks.findIndex((task) => task.id === id);
    if (taskIndex !== -1) {
      this.tasks[taskIndex].content = content.trim();
      this.tasks[taskIndex].date = date || null;
      this.saveState();
      this.draw();
      this.showError("");
      return true;
    }
    return false;
  }

  toggleComplete(id) {
    const task = this.tasks.find((task) => task.id === id);
    if (task) {
      task.completed = !task.completed;
      this.saveState();
      this.draw();
    }
  }

  saveState() {
    localStorage.setItem("todos", JSON.stringify(this.tasks));
  }

  restoreState() {
    const storage = localStorage.getItem("todos");
    if (storage) {
      try {
        this.tasks = JSON.parse(storage);
      } catch (e) {
        console.error("Błąd podczas odczytywania danych:", e);
        this.tasks = [];
      }
    }
  }

  showError(message) {
    const errorDiv = document.getElementById("error-message");
    if (errorDiv) {
      errorDiv.textContent = message;
      errorDiv.style.display = message ? "block" : "none";
    }
  }

  highlightText(text, query) {
    if (!query || query.length < 2) {
      return text;
    }

    const regex = new RegExp(`(${query})`, "gi");
    return text.replace(regex, "<mark>$1</mark>");
  }

  filterTasks() {
    if (!this.searchQuery || this.searchQuery.length < 2) {
      return this.tasks;
    }

    return this.tasks.filter((task) =>
      task.content.toLowerCase().includes(this.searchQuery),
    );
  }

  formatDate(dateString) {
    if (!dateString) return "";

    const date = new Date(dateString);
    const now = new Date();
    const isPast = date < now;

    const formatted = date.toLocaleString("pl-PL", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });

    return `<span class="${isPast ? "date-past" : "date-future"}">${formatted}</span>`;
  }

  createTaskElement(task) {
    const taskDiv = document.createElement("div");
    taskDiv.className = `todo-task ${task.completed ? "completed" : ""}`;
    taskDiv.dataset.id = task.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.addEventListener("change", () => {
      this.toggleComplete(task.id);
    });

    const contentSpan = document.createElement("span");
    contentSpan.className = "task-content";
    contentSpan.innerHTML = this.highlightText(task.content, this.searchQuery);

    contentSpan.addEventListener("click", (e) => {
      e.stopPropagation();
      this.makeEditable(taskDiv, task);
    });

    const dateSpan = document.createElement("span");
    dateSpan.className = "task-date";
    dateSpan.innerHTML = this.formatDate(task.date);

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.innerHTML = "🗑️";
    deleteBtn.title = "Usuń zadanie";
    deleteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (confirm("Czy na pewno chcesz usunąć to zadanie?")) {
        this.removeTask(task.id);
      }
    });

    taskDiv.appendChild(checkbox);
    taskDiv.appendChild(contentSpan);
    taskDiv.appendChild(dateSpan);
    taskDiv.appendChild(deleteBtn);

    return taskDiv;
  }

  makeEditable(taskDiv, task) {
    const contentSpan = taskDiv.querySelector(".task-content");
    const dateSpan = taskDiv.querySelector(".task-date");

    const textInput = document.createElement("input");
    textInput.type = "text";
    textInput.value = task.content;
    textInput.className = "edit-input";
    textInput.minLength = 3;
    textInput.maxLength = 255;

    const dateInput = document.createElement("input");
    dateInput.type = "datetime-local";
    dateInput.value = task.date || "";
    dateInput.className = "edit-date";

    const saveEdit = () => {
      const newContent = textInput.value.trim();
      const newDate = dateInput.value;

      if (this.editTask(task.id, newContent, newDate)) {
      } else {
        this.draw();
      }
    };

    textInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        saveEdit();
      } else if (e.key === "Escape") {
        this.draw();
      }
    });

    const clickOutsideHandler = (e) => {
      if (!taskDiv.contains(e.target)) {
        saveEdit();
        document.removeEventListener("click", clickOutsideHandler);
      }
    };

    setTimeout(() => {
      document.addEventListener("click", clickOutsideHandler);
    }, 0);

    contentSpan.replaceWith(textInput);
    if (dateSpan.textContent) {
      dateSpan.replaceWith(dateInput);
    }

    textInput.focus();
    textInput.select();
  }

  draw() {
    if (this.tasksContainer === null) {
      return;
    }

    this.tasksContainer.innerHTML = "";

    const filteredTasks = this.filterTasks();

    if (filteredTasks.length === 0) {
      const emptyMessage = document.createElement("div");
      emptyMessage.className = "empty-message";
      emptyMessage.textContent =
        this.searchQuery.length >= 2
          ? "Nie znaleziono pasujących zadań"
          : "Brak zadań. Dodaj pierwsze zadanie!";
      this.tasksContainer.appendChild(emptyMessage);
      return;
    }

    for (const task of filteredTasks) {
      const taskElement = this.createTaskElement(task);
      this.tasksContainer.appendChild(taskElement);
    }
  }
}

const todo = new Todo();
const form = document.querySelector("#form");
form.addEventListener("submit", (e) => {
  e.preventDefault();

  let formData = new FormData(form);
  entries = Object.fromEntries(formData);

  if (todo.addTask(entries.task, entries.date)) {
    form.reset();
  }
});
