const STORAGE_KEY = "taskops.enterprise.tasks.v1";

const STATUS = {
  pending: { label: "Pendiente", order: 1 },
  in_progress: { label: "En proceso", order: 2 },
  completed: { label: "Terminada", order: 3 },
  canceled: { label: "Cancelada", order: 4 }
};

const PRIORITY = {
  critical: { label: "Crítica", weight: 4 },
  high: { label: "Alta", weight: 3 },
  medium: { label: "Media", weight: 2 },
  low: { label: "Baja", weight: 1 }
};

const state = {
  tasks: [],
  view: "board",
  filters: {
    query: "",
    status: "all",
    priority: "all",
    assignee: "all",
    date: "all",
    sort: "dueAsc"
  },
  toastTimer: null
};

const els = {};

document.addEventListener("DOMContentLoaded", init);

function init() {
  bindElements();
  state.tasks = loadTasks();
  if (!state.tasks.length) {
    state.tasks = seedTasks();
    saveTasks();
  }
  setDefaultDates();
  bindEvents();
  render();
}

function bindElements() {
  Object.assign(els, {
    navItems: document.querySelectorAll(".nav-item"),
    panels: document.querySelectorAll(".view-panel"),
    openTaskModal: document.querySelector("#openTaskModal"),
    taskModal: document.querySelector("#taskModal"),
    taskForm: document.querySelector("#taskForm"),
    modalTitle: document.querySelector("#modalTitle"),
    taskId: document.querySelector("#taskId"),
    taskTitle: document.querySelector("#taskTitle"),
    taskDescription: document.querySelector("#taskDescription"),
    taskStatus: document.querySelector("#taskStatus"),
    taskPriority: document.querySelector("#taskPriority"),
    taskAssignee: document.querySelector("#taskAssignee"),
    taskDepartment: document.querySelector("#taskDepartment"),
    taskProject: document.querySelector("#taskProject"),
    taskEstimate: document.querySelector("#taskEstimate"),
    taskStartDate: document.querySelector("#taskStartDate"),
    taskDueDate: document.querySelector("#taskDueDate"),
    taskProgress: document.querySelector("#taskProgress"),
    progressOutput: document.querySelector("#progressOutput"),
    taskTags: document.querySelector("#taskTags"),
    searchInput: document.querySelector("#searchInput"),
    statusFilter: document.querySelector("#statusFilter"),
    priorityFilter: document.querySelector("#priorityFilter"),
    assigneeFilter: document.querySelector("#assigneeFilter"),
    dateFilter: document.querySelector("#dateFilter"),
    sortSelect: document.querySelector("#sortSelect"),
    clearFilters: document.querySelector("#clearFilters"),
    kanbanBoard: document.querySelector("#kanbanBoard"),
    taskTableBody: document.querySelector("#taskTableBody"),
    dateGroups: document.querySelector("#dateGroups"),
    workloadChart: document.querySelector("#workloadChart"),
    departmentChart: document.querySelector("#departmentChart"),
    recommendations: document.querySelector("#recommendations"),
    resultSummary: document.querySelector("#resultSummary"),
    emptyState: document.querySelector("#emptyState"),
    metricActive: document.querySelector("#metricActive"),
    metricOverdue: document.querySelector("#metricOverdue"),
    metricToday: document.querySelector("#metricToday"),
    metricCompletion: document.querySelector("#metricCompletion"),
    exportCsv: document.querySelector("#exportCsv"),
    resetDemo: document.querySelector("#resetDemo"),
    toast: document.querySelector("#toast")
  });
}

