

async function api(url, options) {
  const res = await fetch(url, options);
  if (!res.ok) {
    let data = {};
    try { data = await res.json(); } catch (e) {}
    throw new Error(Object.values(data).join(" · ") || "Erreur " + res.status);
  }
  return res.status === 204 ? null : res.json();
}

function el(tag, text, cls) {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (cls) e.className = cls;
  return e;
}

function fmtDate(d) {
  return d ? new Date(d).toLocaleDateString("fr-FR") : "—";
}

function badge(status) {
  return el("span", LABELS[status], "badge " + status);
}

/* ---------- Dashboard ---------- */
async function loadDashboard() {
  const s = await api(API + "/stats");
  document.getElementById("s-total").textContent = s.total;
  document.getElementById("s-todo").textContent = s.todo;
  document.getElementById("s-prog").textContent = s.inProgress;
  document.getElementById("s-done").textContent = s.done;

  const tasks = (await api(API)).slice(0, 5);
  const body = document.getElementById("recent-body");
  body.replaceChildren();
  if (!tasks.length) {
    const tr = el("tr"); const td = el("td", "Aucune tâche pour le moment.", "empty");
    td.colSpan = 3; tr.append(td); body.append(tr); return;
  }
  tasks.forEach(t => {
    const tr = el("tr");
    const st = el("td"); st.append(badge(t.status));
    tr.append(el("td", t.title), st, el("td", fmtDate(t.dueDate)));
    body.append(tr);
  });
}

/* ---------- Mes tâches ---------- */
let allTasks = [];

async function loadTasks() {
  allTasks = await api(API);
  renderTasks();
}

function renderTasks() {
  const filter = document.getElementById("filter").value;
  const list = filter ? allTasks.filter(t => t.status === filter) : allTasks;
  const body = document.getElementById("tasks-body");
  body.replaceChildren();
  if (!list.length) {
    const tr = el("tr"); const td = el("td", "Aucune tâche.", "empty");
    td.colSpan = 5; tr.append(td); body.append(tr); return;
  }
  list.forEach(t => {
    const tr = el("tr");
    const titleCell = el("td"); titleCell.append(el("strong", t.title));
    if (t.description) { titleCell.append(el("div", t.description, "subtitle")); }
    const st = el("td"); st.append(badge(t.status));

    const actions = el("div", undefined, "actions");
    const edit = el("button", "Modifier", "btn-ghost");
    edit.onclick = () => fillForm(t);
    const del = el("button", "Supprimer", "btn-danger");
    del.onclick = () => removeTask(t.id);
    actions.append(edit, del);
    const act = el("td"); act.append(actions);

    tr.append(titleCell, st, el("td", fmtDate(t.dueDate)), el("td", fmtDate(t.createdAt)), act);
    body.append(tr);
  });
}

