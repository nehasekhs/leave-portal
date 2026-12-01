const STORAGE_KEY = "itg_leave_requests";

// Seed initial sample records if storage is empty
function getInitialRecords() {
  return [
    {
      requestId: "REQ-2026-1001",
      empName: "Karthik Subramanian",
      empId: "ITG-101",
      department: "Development",
      leaveType: "Annual Leave",
      startDate: "2026-12-10",
      endDate: "2026-12-12",
      days: 3,
      reason: "Family function in Madurai",
      status: "Pending",
      managerRemark: "Awaiting sprint review check"
    },
    {
      requestId: "REQ-2026-1002",
      empName: "Priya Nair",
      empId: "ITG-204",
      department: "Testing",
      leaveType: "Sick Leave",
      startDate: "2026-12-03",
      endDate: "2026-12-04",
      days: 2,
      reason: "Seasonal flu recovery",
      status: "Approved",
      managerRemark: "Approved. Take care."
    }
  ];
}

function loadRequests() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seed = getInitialRecords();
    saveRequests(seed);
    return seed;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveRequests(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function generateRequestId(existingRecords) {
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const candidate = `REQ-${new Date().getFullYear()}-${randomSuffix}`;
  if (existingRecords.some(r => r.requestId === candidate)) {
    return generateRequestId(existingRecords);
  }
  return candidate;
}

function calculateDays(startStr, endStr) {
  const start = new Date(startStr);
  const end = new Date(endStr);
  const diffTime = end - start;
  return Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
}

function validateLeaveInput({ empName, empId, department, leaveType, startDate, endDate, reason }) {
  if (!empName.trim() || !empId.trim() || !department || !leaveType || !startDate || !endDate || !reason.trim()) {
    return "All fields are mandatory.";
  }
  if (!/^ITG-\d+$/i.test(empId.trim())) {
    return "Employee ID must follow format ITG-XXX (e.g., ITG-105).";
  }
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return "Invalid date selection.";
  }
  if (end < start) {
    return "End Date cannot be earlier than Start Date.";
  }
  return null;
}

// Role Switching (Employee vs Manager)
function switchRole(role) {
  const empSec = document.getElementById("employee-section");
  const mgrSec = document.getElementById("manager-section");
  const empBtn = document.getElementById("btn-employee-view");
  const mgrBtn = document.getElementById("btn-manager-view");

  if (role === "manager") {
    empSec.classList.add("hidden");
    mgrSec.classList.remove("hidden");
    mgrBtn.classList.add("active");
    empBtn.classList.remove("active");
  } else {
    mgrSec.classList.add("hidden");
    empSec.classList.remove("hidden");
    empBtn.classList.add("active");
    mgrBtn.classList.remove("active");
  }
  renderDashboard();
}

// Manager Privileged Actions
function updateLeaveStatus(requestId, newStatus) {
  const records = loadRequests();
  const target = records.find(r => r.requestId === requestId);
  if (!target) return;
  target.status = newStatus;
  if (!target.managerRemark) {
    target.managerRemark = `${newStatus} by Manager`;
  }
  saveRequests(records);
  renderDashboard();
}

function deleteLeaveRecord(requestId) {
  const records = loadRequests().filter(r => r.requestId !== requestId);
  saveRequests(records);
  renderDashboard();
}

function openEditModal(requestId) {
  const record = loadRequests().find(r => r.requestId === requestId);
  if (!record) return;
  document.getElementById("edit-req-id").value = record.requestId;
  document.getElementById("edit-start").value = record.startDate;
  document.getElementById("edit-end").value = record.endDate;
  document.getElementById("edit-remark").value = record.managerRemark || "";
  document.getElementById("edit-modal").classList.remove("hidden");
}

function closeEditModal() {
  document.getElementById("edit-modal").classList.add("hidden");
}

function saveManagerEdit() {
  const requestId = document.getElementById("edit-req-id").value;
  const newStart = document.getElementById("edit-start").value;
  const newEnd = document.getElementById("edit-end").value;
  const newRemark = document.getElementById("edit-remark").value.trim();

  if (new Date(newEnd) < new Date(newStart)) {
    alert("End Date cannot be earlier than Start Date.");
    return;
  }

  const records = loadRequests();
  const target = records.find(r => r.requestId === requestId);
  if (target) {
    target.startDate = newStart;
    target.endDate = newEnd;
    target.days = calculateDays(newStart, newEnd);
    target.managerRemark = newRemark;
    saveRequests(records);
  }
  closeEditModal();
  renderDashboard();
}

function toggleStorageInspector() {
  const box = document.getElementById("storage-inspector");
  box.classList.toggle("hidden");
  document.getElementById("storage-json-output").textContent = JSON.stringify(loadRequests(), null, 2);
}