function bindEvents() {
  els.navItems.forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.view));
  });

  els.openTaskModal.addEventListener("click", () => openTaskModal());

  document.querySelectorAll("[data-close-modal]").forEach((button) => {
    button.addEventListener("click", closeTaskModal);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !els.taskModal.hidden) {
      closeTaskModal();
    }
  });

  els.taskProgress.addEventListener("input", () => {
    els.progressOutput.value = `${els.taskProgress.value}%`;
  });

  els.taskForm.addEventListener("submit", handleTaskSubmit);
  els.searchInput.addEventListener("input", (event) => updateFilter("query", event.target.value));
  els.statusFilter.addEventListener("change", (event) => updateFilter("status", event.target.value));
  els.priorityFilter.addEventListener("change", (event) => updateFilter("priority", event.target.value));
  els.assigneeFilter.addEventListener("change", (event) => updateFilter("assignee", event.target.value));
  els.dateFilter.addEventListener("change", (event) => updateFilter("date", event.target.value));
  els.sortSelect.addEventListener("change", (event) => updateFilter("sort", event.target.value));
  els.clearFilters.addEventListener("click", clearFilters);
  els.exportCsv.addEventListener("click", exportCsv);
  els.resetDemo.addEventListener("click", resetDemoData);
}

function setDefaultDates() {
  const today = toISODate(new Date());
  els.taskStartDate.value = today;
  els.taskDueDate.value = today;
}

function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
}

function seedTasks() {
  const now = new Date();
  const task = (offset, title, status, priority, assignee, department, project, progress, estimate, tags, description) => ({
    id: createId(),
    title,
    description,
    status,
    priority,
    assignee,
    department,
    project,
    estimate,
    progress,
    tags,
    startDate: toISODate(addDays(now, Math.min(offset - 2, 0))),
    dueDate: toISODate(addDays(now, offset)),
    createdAt: addDays(now, -8).toISOString(),
    updatedAt: addDays(now, -Math.max(0, 4 - offset)).toISOString()
  });

  return [
    task(0, "Validar cierre de facturación mensual", "in_progress", "critical", "Laura Méndez", "Finanzas", "Cierre mensual", 65, 6, ["facturación", "control"], "Cruzar ventas, impuestos y cartera antes del envío a gerencia."),
    task(2, "Actualizar matriz de riesgos operativos", "pending", "high", "Andrés Rojas", "Operaciones", "Auditoría interna", 10, 5, ["riesgo", "auditoría"], "Registrar nuevos controles y responsables por proceso."),
    task(5, "Preparar propuesta para cliente corporativo", "pending", "high", "Camila Torres", "Comercial", "Cuenta Andina", 0, 8, ["cliente", "propuesta"], "Consolidar alcance, precio y cronograma de implementación."),
    task(-2, "Revisar incidencias de soporte críticas", "in_progress", "critical", "Mateo Ruiz", "Tecnología", "Mesa de ayuda", 45, 4, ["soporte", "SLA"], "Priorizar casos que superan acuerdos de servicio."),
    task(7, "Publicar calendario de capacitaciones", "pending", "medium", "Sofia Castro", "Talento Humano", "Formacion interna", 20, 3, ["capacitacion"], "Definir sesiones, instructores y convocatoria."),
    task(1, "Enviar acta de comité ejecutivo", "completed", "medium", "Laura Méndez", "Dirección", "Gobierno corporativo", 100, 2, ["acta"], "Acta aprobada y enviada a los asistentes."),
    task(10, "Depurar base de datos de proveedores", "in_progress", "medium", "Andrés Rojas", "Compras", "Maestros ERP", 35, 10, ["proveedores", "datos"], "Unificar duplicados y validar información tributaria."),
    task(4, "Cancelar compra de licencias duplicadas", "canceled", "low", "Mateo Ruiz", "Tecnología", "Optimización de costos", 0, 1, ["licencias"], "Solicitud anulada por renovación global del proveedor.")
  ];
}

function render() {
  syncFilterControls();
  populateFilterOptions();
  renderMetrics();

  const tasks = getVisibleTasks();
  els.resultSummary.textContent = `${tasks.length} ${tasks.length === 1 ? "tarea" : "tareas"} encontradas`;
  els.emptyState.hidden = tasks.length > 0;

  renderBoard(tasks);
  renderTable(tasks);
  renderDateGroups(tasks);
  renderInsights(tasks);
  renderView();
}

function renderView() {
  els.navItems.forEach((item) => item.classList.toggle("is-active", item.dataset.view === state.view));
  els.panels.forEach((panel) => panel.classList.toggle("is-active", panel.dataset.panel === state.view));
}