function fillForm(t) {
  document.getElementById("task-id").value = t.id;
  document.getElementById("title").value = t.title;
  document.getElementById("description").value = t.description || "";
  document.getElementById("status").value = t.status;
  document.getElementById("dueDate").value = t.dueDate || "";
  document.getElementById("form-title").textContent = "Modifier la tâche";
  document.getElementById("cancel").hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetForm() {
  document.getElementById("task-form").reset();
  document.getElementById("task-id").value = "";
  document.getElementById("form-title").textContent = "Nouvelle tâche";
  document.getElementById("cancel").hidden = true;
  document.getElementById("form-error").textContent = "";
}

async function removeTask(id) {
  if (!confirm("Supprimer cette tâche ?")) return;
  await api(API + "/" + id, { method: "DELETE" });
  loadTasks();
}

async function submitForm(e) {
  e.preventDefault();
  const id = document.getElementById("task-id").value;
  const payload = {
    title: document.getElementById("title").value,
    description: document.getElementById("description").value,
    status: document.getElementById("status").value,
    dueDate: document.getElementById("dueDate").value || null
  };
  try {
    await api(id ? API + "/" + id : API, {
      method: id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    resetForm();
    loadTasks();
  } catch (err) {
    document.getElementById("form-error").textContent = err.message;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("s-total")) loadDashboard();
  if (document.getElementById("tasks-body")) {
    document.getElementById("task-form").addEventListener("submit", submitForm);
    document.getElementById("cancel").addEventListener("click", resetForm);
    document.getElementById("filter").addEventListener("change", renderTasks);
    loadTasks();
  }
});

const API = "/api/tasks";
const LABELS = {
  TODO: "À faire",
  IN_PROGRESS: "En cours",
  DONE: "Terminée"
};

async function api(url, options) {
  const res = await fetch(url, options);

  if (!res.ok) {
    let data = {};
    try {
      data = await res.json();
    } catch (e) {
      // La réponse ne contient pas de JSON.
    }

    throw new Error(
      Object.values(data).join(" · ") || "Erreur " + res.status
    );
  }

  return res.status === 204 ? null : res.json();
}

function el(tag, text, cls) {
  const e = document.createElement(tag);

  if (text !== undefined) e.textContent = text;
  if (cls) e.className = cls;

  return e;
}

function fmtDate(d) {
  return d ? new Date(d).toLocaleDateString("fr-FR") : "—";
}

function badge(status) {
  return el("span", LABELS[status], "badge " + status);
}

/* ---------- Dashboard ---------- */

async function loadDashboard() {
  const s = await api(API + "/stats");

  document.getElementById("s-total").textContent = s.total;
  document.getElementById("s-todo").textContent = s.todo;
  document.getElementById("s-prog").textContent = s.inProgress;
  document.getElementById("s-done").textContent = s.done;

  const tasks = (await api(API)).slice(0, 5);
  const body = document.getElementById("recent-body");

  body.replaceChildren();

  if (!tasks.length) {
    const tr = el("tr");
    const td = el("td", "Aucune tâche pour le moment.", "empty");

    td.colSpan = 3;
    tr.append(td);
    body.append(tr);
    return;
  }

  tasks.forEach(t => {
    const tr = el("tr");
    const st = el("td");

    st.append(badge(t.status));
    tr.append(
      el("td", t.title),
      st,
      el("td", fmtDate(t.dueDate))
    );

    body.append(tr);
  });
}

/* ---------- Mes tâches ---------- */

let allTasks = [];

async function loadTasks() {
  allTasks = await api(API);
  renderTasks();
}

function renderTasks() {
  const filter = document.getElementById("filter").value;

  const list = filter
    ? allTasks.filter(t => t.status === filter)
    : allTasks;

  const body = document.getElementById("tasks-body");

  body.replaceChildren();

  if (!list.length) {
    const tr = el("tr");
    const td = el("td", "Aucune tâche.", "empty");

    td.colSpan = 5;
    tr.append(td);
    body.append(tr);
    return;
  }

  list.forEach(t => {
    const tr = el("tr");
    const titleCell = el("td");

    titleCell.append(el("strong", t.title));

    if (t.description) {
      titleCell.append(el("div", t.description, "subtitle"));
    }

    const st = el("td");
    st.append(badge(t.status));

    const actions = el("div", undefined, "actions");

    const edit = el("button", "Modifier", "btn-ghost");
    edit.onclick = () => fillForm(t);

    const del = el("button", "Supprimer", "btn-danger");
    del.onclick = () => {
      void removeTask(t.id).catch(handleTaskError);
    };

    actions.append(edit, del);

    const act = el("td");
    act.append(actions);

    tr.append(
      titleCell,
      st,
      el("td", fmtDate(t.dueDate)),
      el("td", fmtDate(t.createdAt)),
      act
    );

    body.append(tr);
  });
}

function fillForm(t) {
  document.getElementById("task-id").value = t.id;
  document.getElementById("title").value = t.title;
  document.getElementById("description").value = t.description || "";
  document.getElementById("status").value = t.status;
  document.getElementById("dueDate").value = t.dueDate || "";

  document.getElementById("form-title").textContent = "Modifier la tâche";
  document.getElementById("cancel").hidden = false;

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetForm() {
  document.getElementById("task-form").reset();
  document.getElementById("task-id").value = "";

  document.getElementById("form-title").textContent = "Nouvelle tâche";
  document.getElementById("cancel").hidden = true;
  document.getElementById("form-error").textContent = "";
}

function handleTaskError(err) {
  const errorElement = document.getElementById("form-error");

  if (errorElement) {
    errorElement.textContent = err.message;
  } else {
    console.error("Erreur de chargement des tâches :", err);
  }
}

async function removeTask(id) {
  if (!confirm("Supprimer cette tâche ?")) return;

  await api(API + "/" + id, { method: "DELETE" });
  await loadTasks();
}

async function submitForm(e) {
  e.preventDefault();

  const id = document.getElementById("task-id").value;

  const payload = {
    title: document.getElementById("title").value,
    description: document.getElementById("description").value,
    status: document.getElementById("status").value,
    dueDate: document.getElementById("dueDate").value || null
  };

  try {
    await api(id ? API + "/" + id : API, {
      method: id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    resetForm();
    await loadTasks();
  } catch (err) {
    handleTaskError(err);
  }
}

/* ---------- Initialisation ---------- */

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("s-total")) {
    void loadDashboard().catch(handleTaskError);
  }

  if (document.getElementById("tasks-body")) {
    document.getElementById("task-form")
      .addEventListener("submit", submitForm);

    document.getElementById("cancel")
      .addEventListener("click", resetForm);

    document.getElementById("filter")
      .addEventListener("change", renderTasks);

    void loadTasks().catch(handleTaskError);
  }
});