function clearAllStorage() {
  localStorage.removeItem(STORAGE_KEY);
  renderDashboard();
  document.getElementById("storage-json-output").textContent = JSON.stringify(loadRequests(), null, 2);
}

// Render Tables & KPIs
function renderDashboard() {
  const records = loadRequests();
  const searchQuery = (document.getElementById("empSearch")?.value || "").toLowerCase();
  const statusFilter = document.getElementById("statusFilter")?.value || "ALL";

  // Update KPIs
  document.getElementById("stat-total").textContent = records.length;
  document.getElementById("stat-pending").textContent = records.filter(r => r.status === "Pending").length;
  document.getElementById("stat-approved").textContent = records.filter(r => r.status === "Approved").length;
  document.getElementById("stat-rejected").textContent = records.filter(r => r.status === "Rejected").length;

  // Render Employee Table (Read-Only)
  const empBody = document.getElementById("employee-table-body");
  if (empBody) {
    const filteredEmp = records.filter(
      r => r.empName.toLowerCase().includes(searchQuery) || r.empId.toLowerCase().includes(searchQuery) || r.requestId.toLowerCase().includes(searchQuery)
    );
    empBody.innerHTML = filteredEmp.map(r => `
      <tr>
        <td><strong>${r.requestId}</strong></td>
        <td>${r.empName}<br><small>${r.empId}</small></td>
        <td>${r.department}</td>
        <td>${r.leaveType}<br><small>${r.startDate} to ${r.endDate} (${r.days}d)</small></td>
        <td><span class="badge ${r.status}">${r.status}</span></td>
        <td><small>${r.managerRemark || "-"}</small></td>
      </tr>
    `).join("");
  }

  // Render Manager Table (Full Control: Approve, Reject, Edit, Delete)
  const mgrBody = document.getElementById("manager-table-body");
  if (mgrBody) {
    const filteredMgr = statusFilter === "ALL" ? records : records.filter(r => r.status === statusFilter);
    mgrBody.innerHTML = filteredMgr.map(r => `
      <tr>
        <td><strong>${r.requestId}</strong></td>
        <td>${r.empName} (${r.empId})<br><small>${r.department}</small></td>
        <td>${r.leaveType}</td>
        <td>${r.startDate} &rarr; ${r.endDate}<br><strong>${r.days} day(s)</strong></td>
        <td>${r.reason}</td>
        <td><span class="badge ${r.status}">${r.status}</span></td>
        <td><small>${r.managerRemark || "-"}</small></td>
        <td>
          <div class="action-group">
            <button class="btn btn-approve" onclick="updateLeaveStatus('${r.requestId}', 'Approved')">Approve</button>
            <button class="btn btn-reject" onclick="updateLeaveStatus('${r.requestId}', 'Rejected')">Reject</button>
            <button class="btn btn-edit" onclick="openEditModal('${r.requestId}')">Edit</button>
            <button class="btn btn-danger" onclick="deleteLeaveRecord('${r.requestId}')">Delete</button>
          </div>
        </td>
      </tr>
    `).join("");
  }

  const jsonOut = document.getElementById("storage-json-output");
  if (jsonOut) {
    jsonOut.textContent = JSON.stringify(records, null, 2);
  }
}

// Initialize Event Listeners
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("leave-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const errBox = document.getElementById("form-error");
      const okBox = document.getElementById("form-success");
      errBox.classList.add("hidden");
      okBox.classList.add("hidden");

      const payload = {
        empName: document.getElementById("empName").value,
        empId: document.getElementById("empId").value.toUpperCase(),
        department: document.getElementById("department").value,
        leaveType: document.getElementById("leaveType").value,
        startDate: document.getElementById("startDate").value,
        endDate: document.getElementById("endDate").value,
        reason: document.getElementById("reason").value
      };

      const errorMsg = validateLeaveInput(payload);
      if (errorMsg) {
        errBox.textContent = errorMsg;
        errBox.classList.remove("hidden");
        return;
      }

      const records = loadRequests();
      const newRecord = {
        ...payload,
        requestId: generateRequestId(records),
        days: calculateDays(payload.startDate, payload.endDate),
        status: "Pending",
        managerRemark: ""
      };

      records.unshift(newRecord);
      saveRequests(records);
      form.reset();

      okBox.textContent = `Leave submitted successfully! Tracking ID: ${newRecord.requestId}`;
      okBox.classList.remove("hidden");
      renderDashboard();
    });
  }

  document.getElementById("empSearch")?.addEventListener("input", renderDashboard);
  document.getElementById("statusFilter")?.addEventListener("change", renderDashboard);

  renderDashboard();
});

// Export for Node/Jest automated testing
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    STORAGE_KEY,
    loadRequests,
    saveRequests,
    generateRequestId,
    calculateDays,
    validateLeaveInput,
    updateLeaveStatus,
    switchRole,
    renderDashboard
  };
}