function setView(view) {
  state.view = view;
  renderView();
}

function syncFilterControls() {
  els.searchInput.value = state.filters.query;
  els.statusFilter.value = state.filters.status;
  els.priorityFilter.value = state.filters.priority;
  els.assigneeFilter.value = state.filters.assignee;
  els.dateFilter.value = state.filters.date;
  els.sortSelect.value = state.filters.sort;
}

function populateFilterOptions() {
  fillStaticOptions(els.statusFilter, STATUS, "Todos los estados");
  fillStaticOptions(els.priorityFilter, PRIORITY, "Todas las prioridades");
  fillAssigneeOptions();
}

function fillStaticOptions(select, dictionary, firstLabel) {
  const current = select.value;
  select.innerHTML = `<option value="all">${firstLabel}</option>`;
  Object.entries(dictionary).forEach(([value, meta]) => {
    select.append(new Option(meta.label, value));
  });
  select.value = current in dictionary || current === "all" ? current : "all";
}

function fillAssigneeOptions() {
  const current = els.assigneeFilter.value;
  const people = [...new Set(state.tasks.map((task) => task.assignee).filter(Boolean))].sort();
  els.assigneeFilter.innerHTML = '<option value="all">Todos los responsables</option>';
  people.forEach((person) => els.assigneeFilter.append(new Option(person, person)));
  els.assigneeFilter.value = people.includes(current) || current === "all" ? current : "all";
}

function renderMetrics() {
  const active = state.tasks.filter((task) => isActive(task));
  const overdue = state.tasks.filter((task) => isOverdue(task));
  const today = state.tasks.filter((task) => isDueToday(task) && isActive(task));
  const completed = state.tasks.filter((task) => task.status === "completed");
  const completion = state.tasks.length ? Math.round((completed.length / state.tasks.length) * 100) : 0;

  els.metricActive.textContent = active.length;
  els.metricOverdue.textContent = overdue.length;
  els.metricToday.textContent = today.length;
  els.metricCompletion.textContent = `${completion}%`;
}

function renderBoard(tasks) {
  els.kanbanBoard.innerHTML = "";
  Object.entries(STATUS).forEach(([statusKey, status]) => {
    const column = document.createElement("section");
    column.className = "kanban-column";
    column.dataset.status = statusKey;
    column.innerHTML = `
      <div class="column-header">
        <h2>${status.label}</h2>
        <span class="column-count">${tasks.filter((task) => task.status === statusKey).length}</span>
      </div>
      <div class="task-stack" data-stack="${statusKey}"></div>
    `;

    bindDropZone(column);
    const stack = column.querySelector(".task-stack");
    tasks.filter((task) => task.status === statusKey).forEach((task) => {
      stack.append(createTaskCard(task));
    });
    els.kanbanBoard.append(column);
  });
}

function createTaskCard(task) {
  const card = document.createElement("article");
  card.className = `task-card priority-${task.priority}`;
  card.draggable = true;
  card.dataset.taskId = task.id;
  card.innerHTML = `
    <div class="task-meta">
      ${badge(STATUS[task.status].label, `status-${task.status}`)}
      ${badge(PRIORITY[task.priority].label, `priority-${task.priority}`)}
    </div>
    <h3>${escapeHtml(task.title)}</h3>
    ${task.description ? `<p>${escapeHtml(task.description)}</p>` : ""}
    <div class="tag-list">${task.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}</div>
    <div class="task-foot">
      <div class="foot-line">
        <span>${escapeHtml(task.assignee)}</span>
        <span class="${dueClass(task)}">${humanDueDate(task.dueDate)}</span>
      </div>
      <div class="progress-track" aria-label="Avance ${task.progress}%">
        <div class="progress-fill" style="width:${task.progress}%"></div>
      </div>
      <div class="foot-line">
        <span>${escapeHtml(task.department)}</span>
        <span>${task.progress}%</span>
      </div>
    </div>
    <div class="task-actions">
      <button class="mini-action" type="button" data-action="advance" aria-label="Avanzar estado" title="Avanzar estado">→</button>
      <button class="mini-action" type="button" data-action="edit" aria-label="Editar tarea" title="Editar">✎</button>
      <button class="mini-action" type="button" data-action="delete" aria-label="Eliminar tarea" title="Eliminar">×</button>
    </div>
  `;

  card.addEventListener("dragstart", (event) => {
    event.dataTransfer.setData("text/plain", task.id);
    card.classList.add("is-dragging");
  });
  card.addEventListener("dragend", () => card.classList.remove("is-dragging"));
  card.querySelector("[data-action='advance']").addEventListener("click", () => advanceTask(task.id));
  card.querySelector("[data-action='edit']").addEventListener("click", () => openTaskModal(task));
  card.querySelector("[data-action='delete']").addEventListener("click", () => deleteTask(task.id));
  return card;
}

