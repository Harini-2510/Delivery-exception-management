// ==========================================================
// Delivery Exception Management Dashboard — Logic
// Basic DOM manipulation only (no frameworks, no storage, no APIs)
// ==========================================================

// In-memory store of all reported exceptions.
// Each record: { id, deliveryId, customerName, issueType, priority, notes, status }
var exceptions = [];
var nextId = 1;

// ---------- Element references ----------

var form = document.querySelector("#exceptionForm");
var deliveryIdInput = document.querySelector("#deliveryId");
var customerNameInput = document.querySelector("#customerName");
var issueTypeSelect = document.querySelector("#issueType");
var notesInput = document.querySelector("#notes");

var tableBody = document.querySelector("#tableBody");
var emptyState = document.querySelector("#emptyState");

var filterTypeSelect = document.querySelector("#filterType");
var filterStatusSelect = document.querySelector("#filterStatus");

var totalCountEl = document.querySelector("#totalCount");
var openCountEl = document.querySelector("#openCount");
var resolvedCountEl = document.querySelector("#resolvedCount");

// ---------- Form submission ----------

form.addEventListener("submit", function (event) {
  event.preventDefault(); // prevent page reload

  var priorityInput = document.querySelector('input[name="priority"]:checked');
  var isValid = true;

  isValid = validateField(deliveryIdInput, deliveryIdInput.value.trim() !== "") && isValid;
  isValid = validateField(customerNameInput, customerNameInput.value.trim() !== "") && isValid;
  isValid = validateField(issueTypeSelect, issueTypeSelect.value !== "") && isValid;
  isValid = validateRadioGroup(priorityInput !== null) && isValid;

  if (!isValid) {
    return;
  }

  var record = {
    id: nextId,
    deliveryId: deliveryIdInput.value.trim(),
    customerName: customerNameInput.value.trim(),
    issueType: issueTypeSelect.value,
    priority: priorityInput.value,
    notes: notesInput.value.trim(),
    status: "Open"
  };

  nextId = nextId + 1;
  exceptions.push(record);

  renderTable();
  form.reset();
});

// Adds/removes the "invalid" class and toggles the inline error message.
function validateField(inputEl, conditionMet) {
  var fieldWrapper = inputEl.closest(".field");
  if (conditionMet) {
    fieldWrapper.classList.remove("invalid");
  } else {
    fieldWrapper.classList.add("invalid");
  }
  return conditionMet;
}

function validateRadioGroup(conditionMet) {
  var fieldWrapper = document.querySelector("#priorityGroup").closest(".field");
  if (conditionMet) {
    fieldWrapper.classList.remove("invalid");
  } else {
    fieldWrapper.classList.add("invalid");
  }
  return conditionMet;
}

// ---------- Table rendering ----------

function renderTable() {
  // Clear existing rows
  tableBody.innerHTML = "";

  var typeFilter = filterTypeSelect.value;
  var statusFilter = filterStatusSelect.value;

  var visibleCount = 0;

  for (var i = 0; i < exceptions.length; i++) {
    var record = exceptions[i];

    var matchesType = typeFilter === "All" || record.issueType === typeFilter;
    var matchesStatus = statusFilter === "All" || record.status === statusFilter;

    if (matchesType && matchesStatus) {
      var row = buildRow(record);
      tableBody.appendChild(row);
      visibleCount = visibleCount + 1;
    }
  }

  emptyState.style.display = visibleCount === 0 ? "block" : "none";

  updateStats();
}

function buildRow(record) {
  var row = document.createElement("tr");
  row.setAttribute("data-id", record.id);

  if (record.status === "Resolved") {
    row.classList.add("row-resolved");
  }

  // Delivery ID
  var idCell = document.createElement("td");
  idCell.textContent = record.deliveryId;
  row.appendChild(idCell);

  // Customer name
  var nameCell = document.createElement("td");
  nameCell.textContent = record.customerName;
  row.appendChild(nameCell);

  // Issue type
  var typeCell = document.createElement("td");
  typeCell.textContent = record.issueType;
  row.appendChild(typeCell);

  // Priority badge
  var priorityCell = document.createElement("td");
  var priorityBadge = document.createElement("span");
  priorityBadge.classList.add("badge", "badge-priority-" + record.priority);
  priorityBadge.textContent = record.priority;
  priorityCell.appendChild(priorityBadge);
  row.appendChild(priorityCell);

  // Status badge
  var statusCell = document.createElement("td");
  var statusBadge = document.createElement("span");
  statusBadge.classList.add("badge", "badge-status-" + record.status.toLowerCase());
  statusBadge.textContent = record.status;
  statusCell.appendChild(statusBadge);
  row.appendChild(statusCell);

  // Actions
  var actionsCell = document.createElement("td");
  actionsCell.classList.add("actions-cell");

  var resolveBtn = document.createElement("button");
  resolveBtn.type = "button";
  resolveBtn.classList.add("action-btn", "resolve-btn");
  resolveBtn.setAttribute("data-action", "resolve");
  resolveBtn.textContent = "Resolve";
  if (record.status === "Resolved") {
    resolveBtn.disabled = true;
  }
  actionsCell.appendChild(resolveBtn);

  var deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.classList.add("action-btn", "delete-btn");
  deleteBtn.setAttribute("data-action", "delete");
  deleteBtn.textContent = "Delete";
  actionsCell.appendChild(deleteBtn);

  row.appendChild(actionsCell);

  return row;
}

// ---------- Row actions (event delegation) ----------

tableBody.addEventListener("click", function (event) {
  var button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }

  var row = button.closest("tr");
  var id = Number(row.getAttribute("data-id"));
  var action = button.getAttribute("data-action");

  if (action === "resolve") {
    resolveException(id);
  } else if (action === "delete") {
    deleteException(id);
  }
});

function resolveException(id) {
  for (var i = 0; i < exceptions.length; i++) {
    if (exceptions[i].id === id) {
      exceptions[i].status = "Resolved";
      break;
    }
  }
  renderTable();
}

function deleteException(id) {
  var confirmed = confirm("Are you sure you want to delete this delivery exception?");
  if (!confirmed) {
    return;
  }

  var updatedList = [];
  for (var i = 0; i < exceptions.length; i++) {
    if (exceptions[i].id !== id) {
      updatedList.push(exceptions[i]);
    }
  }
  exceptions = updatedList;

  renderTable();
}

// ---------- Filters ----------

filterTypeSelect.addEventListener("change", renderTable);
filterStatusSelect.addEventListener("change", renderTable);

// ---------- Stats ----------

function updateStats() {
  var openTotal = 0;
  var resolvedTotal = 0;

  for (var i = 0; i < exceptions.length; i++) {
    if (exceptions[i].status === "Open") {
      openTotal = openTotal + 1;
    } else {
      resolvedTotal = resolvedTotal + 1;
    }
  }

  totalCountEl.textContent = exceptions.length;
  openCountEl.textContent = openTotal;
  resolvedCountEl.textContent = resolvedTotal;
}

// Initial render (shows empty state on load)
renderTable();