function bindDropZone(column) {
  column.addEventListener("dragover", (event) => {
    event.preventDefault();
    column.classList.add("is-drop-target");
  });
  column.addEventListener("dragleave", () => column.classList.remove("is-drop-target"));
  column.addEventListener("drop", (event) => {
    event.preventDefault();
    column.classList.remove("is-drop-target");
    const id = event.dataTransfer.getData("text/plain");
    updateTaskStatus(id, column.dataset.status);
  });
}

function renderTable(tasks) {
  els.taskTableBody.innerHTML = "";
  tasks.forEach((task) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>
        <div class="table-title">
          <strong>${escapeHtml(task.title)}</strong>
          <span>${escapeHtml(task.department)} · ${escapeHtml(task.project || "Sin proyecto")}</span>
        </div>
      </td>
      <td>${escapeHtml(task.assignee)}</td>
      <td>${badge(STATUS[task.status].label, `status-${task.status}`)}</td>
      <td>${badge(PRIORITY[task.priority].label, `priority-${task.priority}`)}</td>
      <td><span class="${dueClass(task)}">${humanDueDate(task.dueDate)}</span></td>
      <td>${task.progress}%</td>
      <td>
        <div class="task-actions">
          <button class="mini-action" type="button" data-action="advance" aria-label="Avanzar estado" title="Avanzar estado">→</button>
          <button class="mini-action" type="button" data-action="edit" aria-label="Editar tarea" title="Editar">✎</button>
          <button class="mini-action" type="button" data-action="delete" aria-label="Eliminar tarea" title="Eliminar">×</button>
        </div>
      </td>
    `;
    row.querySelector("[data-action='advance']").addEventListener("click", () => advanceTask(task.id));
    row.querySelector("[data-action='edit']").addEventListener("click", () => openTaskModal(task));
    row.querySelector("[data-action='delete']").addEventListener("click", () => deleteTask(task.id));
    els.taskTableBody.append(row);
  });
}

function renderDateGroups(tasks) {
  els.dateGroups.innerHTML = "";
  const grouped = groupBy(tasks, "dueDate");
  Object.keys(grouped).sort().forEach((date) => {
    const group = document.createElement("section");
    group.className = "date-group";
    group.innerHTML = `
      <div class="date-header">
        <h2>${longDate(date)}</h2>
        <span class="column-count">${grouped[date].length}</span>
      </div>
      <div class="date-list"></div>
    `;
    const list = group.querySelector(".date-list");
    grouped[date].forEach((task) => {
      const row = document.createElement("article");
      row.className = "date-row";
      row.innerHTML = `
        <div>
          <strong>${escapeHtml(task.title)}</strong>
          <span>${escapeHtml(task.project || task.department)}</span>
        </div>
        <span>${escapeHtml(task.assignee)}</span>
        ${badge(STATUS[task.status].label, `status-${task.status}`)}
        ${badge(PRIORITY[task.priority].label, `priority-${task.priority}`)}
        <div class="row-actions task-actions">
          <button class="mini-action" type="button" data-action="edit" aria-label="Editar tarea" title="Editar">✎</button>
          <button class="mini-action" type="button" data-action="done" aria-label="Marcar como terminada" title="Terminar">✓</button>
        </div>
      `;
      row.querySelector("[data-action='edit']").addEventListener("click", () => openTaskModal(task));
      row.querySelector("[data-action='done']").addEventListener("click", () => completeTask(task.id));
      list.append(row);
    });
    els.dateGroups.append(group);
  });
}

function renderInsights(tasks) {
  renderBarList(els.workloadChart, countBy(tasks.filter(isActive), "assignee"), "tareas activas");
  renderBarList(els.departmentChart, countBy(tasks, "department"), "tareas");
  renderRecommendations(tasks);
}

function renderBarList(container, counts, suffix) {
  container.innerHTML = "";
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...entries.map((entry) => entry[1]));

  if (!entries.length) {
    container.innerHTML = '<p class="muted">No hay datos disponibles.</p>';
    return;
  }

  entries.forEach(([label, count]) => {
    const item = document.createElement("div");
    item.className = "bar-item";
    item.innerHTML = `
      <div class="bar-top">
        <strong>${escapeHtml(label)}</strong>
        <span>${count} ${suffix}</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style="width:${Math.max(8, (count / max) * 100)}%"></div>
      </div>
    `;
    container.append(item);
  });
}

function renderRecommendations(tasks) {
  const active = tasks.filter(isActive);
  const overdue = active.filter(isOverdue);
  const criticalSoon = active.filter((task) => PRIORITY[task.priority].weight >= 3 && daysUntil(task.dueDate) <= 2 && daysUntil(task.dueDate) >= 0);
  const heavyOwners = Object.entries(countBy(active, "assignee")).filter((entry) => entry[1] >= 3);
  const lowProgress = active.filter((task) => daysUntil(task.dueDate) <= 3 && task.progress < 40);
  const recommendations = [];

  if (overdue.length) {
    recommendations.push({
      title: "Escalar vencidas",
      text: `${overdue.length} tarea(s) activas superaron la fecha límite. Conviene bloquear cambios nuevos y definir responsable de recuperación.`
    });
  }
  if (criticalSoon.length) {
    recommendations.push({
      title: "Proteger prioridades altas",
      text: `${criticalSoon.length} tarea(s) de alto impacto vencen en las próximas 48 horas. Revisa dependencias y disponibilidad del equipo.`
    });
  }
  if (heavyOwners.length) {
    recommendations.push({
      title: "Balancear carga",
      text: `${heavyOwners.map(([name, count]) => `${name} (${count})`).join(", ")} concentran varias tareas activas. Considera reasignar o dividir entregables.`
    });
  }
  if (lowProgress.length) {
    recommendations.push({
      title: "Revisar riesgo de atraso",
      text: `${lowProgress.length} tarea(s) cercanas a vencer tienen menos de 40% de avance. Es buen momento para ajustar alcance o fecha.`
    });
  }
  if (!recommendations.length) {
    recommendations.push({
      title: "Flujo estable",
      text: "No se detectan vencimientos ni concentraciones críticas con los filtros actuales. Mantener actualizaciones diarias ayuda a conservar esta visibilidad."
    });
  }

  els.recommendations.innerHTML = recommendations.map((item) => `
    <article class="recommendation">
      <strong>${escapeHtml(item.title)}</strong>
      <span>${escapeHtml(item.text)}</span>
    </article>
  `).join("");
}

function updateFilter(key, value) {
  state.filters[key] = value;
  render();
}

function clearFilters() {
  state.filters = {
    query: "",
    status: "all",
    priority: "all",
    assignee: "all",
    date: "all",
    sort: state.filters.sort
  };
  render();
  showToast("Filtros limpiados");
}

function getVisibleTasks() {
  const query = normalize(state.filters.query);
  return state.tasks
    .filter((task) => {
      const haystack = normalize([
        task.title,
        task.description,
        task.assignee,
        task.department,
        task.project,
        task.tags.join(" ")
      ].join(" "));

      if (query && !haystack.includes(query)) return false;
      if (state.filters.status !== "all" && task.status !== state.filters.status) return false;
      if (state.filters.priority !== "all" && task.priority !== state.filters.priority) return false;
      if (state.filters.assignee !== "all" && task.assignee !== state.filters.assignee) return false;
      if (!matchesDateFilter(task)) return false;
      return true;
    })
    .sort(sortTasks);
}

function matchesDateFilter(task) {
  if (state.filters.date === "all") return true;
  if (state.filters.date === "today") return isDueToday(task);
  if (state.filters.date === "overdue") return isOverdue(task);
  if (state.filters.date === "week") {
    const days = daysUntil(task.dueDate);
    return days >= 0 && days <= 7;
  }
  return true;
}

function sortTasks(a, b) {
  if (state.filters.sort === "priorityDesc") {
    return PRIORITY[b.priority].weight - PRIORITY[a.priority].weight || a.dueDate.localeCompare(b.dueDate);
  }
  if (state.filters.sort === "updatedDesc") {
    return new Date(b.updatedAt) - new Date(a.updatedAt);
  }
  if (state.filters.sort === "progressAsc") {
    return a.progress - b.progress || a.dueDate.localeCompare(b.dueDate);
  }
  return a.dueDate.localeCompare(b.dueDate) || PRIORITY[b.priority].weight - PRIORITY[a.priority].weight;
}

function openTaskModal(task = null) {
  els.taskForm.reset();
  setDefaultDates();
  els.progressOutput.value = "0%";

  if (task) {
    els.modalTitle.textContent = "Editar tarea";
    els.taskId.value = task.id;
    els.taskTitle.value = task.title;
    els.taskDescription.value = task.description || "";
    els.taskStatus.value = task.status;
    els.taskPriority.value = task.priority;
    els.taskAssignee.value = task.assignee;
    els.taskDepartment.value = task.department;
    els.taskProject.value = task.project || "";
    els.taskEstimate.value = task.estimate || "";
    els.taskStartDate.value = task.startDate;
    els.taskDueDate.value = task.dueDate;
    els.taskProgress.value = task.progress;
    els.progressOutput.value = `${task.progress}%`;
    els.taskTags.value = task.tags.join(", ");
  } else {
    els.modalTitle.textContent = "Nueva tarea";
    els.taskId.value = "";
    els.taskStatus.value = "pending";
    els.taskPriority.value = "medium";
  }

  els.taskModal.hidden = false;
  els.taskTitle.focus();
}

function closeTaskModal() {
  els.taskModal.hidden = true;
}

function handleTaskSubmit(event) {
  event.preventDefault();
  const form = new FormData(els.taskForm);
  const id = els.taskId.value || createId();
  const existing = state.tasks.find((task) => task.id === id);
  const status = form.get("status");
  const progress = status === "completed" ? 100 : status === "canceled" ? 0 : Number(form.get("progress"));

  const task = {
    id,
    title: clean(form.get("title")),
    description: clean(form.get("description")),
    status,
    priority: form.get("priority"),
    assignee: clean(form.get("assignee")),
    department: clean(form.get("department")),
    project: clean(form.get("project")),
    estimate: Number(form.get("estimate")) || 0,
    startDate: form.get("startDate"),
    dueDate: form.get("dueDate"),
    progress,
    tags: parseTags(form.get("tags")),
    createdAt: existing?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  if (new Date(task.startDate) > new Date(task.dueDate)) {
    showToast("La fecha de inicio no puede superar la fecha límite");
    return;
  }

  if (existing) {
    state.tasks = state.tasks.map((item) => (item.id === id ? task : item));
    showToast("Tarea actualizada");
  } else {
    state.tasks.unshift(task);
    showToast("Tarea creada");
  }

  saveTasks();
  closeTaskModal();
  render();
}

function updateTaskStatus(id, status) {
  const task = state.tasks.find((item) => item.id === id);
  if (!task || task.status === status) return;
  task.status = status;
  task.progress = status === "completed" ? 100 : status === "canceled" ? 0 : task.progress;
  task.updatedAt = new Date().toISOString();
  saveTasks();
  render();
  showToast(`Estado actualizado a ${STATUS[status].label}`);
}

function advanceTask(id) {
  const task = state.tasks.find((item) => item.id === id);
  if (!task) return;
  const next = {
    pending: "in_progress",
    in_progress: "completed",
    completed: "pending",
    canceled: "pending"
  }[task.status];
  updateTaskStatus(id, next);
}

function completeTask(id) {
  updateTaskStatus(id, "completed");
}

function deleteTask(id) {
  const task = state.tasks.find((item) => item.id === id);
  if (!task) return;
  const confirmed = window.confirm(`¿Eliminar la tarea "${task.title}"? Esta acción no se puede deshacer.`);
  if (!confirmed) return;
  state.tasks = state.tasks.filter((item) => item.id !== id);
  saveTasks();
  render();
  showToast("Tarea eliminada");
}

function resetDemoData() {
  const confirmed = window.confirm("¿Restaurar los datos de demostración? Se reemplazarán las tareas guardadas en este navegador.");
  if (!confirmed) return;
  state.tasks = seedTasks();
  saveTasks();
  render();
  showToast("Demo restaurada");
}

function exportCsv() {
  const tasks = getVisibleTasks();
  const headers = ["Título", "Estado", "Prioridad", "Responsable", "Área", "Proyecto", "Inicio", "Fecha límite", "Avance", "Horas estimadas", "Etiquetas"];
  const rows = tasks.map((task) => [
    task.title,
    STATUS[task.status].label,
    PRIORITY[task.priority].label,
    task.assignee,
    task.department,
    task.project,
    task.startDate,
    task.dueDate,
    `${task.progress}%`,
    task.estimate,
    task.tags.join("|")
  ]);
  const csv = [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `tareas-${toISODate(new Date())}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast("CSV exportado con los filtros actuales");
}

function badge(text, className) {
  return `<span class="badge ${className}">${escapeHtml(text)}</span>`;
}

function isActive(task) {
  return !["completed", "canceled"].includes(task.status);
}

function isOverdue(task) {
  return isActive(task) && daysUntil(task.dueDate) < 0;
}

function isDueToday(task) {
  return task.dueDate === toISODate(new Date());
}

function dueClass(task) {
  if (isOverdue(task)) return "due-overdue";
  if (isDueToday(task)) return "due-today";
  return "due-ok";
}

function daysUntil(dateString) {
  const today = startOfDay(new Date());
  const due = startOfDay(new Date(`${dateString}T00:00:00`));
  return Math.round((due - today) / 86400000);
}

function humanDueDate(dateString) {
  const days = daysUntil(dateString);
  if (days < 0) return `Vencida hace ${Math.abs(days)} d`;
  if (days === 0) return "Vence hoy";
  if (days === 1) return "Vence mañana";
  return `Vence en ${days} d`;
}

function longDate(dateString) {
  return new Intl.DateTimeFormat("es-CO", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric"
  }).format(new Date(`${dateString}T00:00:00`));
}

function addDays(date, amount) {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function toISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseTags(value) {
  return String(value || "")
    .split(",")
    .map((tag) => clean(tag))
    .filter(Boolean)
    .slice(0, 6);
}

function clean(value) {
  return String(value || "").trim().replace(/\s+/g, " ");
}

function normalize(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function countBy(items, key) {
  return items.reduce((acc, item) => {
    const label = item[key] || "Sin asignar";
    acc[label] = (acc[label] || 0) + 1;
    return acc;
  }, {});
}

function groupBy(items, key) {
  return items.reduce((acc, item) => {
    const label = item[key] || "Sin fecha";
    acc[label] = acc[label] || [];
    acc[label].push(item);
    return acc;
  }, {});
}

function csvCell(value) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

function createId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  return `task-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function showToast(message) {
  clearTimeout(state.toastTimer);
  els.toast.textContent = message;
  els.toast.hidden = false;
  state.toastTimer = setTimeout(() => {
    els.toast.hidden = true;
  }, 2800);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
